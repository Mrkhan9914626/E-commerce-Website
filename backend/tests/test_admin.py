"""Tests for US4 (Admin Products) and US5 (Admin Orders)."""

from fastapi import status
from sqlmodel import Session
from app.models.admin import Admin
from app.models.product import Product, SizeVariant
from app.models.order import Order, OrderLineItem, OrderStatus
from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()


def _seed_admin(session: Session) -> Admin:
    """Helper: create and return an admin user."""
    admin = Admin(
        username="admin",
        password_hash=password_hash.hash("test-admin-password"),
        must_change_password=False,
    )
    session.add(admin)
    session.commit()
    return admin


def _login_admin(client, session: Session):
    """Helper: seed admin and log in, returning the response cookies."""
    _seed_admin(session)
    response = client.post(
        "/api/admin/login",
        json={"username": "admin", "password": "test-admin-password"},
    )
    assert response.status_code == status.HTTP_200_OK
    return response.cookies


def test_admin_login_valid_credentials_sets_cookie(client, session: Session):
    """T074: Admin login with valid credentials sets cookie."""
    cookies = _login_admin(client, session)
    assert "access_token" in cookies


def test_admin_login_invalid_credentials_returns_401(client):
    """T075: Admin login with invalid credentials returns 401."""
    response = client.post(
        "/api/admin/login",
        json={"username": "admin", "password": "wrong-password"},
    )
    assert response.status_code == status.HTTP_401_UNAUTHORIZED
    data = response.json()
    assert data["detail"]["error"]["code"] == "UNAUTHORIZED"


def test_admin_create_product(client, session: Session):
    """T076: Admin create product with variants."""
    cookies = _login_admin(client, session)

    response = client.post(
        "/api/admin/products",
        data={
            "name": "New Oud",
            "description": "Premium Arabian Oud",
            "variants": '[{"size_ml": 30, "price_pkr": 1500, "stock_quantity": 12}, '
                        '{"size_ml": 50, "price_pkr": 2500, "stock_quantity": 8}]',
        },
        cookies=cookies,
    )
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert data["name"] == "New Oud"
    assert len(data["variants"]) == 2
    assert data["total_stock"] == 20
    assert {v["size_ml"]: v["stock_quantity"] for v in data["variants"]} == {30: 12, 50: 8}


def test_admin_update_product(client, session: Session):
    """T077: Admin update product."""
    cookies = _login_admin(client, session)

    # Create product first
    create_resp = client.post(
        "/api/admin/products",
        data={
            "name": "Original",
            "variants": '[{"size_ml": 30, "price_pkr": 1000, "stock_quantity": 10}]',
        },
        cookies=cookies,
    )
    product_id = create_resp.json()["id"]

    # Update product
    response = client.put(
        f"/api/admin/products/{product_id}",
        json={
            "name": "Updated Name",
            "variants": [{"size_ml": 30, "price_pkr": 1000, "stock_quantity": 15}],
        },
        cookies=cookies,
    )
    assert response.status_code == status.HTTP_200_OK
    assert response.json()["name"] == "Updated Name"
    assert response.json()["total_stock"] == 15


def test_admin_delete_product(client, session: Session):
    """T078: Admin delete product."""
    cookies = _login_admin(client, session)

    create_resp = client.post(
        "/api/admin/products",
        data={
            "name": "To Delete",
            "variants": '[{"size_ml": 50, "price_pkr": 2000, "stock_quantity": 5}]',
        },
        cookies=cookies,
    )
    product_id = create_resp.json()["id"]

    response = client.delete(
        f"/api/admin/products/{product_id}",
        cookies=cookies,
    )
    assert response.status_code == status.HTTP_204_NO_CONTENT


def test_unauthenticated_admin_endpoints_returns_401(client):
    """T079: Unauthenticated admin endpoints return 401."""
    response = client.get("/api/admin/me")
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


def test_admin_list_orders(client, session: Session):
    """T080: Admin list orders returns all orders."""
    cookies = _login_admin(client, session)

    # Create a test order directly
    order = Order(
        order_id_display="ANP-TEST1234",
        customer_name="Test Customer",
        customer_email="test@test.com",
        customer_phone="+923001234567",
        delivery_address="42 Test Street, Lahore",
        status=OrderStatus.PLACED,
        total_pkr=1000.0,
    )
    session.add(order)
    session.commit()

    response = client.get("/api/admin/orders", cookies=cookies)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert len(data) >= 1
    assert data[0]["order_id"] == "ANP-TEST1234"


def test_admin_get_order_detail(client, session: Session):
    """T081: Admin get order detail."""
    cookies = _login_admin(client, session)

    order = Order(
        order_id_display="ANP-DETAIL1",
        customer_name="Detail Customer",
        customer_email="detail@test.com",
        customer_phone="+923001234567",
        delivery_address="9 Detail Road, Karachi",
        status=OrderStatus.PLACED,
        total_pkr=2000.0,
    )
    session.add(order)
    session.flush()

    product = Product(name="Detail Product")
    session.add(product)
    session.flush()

    variant = SizeVariant(product_id=product.id, size_ml=50, price_pkr=2000.0, stock_quantity=10)
    session.add(variant)
    session.flush()

    line_item = OrderLineItem(
        order_id=order.id,
        product_id=product.id,
        size_variant_id=variant.id,
        product_name=product.name,
        size_ml=50,
        unit_price_pkr=2000.0,
        quantity=1,
        subtotal_pkr=2000.0,
    )
    session.add(line_item)
    session.commit()

    response = client.get(f"/api/admin/orders/{order.id}", cookies=cookies)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["order_id"] == "ANP-DETAIL1"
    assert len(data["line_items"]) == 1


def test_admin_update_order_status_valid_transition(client, session: Session):
    """T082: Admin update order status (valid transition)."""
    cookies = _login_admin(client, session)

    order = Order(
        order_id_display="ANP-STATUS1",
        customer_name="Status Customer",
        customer_email="s@test.com",
        customer_phone="+923001234567",
        delivery_address="17 Mall Road, Lahore",
        status=OrderStatus.PLACED,
        total_pkr=1000.0,
    )
    session.add(order)
    session.commit()

    response = client.patch(
        f"/api/admin/orders/{order.id}",
        json={"status": "Confirmed"},
        cookies=cookies,
    )
    assert response.status_code == status.HTTP_200_OK
    assert response.json()["status"] == "Confirmed"


def test_admin_update_order_status_invalid_transition_returns_400(client, session: Session):
    """T083: Admin update order status (invalid transition) returns 400."""
    cookies = _login_admin(client, session)

    order = Order(
        order_id_display="ANP-INVALID",
        customer_name="Invalid Customer",
        customer_email="i@test.com",
        customer_phone="+923001234567",
        delivery_address="17 Mall Road, Lahore",
        status=OrderStatus.DELIVERED,
        total_pkr=1000.0,
    )
    session.add(order)
    session.commit()

    # Can't transition from Delivered to anything
    response = client.patch(
        f"/api/admin/orders/{order.id}",
        json={"status": "Placed"},
        cookies=cookies,
    )
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    data = response.json()
    assert data["detail"]["error"]["code"] == "BAD_REQUEST"
