"""Regression tests for the Nice-to-have findings from the September 2026 audit.

Companion to test_security_regressions.py (Critical) and
test_important_regressions.py (Important).
"""

from decimal import Decimal

import pytest
from fastapi import status
from sqlmodel import Session, select

from app.models.order import Order
from app.models.product import Product, SizeVariant
from app.services import order_service
from tests.test_admin import _login_admin

VALID_CUSTOMER = {
    "customer_name": "Ali Raza",
    "customer_email": "ali@example.com",
    "customer_phone": "+923001234567",
    "delivery_address": "42 Model Town, Lahore",
}


def _two_sizes(session: Session, small_stock: int, large_stock: int):
    product = Product(name="Oud Al-Noor")
    session.add(product)
    session.flush()
    small = SizeVariant(
        product_id=product.id, size_ml=50, price_pkr=Decimal("5000.00"),
        stock_quantity=small_stock,
    )
    large = SizeVariant(
        product_id=product.id, size_ml=100, price_pkr=Decimal("9000.00"),
        stock_quantity=large_stock,
    )
    session.add(small)
    session.add(large)
    session.commit()
    for obj in (product, small, large):
        session.refresh(obj)
    return product, small, large


# ------------------ N2: stock is tracked per size --------------------------

def test_selling_one_size_does_not_reduce_another(session: Session, client):
    """The two sizes shared a single pool: selling a 50ml also decremented
    what the 100ml had available."""
    _, small, large = _two_sizes(session, small_stock=5, large_stock=5)

    response = client.post(
        "/api/orders",
        json={**VALID_CUSTOMER, "direct_items": [{"size_variant_id": small.id, "quantity": 2}]},
    )
    assert response.status_code == status.HTTP_201_CREATED

    session.expire_all()
    assert session.get(SizeVariant, small.id).stock_quantity == 3
    assert session.get(SizeVariant, large.id).stock_quantity == 5


def test_one_size_selling_out_leaves_the_other_buyable(session: Session, client):
    product, small, large = _two_sizes(session, small_stock=0, large_stock=4)

    detail = client.get(f"/api/products/{product.id}").json()
    by_size = {v["size_ml"]: v for v in detail["variants"]}
    assert by_size[50]["in_stock"] is False
    assert by_size[100]["in_stock"] is True
    assert detail["in_stock"] is True
    # The default selection must be a size the customer can actually buy.
    assert detail["default_variant_id"] == large.id

    ok = client.post(
        "/api/orders",
        json={**VALID_CUSTOMER, "direct_items": [{"size_variant_id": large.id, "quantity": 1}]},
    )
    assert ok.status_code == status.HTTP_201_CREATED

    sold_out = client.post(
        "/api/orders",
        json={**VALID_CUSTOMER, "direct_items": [{"size_variant_id": small.id, "quantity": 1}]},
    )
    assert sold_out.status_code == status.HTTP_400_BAD_REQUEST


def test_product_is_out_of_stock_only_when_every_size_is(session: Session, client):
    product, _, _ = _two_sizes(session, small_stock=0, large_stock=0)
    assert client.get(f"/api/products/{product.id}").json()["in_stock"] is False


def test_cancelling_returns_stock_to_the_right_size(session: Session, client):
    _, small, large = _two_sizes(session, small_stock=5, large_stock=5)
    client.post(
        "/api/orders",
        json={**VALID_CUSTOMER, "direct_items": [{"size_variant_id": small.id, "quantity": 2}]},
    )
    _login_admin(client, session)
    order = session.exec(select(Order)).first()
    client.patch(f"/api/admin/orders/{order.id}", json={"status": "Cancelled"})

    session.expire_all()
    assert session.get(SizeVariant, small.id).stock_quantity == 5
    assert session.get(SizeVariant, large.id).stock_quantity == 5


# ------------------ N9: exact stock is not public --------------------------

def test_storefront_never_exposes_exact_stock_counts(session: Session, client):
    product, _, _ = _two_sizes(session, small_stock=3, large_stock=42)

    for payload in (
        client.get("/api/products").json()[0],
        client.get(f"/api/products/{product.id}").json(),
    ):
        assert "stock_quantity" not in payload
        for variant in payload["variants"]:
            assert "stock_quantity" not in variant
            assert set(variant) == {"id", "size_ml", "price_pkr", "in_stock", "low_stock"}


def test_low_stock_is_a_band_not_a_number(session: Session, client):
    product, _, _ = _two_sizes(session, small_stock=3, large_stock=42)
    variants = {
        v["size_ml"]: v for v in client.get(f"/api/products/{product.id}").json()["variants"]
    }
    assert variants[50]["low_stock"] is True
    assert variants[100]["low_stock"] is False


def test_admin_sees_exact_stock(session: Session, client):
    product, _, _ = _two_sizes(session, small_stock=3, large_stock=42)
    _login_admin(client, session)

    detail = client.get(f"/api/admin/products/{product.id}").json()
    assert detail["total_stock"] == 45
    assert {v["size_ml"]: v["stock_quantity"] for v in detail["variants"]} == {50: 3, 100: 42}


# ------------------ N11: order id collisions retry -------------------------

def test_order_id_generation_skips_a_taken_id(session: Session, monkeypatch):
    """A collision used to surface as an opaque 500 with the order lost."""
    _, small, _ = _two_sizes(session, small_stock=5, large_stock=5)
    first = order_service.create_order(
        session=session,
        customer_name="Ali", customer_email="a@b.com",
        customer_phone="03001234567", delivery_address="42 Model Town, Lahore",
        cart_items=[{"size_variant_id": small.id, "quantity": 1}],
    )

    # Force the generator to produce the existing id once, then a fresh one.
    produced = iter([first.order_id_display[len(order_service.ORDER_ID_PREFIX):], "ZZZZ2222"])
    monkeypatch.setattr(order_service, "generate", lambda **kwargs: next(produced))

    assert order_service.generate_order_id(session) == "ANP-ZZZZ2222"


def test_order_id_generation_gives_up_rather_than_looping(session: Session, monkeypatch):
    _, small, _ = _two_sizes(session, small_stock=5, large_stock=5)
    existing = order_service.create_order(
        session=session,
        customer_name="Ali", customer_email="a@b.com",
        customer_phone="03001234567", delivery_address="42 Model Town, Lahore",
        cart_items=[{"size_variant_id": small.id, "quantity": 1}],
    )
    suffix = existing.order_id_display[len(order_service.ORDER_ID_PREFIX):]
    monkeypatch.setattr(order_service, "generate", lambda **kwargs: suffix)

    with pytest.raises(ValueError):
        order_service.generate_order_id(session)


# ------------------ N8: localhost is not a production origin ---------------

@pytest.mark.parametrize(
    "environment,expected_localhost",
    [("development", True), ("production", False)],
)
def test_localhost_origins_only_outside_production(environment, expected_localhost):
    from app.config import Settings
    from tests.test_security_regressions import VALID_FERNET_KEY

    settings = Settings(
        database_url="postgresql://x/y",
        jwt_secret="a" * 64,
        cart_encryption_key=VALID_FERNET_KEY,
        environment=environment,
        cors_origins="https://alnoorperfumes.com",
    )
    has_localhost = any("localhost" in o for o in settings.allowed_origins)
    assert has_localhost is expected_localhost
    assert "https://alnoorperfumes.com" in settings.allowed_origins


# ------------------ N5: a confirmation survives a refresh ------------------

def test_order_is_retrievable_by_id_after_the_fact(session: Session, client):
    """The confirmation page now loads from /orders/lookup/{id}, so a refresh
    or a shared link still resolves instead of losing the order."""
    _, small, _ = _two_sizes(session, small_stock=5, large_stock=5)
    placed = client.post(
        "/api/orders",
        json={**VALID_CUSTOMER, "direct_items": [{"size_variant_id": small.id, "quantity": 1}]},
    ).json()

    fetched = client.get(f"/api/orders/lookup/{placed['order_id']}", params={"token": placed["tracking_token"]})
    assert fetched.status_code == status.HTTP_200_OK
    body = fetched.json()
    assert body["order_id"] == placed["order_id"]
    assert body["total_pkr"] == placed["total_pkr"]
    assert len(body["line_items"]) == len(placed["line_items"])
