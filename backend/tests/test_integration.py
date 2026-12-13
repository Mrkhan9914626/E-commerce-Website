"""T084: Full flow integration test.

Flow: admin creates product → customer browses → adds to cart → places order → looks up order.
"""

import re
from fastapi import status
from sqlmodel import Session
from app.models.admin import Admin
from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()


def test_full_flow_admin_creates_product_customer_purchases(client, session: Session):
    """Full integration test covering US1+US2+US3."""
    # ── 1. Admin login ──
    admin = Admin(
        username="admin",
        password_hash=password_hash.hash("test-admin-password"),
        must_change_password=False,
    )
    session.add(admin)
    session.commit()

    login_resp = client.post(
        "/api/admin/login",
        json={"username": "admin", "password": "test-admin-password"},
    )
    cookies = login_resp.cookies

    # ── 2. Admin creates product ──
    create_resp = client.post(
        "/api/admin/products",
        data={
            "name": "Integration Oud",
            "description": "Test product for integration test",
            "variants": '[{"size_ml": 30, "price_pkr": 1500, "stock_quantity": 20}, '
                        '{"size_ml": 50, "price_pkr": 2500, "stock_quantity": 10}]',
        },
        cookies=cookies,
    )
    assert create_resp.status_code == status.HTTP_201_CREATED
    product_id = create_resp.json()["id"]
    variant_id = create_resp.json()["variants"][0]["id"]

    # ── 3. Customer browses products ──
    browse_resp = client.get("/api/products")
    assert browse_resp.status_code == status.HTTP_200_OK
    product_ids = [p["id"] for p in browse_resp.json()]
    assert product_id in product_ids

    # ── 4. Customer views product detail ──
    detail_resp = client.get(f"/api/products/{product_id}")
    assert detail_resp.status_code == status.HTTP_200_OK
    assert detail_resp.json()["name"] == "Integration Oud"
    assert len(detail_resp.json()["variants"]) == 2

    # ── 5. Customer adds to cart ──
    cart_resp = client.post(
        "/api/cart",
        json={
            "product_id": product_id,
            "size_variant_id": variant_id,
            "quantity": 3,
        },
    )
    assert cart_resp.status_code == status.HTTP_200_OK
    assert cart_resp.json()["items"][0]["quantity"] == 3

    # ── 6. Customer places order ──
    order_resp = client.post(
        "/api/orders",
        json={
            "customer_name": "Integration Customer",
            "customer_email": "integration@test.com",
            "customer_phone": "+923001234567",
            "delivery_address": "42 Test Street, Lahore",
        },
    )
    assert order_resp.status_code == status.HTTP_201_CREATED
    order_data = order_resp.json()
    assert order_data["status"] == "Placed"
    assert re.match(r"^ANP-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$", order_data["order_id"])

    # ── 7. Customer looks up order ──
    lookup_resp = client.get(f"/api/orders/lookup/{order_data['order_id']}")
    assert lookup_resp.status_code == status.HTTP_200_OK
    assert lookup_resp.json()["order_id"] == order_data["order_id"]
    assert "customer_email" not in lookup_resp.json()

    # ── 8. Verify stock decremented, per variant ──
    admin_after = client.get(f"/api/admin/products/{product_id}", cookies=cookies)
    assert admin_after.status_code == status.HTTP_200_OK
    ordered_variant = next(
        v for v in admin_after.json()["variants"] if v["id"] == variant_id
    )
    assert ordered_variant["stock_quantity"] == 17  # 20 - 3

    # The public view reports availability, never an exact count.
    detail_after = client.get(f"/api/products/{product_id}")
    assert detail_after.json()["in_stock"] is True
    assert "stock_quantity" not in detail_after.json()
