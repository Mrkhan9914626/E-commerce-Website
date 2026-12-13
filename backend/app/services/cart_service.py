import json
from typing import Optional

from cryptography.fernet import Fernet

from app.config import settings

# Built once. The key is validated at import time by Settings, so an invalid
# key fails the deploy rather than the first customer's add-to-cart request.
_cipher = Fernet(settings.cart_encryption_key.encode())


def encrypt_cart(cart_data: dict) -> str:
    """Encrypt cart data into a secure string."""
    return _cipher.encrypt(json.dumps(cart_data).encode()).decode()


def decrypt_cart(encrypted_data: str) -> Optional[dict]:
    """Decrypt cart data from a secure string. Returns None if unreadable."""
    try:
        return json.loads(_cipher.decrypt(encrypted_data.encode()).decode())
    except Exception:
        return None


def create_empty_cart() -> dict:
    return {"items": []}


# The cart lives in a single cookie, and browsers silently drop anything over
# ~4096 bytes. Each line is stored as {"v": size_variant_id, "q": quantity}:
# the variant id alone identifies the line (a cart holds at most one line per
# variant) and implies the product, so no other id needs storing. Names and
# prices are never stored — they are resolved from the database on every read.
def make_entry(size_variant_id: str, quantity: int) -> dict:
    return {"v": size_variant_id, "q": quantity}


def entry_variant_id(entry: dict) -> str:
    return entry.get("v", "")


def entry_quantity(entry: dict) -> int:
    return int(entry.get("q", 0))
