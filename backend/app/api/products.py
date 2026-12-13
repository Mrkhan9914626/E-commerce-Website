from fastapi import APIRouter, HTTPException, Query, status

from app.db import SessionDep
from app.models.product import Product
from app.schemas.error import ErrorResponse
from app.schemas.product import (
    LOW_STOCK_THRESHOLD,
    ProductDetail,
    ProductSummary,
    SizeVariant,
)
from app.services import product_service

router = APIRouter(tags=["Products"])


def _variants(product: Product) -> list[SizeVariant]:
    return [
        SizeVariant(
            id=v.id,
            size_ml=v.size_ml,
            price_pkr=float(v.price_pkr),
            in_stock=v.stock_quantity > 0,
            low_stock=0 < v.stock_quantity <= LOW_STOCK_THRESHOLD,
        )
        for v in product.variants
    ]


def _first_available_variant_id(product: Product) -> str | None:
    """Default to a size the customer can actually buy."""
    for v in product.variants:
        if v.stock_quantity > 0:
            return v.id
    return product.variants[0].id if product.variants else None


def _to_summary(product: Product) -> ProductSummary:
    variants = _variants(product)
    in_stock_variants = [v for v in variants if v.in_stock]
    # Price from what is buyable, falling back to the full range when sold out.
    priced = in_stock_variants or variants
    return ProductSummary(
        id=product.id,
        name=product.name,
        image_url=product.image_url,
        in_stock=bool(in_stock_variants),
        is_top_seller=product.is_top_seller,
        min_price_pkr=min((v.price_pkr for v in priced), default=None),
        default_variant_id=_first_available_variant_id(product),
        variants=variants,
    )


@router.get("/api/products", response_model=list[ProductSummary])
def list_products(
    session: SessionDep,
    limit: int = Query(default=100, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
):
    """List products, newest first. Archived products are excluded."""
    products = product_service.get_all_products(session, limit=limit, offset=offset)
    return [_to_summary(p) for p in products]


@router.get("/api/products/top-sellers", response_model=list[ProductSummary])
def top_sellers(session: SessionDep, limit: int = Query(default=5, ge=1, le=20)):
    """Return top-selling products."""
    return [_to_summary(p) for p in product_service.get_top_sellers(session, limit=limit)]


@router.get(
    "/api/products/{product_id}",
    response_model=ProductDetail,
    responses={
        404: {"model": ErrorResponse, "description": "Product not found"},
    },
)
def get_product(product_id: str, session: SessionDep):
    """Get full product details with all size variants."""
    product = product_service.get_product_by_id(session, product_id)
    if not product or product.is_archived:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Product with id={product_id} not found",
                }
            },
        )

    summary = _to_summary(product)
    return ProductDetail(**summary.model_dump(), description=product.description)
