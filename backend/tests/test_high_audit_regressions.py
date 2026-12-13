"""Behavioral regressions for confirmed High audit findings."""

from fastapi import status
from uuid import uuid4
from starlette.requests import Request
from sqlmodel import Session, select

from app.models.admin import Admin
from app.models.order import Order, OrderStatus
from app.models.product import Product, SizeVariant
from tests.test_admin import _login_admin, password_hash
from app.middleware.rate_limit import RateLimitMiddleware
from app.config import settings
from app.services import order_service


CUSTOMER = {
    "customer_name": "Ali Raza",
    "customer_email": "ali@example.com",
    "customer_phone": "+923001234567",
    "delivery_address": "42 Model Town, Lahore",
}


def _variant(session: Session, stock: int = 100) -> SizeVariant:
    product = Product(name="Oud")
    session.add(product)
    session.flush()
    variant = SizeVariant(product_id=product.id, size_ml=30, price_pkr=1000, stock_quantity=stock)
    session.add(variant)
    session.commit()
    return variant


def test_duplicate_direct_lines_cannot_exceed_per_variant_limit(client, session: Session):
    variant = _variant(session)
    response = client.post("/api/orders", json={
        **CUSTOMER,
        "direct_items": [
            {"size_variant_id": variant.id, "quantity": 50},
            {"size_variant_id": variant.id, "quantity": 50},
        ],
    })
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    session.refresh(variant)
    assert variant.stock_quantity == 100


def test_single_anonymous_order_cannot_reserve_over_fifty_units(client, session: Session):
    first = _variant(session)
    second = _variant(session)
    response = client.post("/api/orders", json={
        **CUSTOMER,
        "direct_items": [
            {"size_variant_id": first.id, "quantity": 50},
            {"size_variant_id": second.id, "quantity": 50},
        ],
    })
    assert response.status_code == 400
    session.refresh(first)
    session.refresh(second)
    assert (first.stock_quantity, second.stock_quantity) == (100, 100)


def test_archiving_delivered_order_preserves_sold_stock(client, session: Session):
    _login_admin(client, session)
    variant = _variant(session, stock=10)
    placed = client.post("/api/orders", json={
        **CUSTOMER,
        "direct_items": [{"size_variant_id": variant.id, "quantity": 2}],
    })
    order = session.exec(select(Order)).first()
    order.status = OrderStatus.DELIVERED
    session.commit()
    assert client.delete(f"/api/admin/orders/{placed.json()['order_id']}").status_code == 200
    session.refresh(variant)
    assert variant.stock_quantity == 8


def test_open_order_must_be_cancelled_before_archiving(client, session: Session):
    _login_admin(client, session)
    variant = _variant(session, stock=10)
    placed = client.post("/api/orders", json={
        **CUSTOMER,
        "direct_items": [{"size_variant_id": variant.id, "quantity": 2}],
    })
    order_id = placed.json()["order_id"]
    assert client.delete(f"/api/admin/orders/{order_id}").status_code == 409
    session.refresh(variant)
    assert variant.stock_quantity == 8


def test_unavailable_cart_item_blocks_checkout_instead_of_silently_changing_total(client, session: Session):
    variant = _variant(session, stock=10)
    client.post("/api/cart", json={
        "product_id": variant.product_id,
        "size_variant_id": variant.id,
        "quantity": 1,
    })
    product = session.get(Product, variant.product_id)
    product.is_archived = True
    session.commit()
    response = client.post("/api/orders", json=CUSTOMER)
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    session.refresh(variant)
    assert variant.stock_quantity == 10


def test_forced_password_change_rejects_existing_password(client, session: Session):
    session.add(Admin(
        username="admin",
        password_hash=password_hash.hash("seeded-password-123"),
        must_change_password=True,
    ))
    session.commit()
    client.post("/api/admin/login", json={"username": "admin", "password": "seeded-password-123"})
    response = client.post("/api/admin/change-password", json={
        "current_password": "seeded-password-123",
        "new_password": "seeded-password-123",
    })
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert client.get("/api/admin/orders").status_code == status.HTTP_403_FORBIDDEN


def test_order_id_alone_cannot_disclose_private_details(client, session: Session):
    variant = _variant(session, stock=10)
    placed = client.post("/api/orders", json={
        **CUSTOMER,
        "direct_items": [{"size_variant_id": variant.id, "quantity": 1}],
    }).json()
    order_id = placed["order_id"]
    assert client.get(f"/api/orders/lookup/{order_id}").status_code == 403
    assert client.get(f"/api/orders/lookup/{order_id}?token=forged").status_code == 403
    authorized = client.get(f"/api/orders/lookup/{order_id}", params={"token": placed["tracking_token"]})
    assert authorized.status_code == 200
    assert authorized.json()["customer_email"] == CUSTOMER["customer_email"]


def test_cross_origin_admin_form_cannot_create_product(client, session: Session):
    _login_admin(client, session)
    response = client.post(
        "/api/admin/products",
        data={"name": "Injected", "variants": "[]"},
        headers={"Origin": "https://attacker.example"},
    )
    assert response.status_code == 403
    assert session.exec(select(Product).where(Product.name == "Injected")).first() is None


def test_admin_cookie_write_without_origin_is_rejected(client, session: Session):
    _login_admin(client, session)
    response = client.post(
        "/api/admin/products",
        data={"name": "No Origin", "variants": "[]"},
        headers={"Origin": ""},
    )
    assert response.status_code == 403
    assert session.exec(select(Product).where(Product.name == "No Origin")).first() is None


def test_unverified_forwarded_ip_cannot_select_a_new_rate_limit_bucket(monkeypatch):
    monkeypatch.setattr(settings, "trusted_proxy", True)
    limiter = RateLimitMiddleware(lambda scope, receive, send: None)
    request = Request({
        "type": "http", "method": "POST", "path": "/api/admin/login",
        "headers": [(b"x-forwarded-for", b"198.51.100.1")],
        "client": ("203.0.113.10", 1234), "server": ("testserver", 80), "scheme": "http",
    })
    assert limiter._client_ip(request) == "203.0.113.10"


def test_forwarded_chain_is_not_used_as_a_rate_limit_identity(monkeypatch):
    monkeypatch.setattr(settings, "trusted_proxy", True)
    monkeypatch.setattr(settings, "trusted_proxy_cidrs", "203.0.113.0/24")
    limiter = RateLimitMiddleware(lambda scope, receive, send: None)
    request = Request({
        "type": "http", "method": "POST", "path": "/api/admin/login",
        "headers": [(b"x-forwarded-for", b"198.51.100.1, 203.0.113.77")],
        "client": ("203.0.113.10", 1234), "server": ("testserver", 80), "scheme": "http",
    })
    assert limiter._client_ip(request) == "203.0.113.10"


def test_oversized_unauthenticated_upload_is_rejected_before_parsing(client):
    response = client.post(
        "/api/admin/products",
        data={"name": "Oversized", "variants": "[]"},
        files={"image": ("big.jpg", b"x" * (6 * 1024 * 1024 + 1), "image/jpeg")},
    )
    assert response.status_code == 413


def test_stale_admin_stock_edit_cannot_restore_sold_inventory(client, session: Session):
    _login_admin(client, session)
    variant = _variant(session, stock=10)
    product = session.get(Product, variant.product_id)
    variant.stock_quantity = 8
    session.commit()
    response = client.put(f"/api/admin/products/{product.id}", json={
        "name": "Renamed Oud",
        "variants": [{
            "id": variant.id, "size_ml": 30, "price_pkr": 1000,
            "stock_quantity": 10, "expected_stock_quantity": 10,
        }],
    })
    assert response.status_code == 409
    session.refresh(variant)
    assert variant.stock_quantity == 8


def test_stale_order_object_cannot_restore_stock_twice(client, session: Session):
    variant = _variant(session, stock=10)
    client.post("/api/orders", json={
        **CUSTOMER,
        "direct_items": [{"size_variant_id": variant.id, "quantity": 1}],
    })
    order = session.exec(select(Order)).first()
    with Session(session.bind) as other_session:
        stale_order = other_session.get(Order, order.id)
        assert stale_order.stock_restored is False
        order_service.restore_stock(session, order)
        session.commit()
        assert order_service.restore_stock(other_session, stale_order) is False
        other_session.commit()
    session.refresh(variant)
    assert variant.stock_quantity == 10


def test_price_change_requires_customer_to_review_total(client, session: Session):
    variant = _variant(session, stock=10)
    variant.price_pkr = 2000
    session.commit()
    response = client.post("/api/orders", json={
        **CUSTOMER,
        "expected_total_pkr": 1000,
        "direct_items": [{"size_variant_id": variant.id, "quantity": 1}],
    })
    assert response.status_code == 409
    session.refresh(variant)
    assert variant.stock_quantity == 10


def test_expected_total_tolerates_float_representation_of_same_price(client, session: Session):
    variant = _variant(session, stock=10)
    variant.price_pkr = 0.10
    session.commit()
    response = client.post("/api/orders", json={
        **CUSTOMER,
        "expected_total_pkr": 0.1 + 0.2,
        "direct_items": [{"size_variant_id": variant.id, "quantity": 3}],
    })
    assert response.status_code == 201


def test_checkout_retry_returns_original_order_without_reserving_stock_twice(client, session: Session):
    variant = _variant(session, stock=10)
    payload = {
        **CUSTOMER,
        "direct_items": [{"size_variant_id": variant.id, "quantity": 1}],
    }
    headers = {"Idempotency-Key": str(uuid4())}
    first = client.post("/api/orders", json=payload, headers=headers)
    second = client.post("/api/orders", json=payload, headers=headers)
    assert first.status_code == 201
    assert second.status_code == 201
    assert second.json()["order_id"] == first.json()["order_id"]
    session.refresh(variant)
    assert variant.stock_quantity == 9
