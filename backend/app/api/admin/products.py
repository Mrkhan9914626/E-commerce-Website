import json

import logging

import os

import tempfile

from typing import Optional



from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile, status

from app.db import SessionDep

from app.auth.dependencies import AdminDep

from app.schemas.product import (
    AdminProductDetail,
    AdminProductUpdate,
    AdminSizeVariant,
)

from app.schemas.error import ErrorResponse

from app.services import product_service

from app.storage import upload_image, delete_image



logger = logging.getLogger("alnoor.admin.products")



router = APIRouter(tags=["Admin Products"])


def _to_admin_detail(product) -> AdminProductDetail:
    """Admin view: exact per-variant stock, unlike the public schema."""
    variants = [
        AdminSizeVariant(
            id=v.id,
            size_ml=v.size_ml,
            price_pkr=float(v.price_pkr),
            stock_quantity=v.stock_quantity,
        )
        for v in product.variants
    ]
    return AdminProductDetail(
        id=product.id,
        name=product.name,
        image_url=product.image_url,
        description=product.description,
        is_top_seller=product.is_top_seller,
        is_archived=product.is_archived,
        total_stock=sum(v.stock_quantity for v in variants),
        variants=variants,
    )






@router.get("/api/admin/products", response_model=list[AdminProductDetail])
def admin_list_products(
    session: SessionDep,
    admin: AdminDep,
    include_archived: bool = Query(default=True),
    limit: int = Query(default=200, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
):
    """List products with exact per-variant stock.

    The storefront API reports availability only, so the admin panel needs its
    own view to show and edit real numbers.
    """
    products = product_service.get_all_products(
        session, include_archived=include_archived, limit=limit, offset=offset
    )
    return [_to_admin_detail(p) for p in products]


@router.get(
    "/api/admin/products/{product_id}",
    response_model=AdminProductDetail,
    responses={404: {"model": ErrorResponse, "description": "Product not found"}},
)
def admin_get_product(product_id: str, session: SessionDep, admin: AdminDep):
    """Get one product with exact per-variant stock."""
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
    return _to_admin_detail(product)


@router.post(

    "/api/admin/products",

    response_model=AdminProductDetail,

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


        cloudinary_public_id=cloudinary_public_id,

        variants_data=variants_data,

    )



    session.refresh(product)



    return _to_admin_detail(product)





# Extension comes from the validated content type, never from the filename —

# a crafted filename could otherwise place path separators into the temp path.

ALLOWED_IMAGE_TYPES = {

    "image/jpeg": ".jpg",

    "image/png": ".png",

    "image/webp": ".webp",

}



# Magic bytes, so a renamed file with a spoofed content-type is still rejected.
MAGIC_PREFIXES = (
    bytes.fromhex("ffd8ff"),            # JPEG
    bytes.fromhex("89504e470d0a1a0a"),  # PNG
    b"RIFF",                            # WebP (RIFF container)
)


MAX_IMAGE_BYTES = 5 * 1024 * 1024





def _looks_like_image(contents: bytes) -> bool:

    return any(contents.startswith(prefix) for prefix in MAGIC_PREFIXES)





def _validate_and_upload_image(image: UploadFile) -> tuple[Optional[str], Optional[str]]:

    """Validate an image and upload it to Cloudinary. Returns (url, public_id)."""

    contents = image.file.read(MAX_IMAGE_BYTES + 1)



    if len(contents) > MAX_IMAGE_BYTES:

        raise HTTPException(

            status_code=status.HTTP_400_BAD_REQUEST,

            detail={

                "error": {

                    "code": "BAD_REQUEST",

                    "message": f"Image size ({len(contents) / 1024 / 1024:.1f}MB) exceeds 5MB limit. Use a smaller file.",

                }

            },

        )



    suffix = ALLOWED_IMAGE_TYPES.get(image.content_type or "")

    if suffix is None:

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



    if not _looks_like_image(contents):

        raise HTTPException(

            status_code=status.HTTP_400_BAD_REQUEST,

            detail={

                "error": {

                    "code": "BAD_REQUEST",

                    "message": "That file is not a valid JPEG, PNG or WebP image.",

                    "field": "image",

                }

            },

        )



    tmp_path = None

    try:

        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:

            tmp.write(contents)

            tmp_path = tmp.name



        result = upload_image(tmp_path)

        return result.get("url"), result.get("public_id")

    except HTTPException:

        raise

    except Exception as e:

        logger.exception("Cloudinary upload failed")

        raise HTTPException(

            status_code=status.HTTP_502_BAD_GATEWAY,

            detail={

                "error": {

                    "code": "UPLOAD_FAILED",

                    "message": f"Image upload failed: {e}. Check Cloudinary configuration and try again.",

                }

            },

        )

    finally:

        # The temp file leaked on every single product creation before this.

        if tmp_path:

            try:

                os.unlink(tmp_path)

            except OSError:

                logger.warning("Could not remove temp upload file %s", tmp_path)





@router.put(

    "/api/admin/products/{product_id}",

    response_model=AdminProductDetail,

    responses={

        401: {"description": "Not authenticated"},

        404: {"model": ErrorResponse, "description": "Product not found"},

    },

)

def admin_update_product(

    product_id: str,

    data: AdminProductUpdate,

    session: SessionDep,

    admin: AdminDep,

):

    """Update a product. Variants are matched by id, so order does not matter."""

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



    variants_data = (

        [v.model_dump() for v in data.variants] if data.variants is not None else None

    )



    try:

        product = product_service.update_product(

            session=session,

            product=product,

            name=data.name,

            description=data.description,


            is_top_seller=data.is_top_seller,

            variants_data=variants_data,

        )

    except product_service.StaleStockError as e:
        session.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail={"error": {"code": "STOCK_CONFLICT", "message": str(e)}},
        )
    except ValueError as e:

        raise HTTPException(

            status_code=status.HTTP_400_BAD_REQUEST,

            detail={"error": {"code": "BAD_REQUEST", "message": str(e)}},

        )



    return _to_admin_detail(product)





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
    """Remove a product from the storefront.

    A product referenced by past orders cannot be deleted without breaking the
    foreign key on order_line_items, so it is archived instead: hidden from
    customers, but its order history stays intact.
    """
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

    if product_service.product_has_order_history(session, product):
        product_service.archive_product(session, product)
        return None

    public_id = product.cloudinary_public_id
    product_service.delete_product(session, product)

    # Only after the row is gone — a failed delete must not orphan the image.
    if public_id:
        try:
            delete_image(public_id)
        except Exception:
            logger.warning("Cloudinary image %s left orphaned", public_id)

    return None
