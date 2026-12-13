from typing import Literal

from pydantic import field_validator
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings, loaded from the environment or a local .env file.

    Anything that guards money, sessions or customer data is declared without a
    default. A missing value then fails at import time with a clear error rather
    than silently booting the app with a placeholder that is public knowledge.
    """

    # Database
    database_url: str

    # Cloudinary
    cloudinary_cloud_name: str = ""
    cloudinary_api_key: str = ""
    cloudinary_api_secret: str = ""

    # Auth
    jwt_secret: str
    jwt_access_token_expire_minutes: int = 15
    jwt_refresh_token_expire_days: int = 7

    # Cookies — only ever False for local development over plain HTTP
    cookie_secure: bool = True
    cookie_samesite: Literal["lax", "strict", "none"] = "lax"

    # Set to true only when a reverse proxy (nginx, Render) sits in front and
    # is guaranteed to overwrite X-Forwarded-For. Clients can spoof it otherwise.
    trusted_proxy: bool = False
    trusted_proxy_cidrs: str = ""

    # Email notifications. Unset means notifications are logged, not sent —
    # a mail outage must never block an order from being placed.
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    smtp_use_tls: bool = True
    shop_notification_email: str = ""

    # Logging
    log_level: str = "INFO"

    # App
    base_url: str = "http://localhost:5173"
    cors_origins: str = ""

    # Cart encryption
    cart_encryption_key: str

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}

    @field_validator("jwt_secret")
    @classmethod
    def _reject_placeholder_secret(cls, v: str) -> str:
        if len(v) < 32:
            raise ValueError(
                "JWT_SECRET must be at least 32 characters. "
                "Generate one with: openssl rand -hex 32"
            )
        if v.lower() in {"change-me-in-production", "changeme", "secret"}:
            raise ValueError("JWT_SECRET is a placeholder value. Generate a real one.")
        return v

    @field_validator("cart_encryption_key")
    @classmethod
    def _validate_fernet_key(cls, v: str) -> str:
        # Fail at boot rather than on the first customer's add-to-cart request.
        from cryptography.fernet import Fernet

        try:
            Fernet(v.encode())
        except Exception as exc:
            raise ValueError(
                "CART_ENCRYPTION_KEY is not a valid Fernet key. Generate one with: "
                'python -c "from cryptography.fernet import Fernet; '
                'print(Fernet.generate_key().decode())"'
            ) from exc
        return v

    # "production" drops the localhost dev origins from CORS.
    environment: Literal["development", "production"] = "development"

    @property
    def allowed_origins(self) -> list[str]:
        """Origins permitted by CORS.

        Set CORS_ORIGINS to a comma-separated list in production. The localhost
        dev servers are only ever allowed outside production, so a deployed API
        cannot be called with credentials from a page on someone's machine.
        """
        if self.cors_origins.strip():
            origins = [o.strip() for o in self.cors_origins.split(",") if o.strip()]
        else:
            origins = [self.base_url]

        if self.environment != "production":
            origins += ["http://localhost:5173", "http://localhost:3000"]

        # dict.fromkeys de-duplicates while preserving order.
        return list(dict.fromkeys(origins))


settings = Settings()
