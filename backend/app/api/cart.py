import uuid
from fastapi import APIRouter, Request, Response, HTTPException, status
from app.db import SessionDep
from app.schemas.cart import (
    AddToCartRequest,
    UpdateQuantityRequest,
    CartResponse,
    CartItemResponse,
)
from app.schemas.error import ErrorResponse
from app.services import cart_service
from app.models.product import Product, SizeVariant

CART_COOKIE_NAME = "alnoor_cart"
CART_MAX_AGE = 7 * 24 * 60 * 60  # 7 days

router = APIRouter(tags=["Cart"])


def _get_cart_from_cookie(request: Request) -> dict:
    encrypted = request.cookies.get(CART_COOKIE_NAME)
    if not encrypted:
        return cart_service.create_empty_cart()
    decrypted = cart_service.decrypt_cart(encrypted)
    if decrypted is None:
        return cart_service.create_empty_cart()
    return decrypted


def _set_cart_cookie(response: Response, cart_data: dict):
    encrypted = cart_service.encrypt_cart(cart_data)
    response.set_cookie(
        key=CART_COOKIE_NAME,
        value=encrypted,
        max_age=CART_MAX_AGE,
        httponly=True,
        samesite="lax",
        secure=False,  # Set to True in production with HTTPS
    )


def _build_cart_response(cart_data: dict) -> CartResponse:
    return CartResponse(
        items=[CartItemResponse(**item) for item in cart_data.get("items", [])],
        total_pkr=cart_data.get("total_pkr", 0),
    )


@router.get("/api/cart", response_model=CartResponse)
def get_cart(request: Request):
    """Get current session cart from encrypted cookie."""
    cart_data = _get_cart_from_cookie(request)
    return _build_cart_response(cart_data)


@router.post(
    "/api/cart",
    response_model=CartResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid request or out of stock"},
    },
)
def add_to_cart(
    request: Request,
    response: Response,
    cart_item: AddToCartRequest,
    session: SessionDep,
):
    """Add an item with a specific size variant to the cart."""
    # Validate product exists
    product = session.get(Product, cart_item.product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "BAD_REQUEST",
                    "message": f"Product with id={cart_item.product_id} not found",
                }
            },
        )

    # Validate size variant exists and belongs to product
    variant = session.get(SizeVariant, cart_item.size_variant_id)
    if not variant or variant.product_id != cart_item.product_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "BAD_REQUEST",
                    "message": f"Size variant with id={cart_item.size_variant_id} not found for product {product.name}",
                }
            },
        )

    # Check stock
    if product.stock_quantity < cart_item.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "OUT_OF_STOCK",
                    "message": f"Insufficient stock for {product.name}. Available: {product.stock_quantity}, requested: {cart_item.quantity}",
                }
            },
        )

    cart_data = _get_cart_from_cookie(request)
    items = cart_data["items"]

    # Check if same product+size already in cart
    existing_item = next(
        (
            item
            for item in items
            if item["product_id"] == cart_item.product_id
            and item["size_variant_id"] == cart_item.size_variant_id
        ),
        None,
    )

    if existing_item:
        existing_item["quantity"] += cart_item.quantity
        existing_item["subtotal_pkr"] = (
            existing_item["unit_price_pkr"] * existing_item["quantity"]
        )
    else:
        items.append({
            "id": str(uuid.uuid4()),
            "product_id": cart_item.product_id,
            "size_variant_id": cart_item.size_variant_id,
            "product_name": product.name,
            "size_ml": variant.size_ml,
            "unit_price_pkr": variant.price_pkr,
            "quantity": cart_item.quantity,
            "subtotal_pkr": variant.price_pkr * cart_item.quantity,
        })

    cart_data["total_pkr"] = cart_service.calculate_total(items)
    _set_cart_cookie(response, cart_data)

    return _build_cart_response(cart_data)


@router.patch(
    "/api/cart/items/{item_id}",
    response_model=CartResponse,
    responses={
        404: {"model": ErrorResponse, "description": "Item not found in cart"},
    },
)
def update_cart_item_quantity(
    request: Request,
    response: Response,
    item_id: str,
    update: UpdateQuantityRequest,
):
    """Update the quantity of a specific cart item."""
    cart_data = _get_cart_from_cookie(request)
    items = cart_data["items"]

    target = next((item for item in items if item["id"] == item_id), None)
    if not target:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Cart item with id={item_id} not found in your cart",
                }
            },
        )

    target["quantity"] = update.quantity
    target["subtotal_pkr"] = target["unit_price_pkr"] * update.quantity
    cart_data["total_pkr"] = cart_service.calculate_total(items)
    _set_cart_cookie(response, cart_data)

    return _build_cart_response(cart_data)


@router.delete(
    "/api/cart/items/{item_id}",
    response_model=CartResponse,
    responses={
        404: {"model": ErrorResponse, "description": "Item not found in cart"},
    },
)
def remove_cart_item(
    request: Request,
    response: Response,
    item_id: str,
):
    """Remove an item from the cart."""
    cart_data = _get_cart_from_cookie(request)
    items = cart_data["items"]

    target = next((item for item in items if item["id"] == item_id), None)
    if not target:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Cart item with id={item_id} not found in your cart",
                }
            },
        )

    cart_data["items"] = [item for item in items if item["id"] != item_id]
    cart_data["total_pkr"] = cart_service.calculate_total(cart_data["items"])
    _set_cart_cookie(response, cart_data)

    return _build_cart_response(cart_data)
