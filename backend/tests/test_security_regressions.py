"""Regression tests for the critical findings from the September 2026 audit.

Each test reproduces an exploit that worked against the pre-fix code. If one of
these starts failing, a security fix has been reverted.
"""

import inspect
from decimal import Decimal

import pytest
from fastapi import status
from pwdlib import PasswordHash
from pydantic import ValidationError
from sqlmodel import Session

from app.models.admin import Admin
from app.models.product import Product, SizeVariant
from app.services import cart_service

password_hash = PasswordHash.recommended()

VALID_CUSTOMER = {
    "customer_name": "Ali Raza",
    "customer_email": "ali@example.com",
    "customer_phone": "+923001234567",
    "delivery_address": "42 Model Town, Lahore",
}

REAL_PRICE = Decimal("15000.00")


def _seed_product(session: Session, stock: int = 10) -> tuple[Product, SizeVariant]:
    product = Product(name="Oud Al-Noor")
    session.add(product)
    session.flush()
    variant = SizeVariant(
        product_id=product.id, size_ml=100, price_pkr=REAL_PRICE, stock_quantity=stock
    )
    session.add(variant)
    session.commit()
    session.refresh(product)
    session.refresh(variant)
    return product, variant


def _forged_cart_cookie(product, variant, quantity, unit_price):
    """A cart cookie an attacker has hand-crafted.

    The current format stores only {"v": variant_id, "q": quantity}, but nothing
    stops someone encrypting extra price fields into it. They must be ignored:
    price, name and size are always resolved from the database.
    """
    return cart_service.encrypt_cart({
        "items": [{
            "v": variant.id,
            "q": quantity,
            # Injected fields that must have no effect whatsoever.
            "id": "forged-item",
            "product_id": product.id,
            "size_variant_id": variant.id,
            "product_name": "Free Sample",
            "size_ml": 1,
            "unit_price_pkr": float(unit_price),
            "subtotal_pkr": float(unit_price) * quantity,
        }],
        "total_pkr": float(unit_price) * quantity,
    })


# --------------------------- C2: price tampering ---------------------------

def test_direct_order_ignores_client_supplied_price(client, session: Session):
    """A client-declared unit price must never reach the order total."""
    product, variant = _seed_product(session)

    response = client.post(
        "/api/orders",
        json={
            **VALID_CUSTOMER,
            "direct_items": [
                {
                    "product_id": product.id,
                    "size_variant_id": variant.id,
                    "product_name": "Oud Al-Noor",
                    "size_ml": 100,
                    "unit_price_pkr": 1.0,
                    "quantity": 1,
                }
            ],
        },
    )

    assert response.status_code == status.HTTP_201_CREATED
    body = response.json()
    assert body["total_pkr"] == float(REAL_PRICE)
    assert body["line_items"][0]["unit_price_pkr"] == float(REAL_PRICE)


def test_direct_order_ignores_client_supplied_name_and_size(client, session: Session):
    """Order records must reflect the database, not the request body."""
    _, variant = _seed_product(session)

    response = client.post(
        "/api/orders",
        json={
            **VALID_CUSTOMER,
            "direct_items": [
                {
                    "size_variant_id": variant.id,
                    "product_name": "Free Sample",
                    "size_ml": 1,
                    "quantity": 1,
                }
            ],
        },
    )

    assert response.status_code == status.HTTP_201_CREATED
    line = response.json()["line_items"][0]
    assert line["product_name"] == "Oud Al-Noor"
    assert line["size_ml"] == 100


def test_cart_cookie_price_is_not_trusted(client, session: Session):
    """A forged or stale cart cookie must not set the price either."""
    product, variant = _seed_product(session)
    client.cookies.set("alnoor_cart", _forged_cart_cookie(product, variant, 1, 5.0))

    response = client.post("/api/orders", json=VALID_CUSTOMER)

    assert response.status_code == status.HTTP_201_CREATED
    body = response.json()
    assert body["total_pkr"] == float(REAL_PRICE)
    assert body["line_items"][0]["product_name"] == "Oud Al-Noor"
    assert body["line_items"][0]["size_ml"] == 100


# ------------------------- C3: quantity validation -------------------------

@pytest.mark.parametrize("bad_quantity", [-5, 0, -1, 10_000])
def test_direct_order_rejects_invalid_quantity(client, session: Session, bad_quantity):
    _, variant = _seed_product(session)

    response = client.post(
        "/api/orders",
        json={
            **VALID_CUSTOMER,
            "direct_items": [{"size_variant_id": variant.id, "quantity": bad_quantity}],
        },
    )
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_negative_quantity_cannot_inflate_stock(client, session: Session):
    """The original exploit: quantity=-5 passed the stock check and added stock."""
    product, variant = _seed_product(session, stock=10)

    client.post(
        "/api/orders",
        json={
            **VALID_CUSTOMER,
            "direct_items": [{"size_variant_id": variant.id, "quantity": -5}],
        },
    )

    session.expire_all()
    assert session.get(SizeVariant, variant.id).stock_quantity == 10


def test_negative_quantity_in_cart_cookie_cannot_inflate_stock(client, session: Session):
    """The cookie path must reject it too, not only the request schema."""
    product, variant = _seed_product(session, stock=10)
    client.cookies.set("alnoor_cart", _forged_cart_cookie(product, variant, -5, REAL_PRICE))

    response = client.post("/api/orders", json=VALID_CUSTOMER)

    assert response.status_code == status.HTTP_400_BAD_REQUEST
    session.expire_all()
    assert session.get(SizeVariant, variant.id).stock_quantity == 10


@pytest.mark.parametrize("bad_quantity", [-3, 0])
def test_add_to_cart_rejects_invalid_quantity(client, session: Session, bad_quantity):
    product, variant = _seed_product(session)

    response = client.post(
        "/api/cart",
        json={
            "product_id": product.id,
            "size_variant_id": variant.id,
            "quantity": bad_quantity,
        },
    )
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_cart_quantity_update_rejects_negative(client, session: Session):
    product, variant = _seed_product(session)
    added = client.post(
        "/api/cart",
        json={"product_id": product.id, "size_variant_id": variant.id, "quantity": 1},
    )
    item_id = added.json()["items"][0]["id"]

    response = client.patch(f"/api/cart/items/{item_id}", json={"quantity": -10})
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_cart_reprices_from_database(client, session: Session):
    """What the customer sees must match what create_order will charge."""
    product, variant = _seed_product(session)
    client.post(
        "/api/cart",
        json={"product_id": product.id, "size_variant_id": variant.id, "quantity": 2},
    )

    variant.price_pkr = 20000.0
    session.add(variant)
    session.commit()

    cart = client.get("/api/cart").json()
    assert cart["items"][0]["unit_price_pkr"] == 20000.0
    assert cart["total_pkr"] == 40000.0


# -------------------------- C4: review moderation --------------------------

def test_submitted_review_is_not_published_immediately(client, session: Session):
    response = client.post(
        "/api/reviews",
        json={
            "customer_name": "Spammer",
            "rating": 5,
            "content": "Buy cheap watches at some-spam-site dot com right now",
        },
    )
    assert response.status_code == status.HTTP_201_CREATED
    assert client.get("/api/reviews").json() == []


@pytest.mark.parametrize("bad_rating", [-50, 0, 6, 9999])
def test_review_rating_must_be_one_to_five(client, bad_rating):
    response = client.post(
        "/api/reviews",
        json={
            "customer_name": "Ali",
            "rating": bad_rating,
            "content": "A review body long enough to pass validation.",
        },
    )
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_admin_can_publish_and_remove_a_review(client, session: Session):
    from tests.test_admin import _login_admin

    _login_admin(client, session)
    client.post(
        "/api/reviews",
        json={
            "customer_name": "Ali",
            "rating": 5,
            "content": "A genuinely lovely fragrance, lasts all day.",
        },
    )

    pending = client.get("/api/admin/reviews").json()
    assert len(pending) == 1
    assert pending[0]["is_approved"] is False
    review_id = pending[0]["id"]

    client.patch(f"/api/admin/reviews/{review_id}", json={"is_approved": True})
    assert len(client.get("/api/reviews").json()) == 1

    assert client.delete(f"/api/admin/reviews/{review_id}").status_code == 204
    assert client.get("/api/reviews").json() == []


def test_review_moderation_requires_authentication(client):
    assert client.get("/api/admin/reviews").status_code == status.HTTP_401_UNAUTHORIZED


# ------------------- C5: must_change_password is enforced -------------------

def test_admin_with_unchanged_password_is_locked_out_of_the_api(client, session: Session):
    """The flag must be enforced server-side, not only by the React redirect."""
    session.add(Admin(
        username="admin",
        password_hash=password_hash.hash("seeded-password-123"),
        must_change_password=True,
    ))
    session.commit()

    login = client.post(
        "/api/admin/login",
        json={"username": "admin", "password": "seeded-password-123"},
    )
    assert login.status_code == status.HTTP_200_OK

    blocked = client.get("/api/admin/orders")
    assert blocked.status_code == status.HTTP_403_FORBIDDEN
    assert blocked.json()["detail"]["error"]["code"] == "PASSWORD_CHANGE_REQUIRED"

    changed = client.post(
        "/api/admin/change-password",
        json={
            "current_password": "seeded-password-123",
            "new_password": "a-much-better-password",
        },
    )
    assert changed.status_code == status.HTTP_200_OK
    assert client.get("/api/admin/orders").status_code == status.HTTP_200_OK


def test_seed_has_no_hardcoded_password(monkeypatch):
    import app.seed as seed_module

    assert "alnoor-admin-2026" not in inspect.getsource(seed_module)

    monkeypatch.delenv("ADMIN_INITIAL_PASSWORD", raising=False)
    with pytest.raises(SystemExit):
        seed_module.seed_admin()


# ------------- C6 / C7: no insecure config defaults, secure cookies ---------

VALID_FERNET_KEY = "X9sgoQqQdRMc-L_w1S9bnbTmuRMJ4SDMbsmFyr5UHDc="  # a real key, so the JWT test fails on the secret


@pytest.mark.parametrize("weak_secret", ["change-me-in-production", "short", ""])
def test_settings_reject_placeholder_jwt_secret(weak_secret):
    from app.config import Settings

    with pytest.raises(ValidationError):
        Settings(
            database_url="postgresql://x/y",
            jwt_secret=weak_secret,
            cart_encryption_key=VALID_FERNET_KEY,
        )


def test_settings_reject_invalid_cart_encryption_key():
    from app.config import Settings

    with pytest.raises(ValidationError):
        Settings(
            database_url="postgresql://x/y",
            jwt_secret="a" * 64,
            cart_encryption_key="not-a-valid-fernet-key",
        )


def test_auth_cookies_carry_secure_flag_when_configured(client, session: Session, monkeypatch):
    from app.config import settings

    monkeypatch.setattr(settings, "cookie_secure", True)
    session.add(Admin(
        username="admin",
        password_hash=password_hash.hash("test-admin-password"),
        must_change_password=False,
    ))
    session.commit()

    response = client.post(
        "/api/admin/login",
        json={"username": "admin", "password": "test-admin-password"},
    )

    set_cookies = response.headers.get_list("set-cookie")
    assert set_cookies, "login set no cookies"
    for cookie in set_cookies:
        assert "Secure" in cookie, f"cookie missing Secure flag: {cookie}"
        assert "HttpOnly" in cookie
