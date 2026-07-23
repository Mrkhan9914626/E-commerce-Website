import json
from typing import Optional
from cryptography.fernet import Fernet
from app.config import settings


def _get_cipher() -> Fernet:
    """Get or create Fernet cipher for cart encryption."""
    key = settings.cart_encryption_key
    if not key:
        # Generate a key from JWT secret as fallback
        from base64 import urlsafe_b64encode
        import hashlib
        key = urlsafe_b64encode(
            hashlib.sha256(settings.jwt_secret.encode()).digest()
        )
    return Fernet(key.encode() if isinstance(key, str) else key)


def encrypt_cart(cart_data: dict) -> str:
    """Encrypt cart data into a secure string."""
    cipher = _get_cipher()
    json_str = json.dumps(cart_data)
    return cipher.encrypt(json_str.encode()).decode()


def decrypt_cart(encrypted_data: str) -> Optional[dict]:
    """Decrypt cart data from secure string."""
    try:
        cipher = _get_cipher()
        decrypted = cipher.decrypt(encrypted_data.encode())
        return json.loads(decrypted.decode())
    except Exception:
        return None


def create_empty_cart() -> dict:
    return {"items": [], "total_pkr": 0}


def calculate_total(items: list[dict]) -> float:
    return sum(item.get("subtotal_pkr", 0) for item in items)
