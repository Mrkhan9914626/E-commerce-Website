"""Order-specific tracking capability for guest checkouts."""

import hashlib
import hmac

from app.config import settings


def tracking_token(order_id: str) -> str:
    return hmac.new(
        settings.jwt_secret.encode(),
        f"order-tracking:{order_id}".encode(),
        hashlib.sha256,
    ).hexdigest()


def valid_tracking_token(order_id: str, supplied: str | None) -> bool:
    return bool(supplied) and hmac.compare_digest(tracking_token(order_id), supplied)
