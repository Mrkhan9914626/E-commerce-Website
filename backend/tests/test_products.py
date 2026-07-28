"""Tests for US1 — Browse Products."""

from fastapi import status
from sqlmodel import Session
from app.models.product import Product, SizeVariant


def test_list_products_returns_all_products(client, session: Session):
    """T061: Product listing endpoint returns all products with correct summary shape."""
    # Seed test data
    product = Product(name="Rose Oud", stock_quantity=10)
    session.add(product)
    session.commit()

    response = client.get("/api/products")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert isinstance(data, list)
    assert len(data) == 1
    assert data[0]["name"] == "Rose Oud"
    assert data[0]["id"] == product.id
    assert "image_url" in data[0]
    assert "stock_quantity" in data[0]
    assert "min_price_pkr" in data[0]
    assert data[0]["min_price_pkr"] is None  # no variants seeded
    assert "default_variant_id" in data[0]
    assert data[0]["default_variant_id"] is None


def test_product_detail_returns_full_product_with_variants(client, session: Session):
    """T062: Product detail endpoint returns full product with size variants."""
    product = Product(name="Oud Royal", description="Premium", stock_quantity=5)
    session.add(product)
    session.flush()

    variant = SizeVariant(product_id=product.id, size_ml=50, price_pkr=2500.0)
    session.add(variant)
    session.commit()

    response = client.get(f"/api/products/{product.id}")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["name"] == "Oud Royal"
    assert data["description"] == "Premium"
    assert len(data["variants"]) == 1
    assert data["variants"][0]["size_ml"] == 50
    assert data["variants"][0]["price_pkr"] == 2500.0


def test_product_detail_returns_404_for_nonexistent_product(client):
    """T063: Product detail returns 404 for non-existent product."""
    response = client.get("/api/products/nonexistent-id")
    assert response.status_code == status.HTTP_404_NOT_FOUND
    data = response.json()
    assert data["detail"]["error"]["code"] == "RESOURCE_NOT_FOUND"


def test_product_list_includes_variants(client, session: Session):
    """ProductSummary response now includes the full variants list."""
    product = Product(name="Test Oud", stock_quantity=10)
    session.add(product)
    session.flush()

    v1 = SizeVariant(product_id=product.id, size_ml=50, price_pkr=1500.0)
    v2 = SizeVariant(product_id=product.id, size_ml=100, price_pkr=2800.0)
    session.add(v1)
    session.add(v2)
    session.commit()

    response = client.get("/api/products")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert len(data) == 1
    product_data = data[0]
    assert "variants" in product_data
    assert len(product_data["variants"]) == 2
    assert product_data["variants"][0]["size_ml"] == 50
    assert product_data["variants"][0]["price_pkr"] == 1500.0
    assert product_data["variants"][1]["size_ml"] == 100
    assert product_data["variants"][1]["price_pkr"] == 2800.0
    # Existing fields still present
    assert product_data["min_price_pkr"] == 1500.0
    assert product_data["default_variant_id"] == v1.id


def test_out_of_stock_product_shows_zero_stock(client, session: Session):
    """T064: Out-of-stock product shows stock_quantity == 0."""
    product = Product(name="Empty Stock", stock_quantity=0)
    session.add(product)
    session.commit()

    response = client.get(f"/api/products/{product.id}")
    assert response.status_code == status.HTTP_200_OK
    assert response.json()["stock_quantity"] == 0
