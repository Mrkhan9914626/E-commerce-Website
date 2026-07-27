"""Rate limiting middleware using a simple in-memory store.

For production, replace with Redis-backed rate limiting (e.g., slowapi).
"""

import time
from collections import defaultdict
from fastapi import Request, Response, HTTPException, status
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.types import ASGIApp


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Simple in-memory sliding window rate limiter.

    Admin login: 5 requests per minute per IP
    Public API: 60 requests per minute per IP
    """

    def __init__(self, app: ASGIApp):
        super().__init__(app)
        self._windows: dict[str, list[float]] = defaultdict(list)

    def _get_rate_limit(self, path: str) -> tuple[int, int]:
        """Return (max_requests, window_seconds) for the given path."""
        if path.startswith("/api/admin/login"):
            return (5, 60)  # 5 requests per minute for login
        if path.startswith("/api/admin/"):
            return (30, 60)  # 30 requests per minute for admin API
        return (60, 60)  # 60 requests per minute for public API

    async def dispatch(self, request: Request, call_next) -> Response:
        # Allow tests to bypass rate limiting
        if getattr(self, "disable", False):
            return await call_next(request)

        # Only rate-limit API routes
        if not request.url.path.startswith("/api/"):
            return await call_next(request)

        client_ip = request.client.host if request.client else "unknown"
        key = f"{client_ip}:{request.url.path}"
        max_requests, window_seconds = self._get_rate_limit(request.url.path)

        now = time.time()
        window_start = now - window_seconds

        # Clean old entries and get current count
        self._windows[key] = [t for t in self._windows[key] if t > window_start]
        current_count = len(self._windows[key])

        if current_count >= max_requests:
            retry_after = int(self._windows[key][0] + window_seconds - now) + 1
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={
                    "error": {
                        "code": "RATE_LIMITED",
                        "message": f"Rate limit exceeded. {max_requests} requests per {window_seconds}s allowed. Retry after {retry_after} seconds.",
                    }
                },
                headers={"Retry-After": str(retry_after)},
            )

        self._windows[key].append(now)
        return await call_next(request)
