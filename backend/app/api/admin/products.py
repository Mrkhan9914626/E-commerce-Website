import json
import tempfile
from fastapi import APIRouter, HTTPException, status, UploadFile, File, Form
from typing import Optional
from app.db import SessionDep
from app.auth.dependencies import AdminDep
from app.schemas.product import ProductDetail, SizeVariant
from app.schemas.error import ErrorResponse
from app.services import product_service
from app.storage import upload_image, delete_image

router = APIRouter(tags=["Admin Products"])


@router.post(
    "/api/admin/products",
    response_model=ProductDetail,
    status_code=status.HTTP_201_CREATED,
    responses={
        400: {"model": ErrorResponse, "description": "Validation error"},
        401: {"description": "Not authenticated"},
    },
)
def admin_create_product(
    session: SessionDep,
    admin: AdminDep,
    name: str = Form(...),
    description: Optional[str] = Form(None),
    stock_quantity: int = Form(0),
    variants: str = Form("[]"),
    image: Optional[UploadFile] = File(None),
):
    """Create a new product with optional image upload (JPEG/PNG/WebP, max 5MB)."""
    image_url = None
    cloudinary_public_id = None

    if image and image.filename:
        image_url, cloudinary_public_id = _validate_and_upload_image(image)

    # Parse variants JSON
    try:
        variants_data = json.loads(variants)
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "BAD_REQUEST",
                    "message": "Invalid variants JSON. Must be a JSON array of {size_ml, price_pkr} objects.",
                }
            },
        )

    product = product_service.create_product(
        session=session,
        name=name,
        description=description,
        image_url=image_url,
        stock_quantity=stock_quantity,
        cloudinary_public_id=cloudinary_public_id,
        variants_data=variants_data,
    )

    session.refresh(product)

    return ProductDetail(
        id=product.id,
        name=product.name,
        image_url=product.image_url,
        stock_quantity=product.stock_quantity,
        is_top_seller=product.is_top_seller,
        description=product.description,
        variants=[
            SizeVariant(id=v.id, size_ml=v.size_ml, price_pkr=v.price_pkr)
            for v in product.variants
        ],
    )


def _validate_and_upload_image(image: UploadFile) -> tuple[Optional[str], Optional[str]]:
    """Validate image format/size and upload to Cloudinary. Returns (url, public_id)."""
    contents = image.file.read()

    # Validate file size (5MB)
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "BAD_REQUEST",
                    "message": f"Image size ({len(contents) / 1024 / 1024:.1f}MB) exceeds 5MB limit. Use a smaller file.",
                }
            },
        )

    # Validate format
    allowed_types = {"image/jpeg", "image/png", "image/webp"}
    if image.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "BAD_REQUEST",
                    "message": f"Invalid image format '{image.content_type}'. Supported: JPEG, PNG, WebP.",
                    "field": "image",
                }
            },
        )

    # Upload to Cloudinary
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=f".{image.filename.split('.')[-1]}") as tmp:
            tmp.write(contents)
            tmp_path = tmp.name

        result = upload_image(tmp_path)
        return result.get("url"), result.get("public_id")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={
                "error": {
                    "code": "INTERNAL_ERROR",
                    "message": f"Image upload failed: {str(e)}. Check Cloudinary configuration and try again.",
                }
            },
        )


@router.put(
    "/api/admin/products/{product_id}",
    response_model=ProductDetail,
    responses={
        401: {"description": "Not authenticated"},
        404: {"model": ErrorResponse, "description": "Product not found"},
    },
)
def admin_update_product(
    product_id: str,
    data: dict,
    session: SessionDep,
    admin: AdminDep,
):
    """Update a product. Variants REPLACE existing variants entirely."""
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

    # Parse variants if provided
    variants_data = None
    if "variants" in data and data["variants"] is not None:
        raw = data["variants"]
        try:
            variants_data = json.loads(raw) if isinstance(raw, str) else raw
        except (json.JSONDecodeError, TypeError):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "error": {
                        "code": "BAD_REQUEST",
                        "message": "Invalid variants JSON. Must be a JSON array of {size_ml, price_pkr} objects.",
                    }
                },
            )

    product = product_service.update_product(
        session=session,
        product=product,
        name=data.get("name"),
        description=data.get("description"),
        stock_quantity=data.get("stock_quantity"),
        is_top_seller=data.get("is_top_seller"),
        variants_data=variants_data,
    )

    return ProductDetail(
        id=product.id,
        name=product.name,
        image_url=product.image_url,
        stock_quantity=product.stock_quantity,
        is_top_seller=product.is_top_seller,
        description=product.description,
        variants=[
            SizeVariant(id=v.id, size_ml=v.size_ml, price_pkr=v.price_pkr)
            for v in product.variants
        ],
    )


@router.delete(
    "/api/admin/products/{product_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={
        401: {"description": "Not authenticated"},
        404: {"model": ErrorResponse, "description": "Product not found"},
    },
)
def admin_delete_product(
    product_id: str,
    session: SessionDep,
    admin: AdminDep,
):
    """Delete a product and its image from Cloudinary."""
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

    # Clean up Cloudinary image
    if product.cloudinary_public_id:
        try:
            delete_image(product.cloudinary_public_id)
        except Exception:
            pass  # Non-critical — image orphaned but product deleted

    product_service.delete_product(session, product)
    return None
