"""Tests for US2 — Cart."""

from fastapi import status
from sqlmodel import Session
from app.models.product import Product, SizeVariant


def _seed_product_with_variant(session: Session):
    """Helper: create a product with one variant and return both."""
    product = Product(name="Test Perfume")
    session.add(product)
    session.flush()
    variant = SizeVariant(product_id=product.id, size_ml=50, price_pkr=2000.0, stock_quantity=10)
    session.add(variant)
    session.commit()
    return product, variant


def test_add_to_cart_returns_updated_cart(client, session: Session):
    """T065: Add to cart returns updated cart with correct item."""
    product, variant = _seed_product_with_variant(session)

    response = client.post(
        "/api/cart",
        json={
            "product_id": product.id,
            "size_variant_id": variant.id,
            "quantity": 2,
        },
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert len(data["items"]) == 1
    assert data["items"][0]["product_name"] == "Test Perfume"
    assert data["items"][0]["quantity"] == 2
    assert data["items"][0]["subtotal_pkr"] == 4000.0
    assert data["total_pkr"] == 4000.0

    # Verify cookie was set
    assert "alnoor_cart" in response.cookies


def test_update_cart_item_quantity(client, session: Session):
    """T066: Update cart item quantity."""
    product, variant = _seed_product_with_variant(session)

    # Add item first
    add_resp = client.post(
        "/api/cart",
        json={
            "product_id": product.id,
            "size_variant_id": variant.id,
            "quantity": 1,
        },
    )
    item_id = add_resp.json()["items"][0]["id"]

    # Update quantity
    response = client.patch(
        f"/api/cart/items/{item_id}",
        json={"quantity": 3},
    )
    assert response.status_code == status.HTTP_200_OK
    items = response.json()["items"]
    assert items[0]["quantity"] == 3
    assert items[0]["subtotal_pkr"] == 6000.0


def test_remove_cart_item(client, session: Session):
    """T067: Remove cart item."""
    product, variant = _seed_product_with_variant(session)

    add_resp = client.post(
        "/api/cart",
        json={
            "product_id": product.id,
            "size_variant_id": variant.id,
            "quantity": 1,
        },
    )
    item_id = add_resp.json()["items"][0]["id"]

    response = client.delete(f"/api/cart/items/{item_id}")
    assert response.status_code == status.HTTP_200_OK
    assert response.json()["items"] == []


def test_add_to_cart_with_zero_stock_returns_error(client, session: Session):
    """T068: Add to cart with zero stock returns error."""
    product = Product(name="No Stock")
    session.add(product)
    session.flush()
    variant = SizeVariant(product_id=product.id, size_ml=30, price_pkr=1000.0, stock_quantity=0)
    session.add(variant)
    session.commit()

    response = client.post(
        "/api/cart",
        json={
            "product_id": product.id,
            "size_variant_id": variant.id,
            "quantity": 1,
        },
    )
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    data = response.json()
    assert data["detail"]["error"]["code"] == "OUT_OF_STOCK"
