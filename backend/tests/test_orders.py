"""Tests for US2 (Order placement) and US3 (Order lookup)."""

import re
from fastapi import status
from sqlmodel import Session
from app.models.product import Product, SizeVariant


def _seed_cart(client, session: Session):
    """Helper: create a product, add it to cart, return cart context."""
    product = Product(name="Test Perfume")
    session.add(product)
    session.flush()
    variant = SizeVariant(product_id=product.id, size_ml=50, price_pkr=2000.0, stock_quantity=10)
    session.add(variant)
    session.commit()

    client.post(
        "/api/cart",
        json={
            "product_id": product.id,
            "size_variant_id": variant.id,
            "quantity": 2,
        },
    )
    return product, variant


def test_place_order_creates_order_and_decrements_stock(client, session: Session):
    """T069: Place order creates order with correct status and decrements stock."""
    product, variant = _seed_cart(client, session)

    # Place order
    response = client.post(
        "/api/orders",
        json={
            "customer_name": "Ali Khan",
            "customer_email": "ali@example.com",
            "customer_phone": "+923001234567",
            "delivery_address": "123 Main St, Lahore",
        },
    )
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert data["status"] == "Placed"
    assert data["line_items"][0]["product_name"] == "Test Perfume"
    assert data["total_pkr"] == 4000.0

    # Verify stock decremented
    session.refresh(variant)
    assert variant.stock_quantity == 8


def test_place_order_with_out_of_stock_returns_400(client, session: Session):
    """T070: Place order with out-of-stock item returns 400."""
    product = Product(name="Low Stock")
    session.add(product)
    session.flush()
    variant = SizeVariant(product_id=product.id, size_ml=30, price_pkr=1000.0, stock_quantity=1)
    session.add(variant)
    session.commit()

    # Add more than available stock
    client.post(
        "/api/cart",
        json={
            "product_id": product.id,
            "size_variant_id": variant.id,
            "quantity": 5,
        },
    )

    response = client.post(
        "/api/orders",
        json={
            "customer_name": "Ali",
            "customer_email": "ali@test.com",
            "customer_phone": "+923001234567",
            "delivery_address": "8 Model Town, Lahore",
        },
    )
    assert response.status_code == status.HTTP_400_BAD_REQUEST


def test_order_id_format_matches_anp_pattern(client, session: Session):
    """T071: Order ID format matches ANP-XXXXX pattern."""
    _seed_cart(client, session)

    response = client.post(
        "/api/orders",
        json={
            "customer_name": "Customer",
            "customer_email": "c@test.com",
            "customer_phone": "+923001234567",
            "delivery_address": "17 Mall Road, Lahore",
        },
    )
    order_id = response.json()["order_id"]
    assert re.match(r"^ANP-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$", order_id)


def test_order_lookup_by_display_id(client, session: Session):
    """T072: Order lookup by display ID returns full order details."""
    _seed_cart(client, session)

    place_resp = client.post(
        "/api/orders",
        json={
            "customer_name": "Lookup User",
            "customer_email": "lookup@test.com",
            "customer_phone": "+923001234567",
            "delivery_address": "42 Test Street, Lahore",
        },
    )
    order_id = place_resp.json()["order_id"]
    # Look up the order using only the ID.
    response = client.get(f"/api/orders/lookup/{order_id}")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["order_id"] == order_id
    assert data["status"] == "Placed"
    assert len(data["line_items"]) == 1
    assert "customer_email" not in data
    assert "customer_phone" not in data
    assert "delivery_address" not in data


def test_order_lookup_nonexistent_id_returns_404(client):
    """T073: Order lookup with non-existent ID returns 404."""
    response = client.get("/api/orders/lookup/ANP-INVALID1")
    assert response.status_code == status.HTTP_404_NOT_FOUND
    data = response.json()
    assert data["detail"]["error"]["code"] == "RESOURCE_NOT_FOUND"
