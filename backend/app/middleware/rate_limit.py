"""Rate limiting middleware using an in-memory sliding window.

Single-process only. Running more than one worker multiplies the effective
limit, so a multi-instance deployment needs a shared store (Redis/slowapi).
"""

import time
from ipaddress import ip_address, ip_network
from collections import defaultdict

from fastapi import Request, Response
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.routing import Match
from starlette.types import ASGIApp

from app.config import settings


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Sliding-window rate limiter keyed on client IP and route template.

    Admin login: 5 requests per minute per IP
    Admin API:   30 requests per minute per IP
    Public API:  60 requests per minute per IP
    """

    # Below this many buckets, sweeping costs more than the memory it frees.
    EVICT_THRESHOLD = 1000

    def __init__(self, app: ASGIApp):
        super().__init__(app)
        self._windows: dict[str, list[float]] = defaultdict(list)

    def _get_rate_limit(self, path: str) -> tuple[int, int]:
        """Return (max_requests, window_seconds) for the given path."""
        if path.startswith("/api/admin/login"):
            return (5, 60)
        if path.startswith("/api/admin/"):
            return (30, 60)
        return (60, 60)

    def _client_ip(self, request: Request) -> str:
        """Resolve the real client IP.

        Behind a proxy, request.client.host is the proxy's address, which would
        bucket every customer together. X-Forwarded-For is only consulted when
        TRUSTED_PROXY is set, because clients can otherwise spoof it freely.
        """
        peer = request.client.host if request.client else "unknown"
        try:
            trusted_peer = any(
                ip_address(peer) in ip_network(cidr.strip(), strict=False)
                for cidr in settings.trusted_proxy_cidrs.split(",") if cidr.strip()
            )
        except ValueError:
            trusted_peer = False
        if settings.trusted_proxy and trusted_peer:
            forwarded = request.headers.get("x-forwarded-for", "")
            if forwarded:
                # The trusted edge must overwrite this header, not append to it.
                try:
                    return str(ip_address(forwarded.strip()))
                except ValueError:
                    pass
        return peer

    def _route_template(self, request: Request) -> str:
        """Resolve the route template before the request is handled.

        Keying on the raw path gave every distinct path parameter its own fresh
        bucket, so any /{id} route was effectively unlimited — and the bucket
        dict grew without bound as new ids arrived. request.scope["route"] is
        only set once routing has run, so the match is done here instead.
        """
        for route in request.app.routes:
            match, _ = route.matches(request.scope)
            if match == Match.FULL:
                return getattr(route, "path", request.url.path)
        return request.url.path

    async def dispatch(self, request: Request, call_next) -> Response:
        if getattr(self, "disable", False):
            return await call_next(request)

        if not request.url.path.startswith("/api/"):
            return await call_next(request)

        key = f"{self._client_ip(request)}:{self._route_template(request)}"
        max_requests, window_seconds = self._get_rate_limit(request.url.path)

        now = time.time()
        window_start = now - window_seconds

        recent = [t for t in self._windows[key] if t > window_start]
        self._windows[key] = recent

        if len(recent) >= max_requests:
            retry_after = int(recent[0] + window_seconds - now) + 1
            return JSONResponse(
                status_code=429,
                content={
                    "error": {
                        "code": "RATE_LIMITED",
                        "message": (
                            f"Rate limit exceeded. {max_requests} requests per "
                            f"{window_seconds}s allowed. Retry after "
                            f"{retry_after} seconds."
                        ),
                    }
                },
                headers={"Retry-After": str(retry_after)},
            )

        recent.append(now)
        self._evict_expired(window_start)
        return await call_next(request)

    def _evict_expired(self, window_start: float) -> None:
        """Drop buckets with no recent hits so the dict cannot grow unbounded."""
        if len(self._windows) < self.EVICT_THRESHOLD:
            return
        stale = [k for k, v in self._windows.items() if not v or v[-1] <= window_start]
        for key in stale:
            del self._windows[key]
