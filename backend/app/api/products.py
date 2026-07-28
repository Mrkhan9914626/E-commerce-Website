from fastapi import APIRouter, HTTPException, status, Query
from app.db import SessionDep
from app.services import product_service
from app.schemas.product import ProductSummary, ProductDetail
from app.schemas.error import ErrorResponse

router = APIRouter(tags=["Products"])


@router.get("/api/products", response_model=list[ProductSummary])
def list_products(session: SessionDep):
    """List all products ordered by creation date (newest first)."""
    products = product_service.get_all_products(session)
    return [
        ProductSummary(
            id=p.id,
            name=p.name,
            image_url=p.image_url,
            stock_quantity=p.stock_quantity,
            is_top_seller=p.is_top_seller,
            min_price_pkr=min((v.price_pkr for v in p.variants), default=None),
            default_variant_id=p.variants[0].id if p.variants else None,
            variants=[
                {"id": v.id, "size_ml": v.size_ml, "price_pkr": v.price_pkr}
                for v in p.variants
            ],
        )
        for p in products
    ]


@router.get(
    "/api/products/top-sellers",
    response_model=list[ProductSummary],
)
def top_sellers(session: SessionDep, limit: int = Query(default=5, ge=1, le=20)):
    """Return top-selling products by order quantity."""
    products = product_service.get_top_sellers(session, limit=limit)
    return [
        ProductSummary(
            id=p.id,
            name=p.name,
            image_url=p.image_url,
            stock_quantity=p.stock_quantity,
            is_top_seller=p.is_top_seller,
            min_price_pkr=min((v.price_pkr for v in p.variants), default=None),
            default_variant_id=p.variants[0].id if p.variants else None,
            variants=[
                {"id": v.id, "size_ml": v.size_ml, "price_pkr": v.price_pkr}
                for v in p.variants
            ],
        )
        for p in products
    ]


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
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Product with id={product_id} not found",
                }
            },
        )

    return ProductDetail(
        id=product.id,
        name=product.name,
        image_url=product.image_url,
        stock_quantity=product.stock_quantity,
        is_top_seller=product.is_top_seller,
        description=product.description,
        variants=[
            {"id": v.id, "size_ml": v.size_ml, "price_pkr": v.price_pkr}
            for v in product.variants
        ],
    )
