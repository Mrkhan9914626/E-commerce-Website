from fastapi import APIRouter, Request, Response, HTTPException, status
from app.db import SessionDep
from app.schemas.cart import (
    AddToCartRequest,
    UpdateQuantityRequest,
    SizeVariantInfo,
    CartResponse,
    CartItemResponse,
    MessageResponse,
)
from app.schemas.error import ErrorResponse
from app.services import cart_service
from app.models.product import Product, SizeVariant
from app.config import settings

CART_COOKIE_NAME = "alnoor_cart"
CART_MAX_AGE = 7 * 24 * 60 * 60  # 7 days

# The whole cart lives in one cookie and browsers drop anything over ~4096
# bytes silently. Storing only ids and quantities (never names or prices, which
# are looked up server-side anyway) keeps a full cart comfortably inside that.
MAX_CART_ITEMS = 25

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
        samesite=settings.cookie_samesite,
        secure=settings.cookie_secure,
        path="/",
    )


def _build_cart_response(cart_data: dict, session=None) -> CartResponse:
    """Build the cart response from the database.

    The cookie holds only {id, product_id, size_variant_id, quantity}; names and
    prices are resolved here so what the customer sees always matches what
    create_order will charge, and a stale cookie can never dictate a price.
    """
    items: list[CartItemResponse] = []
    for entry in cart_data.get("items", []):
        if session is None:
            continue

        variant = session.get(SizeVariant, cart_service.entry_variant_id(entry))
        product = session.get(Product, variant.product_id) if variant else None
        # A product or variant deleted since the cart was filled just drops out.
        if product is None or variant is None or product.is_archived:
            continue

        quantity = cart_service.entry_quantity(entry)
        items.append(CartItemResponse(
            id=variant.id,
            product_id=product.id,
            size_variant_id=variant.id,
            product_name=product.name,
            size_ml=variant.size_ml,
            unit_price_pkr=variant.price_pkr,
            quantity=quantity,
            subtotal_pkr=variant.price_pkr * quantity,
            available_variants=[
                SizeVariantInfo(id=v.id, size_ml=v.size_ml, price_pkr=v.price_pkr)
                for v in product.variants
            ],
        ))

    return CartResponse(
        items=items,
        total_pkr=round(sum(i.subtotal_pkr for i in items), 2),
    )


@router.get("/api/cart", response_model=CartResponse)
def get_cart(request: Request, session: SessionDep):
    """Get current session cart from encrypted cookie."""
    cart_data = _get_cart_from_cookie(request)
    return _build_cart_response(cart_data, session)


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

    # Load current cart to compute cumulative quantity
    cart_data = _get_cart_from_cookie(request)
    items = cart_data["items"]

    # Check if same product+size already in cart
    existing_item = next(
        (
            item
            for item in items
            if cart_service.entry_variant_id(item) == cart_item.size_variant_id
        ),
        None,
    )
    existing_quantity = cart_service.entry_quantity(existing_item) if existing_item else 0
    cumulative_requested = existing_quantity + cart_item.quantity

    # Check stock against cumulative cart quantity
    if variant.stock_quantity < cumulative_requested:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "OUT_OF_STOCK",
                    "message": (
                        f"Insufficient stock for {product.name} ({variant.size_ml}ml). "
                        f"Available: {variant.stock_quantity}, "
                        f"in your cart: {existing_quantity}, "
                        f"requested total: {cumulative_requested}. "
                        f"Please reduce the quantity in your cart and try again."
                    ),
                }
            },
        )

    if existing_item:
        existing_item["q"] = existing_quantity + cart_item.quantity
    else:
        if len(items) >= MAX_CART_ITEMS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "error": {
                        "code": "CART_FULL",
                        "message": (
                            f"Your cart is limited to {MAX_CART_ITEMS} different "
                            "items. Remove something, or place this order and "
                            "start another."
                        ),
                    }
                },
            )
        items.append(
            cart_service.make_entry(cart_item.size_variant_id, cart_item.quantity)
        )
    _set_cart_cookie(response, cart_data)

    return _build_cart_response(cart_data, session)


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
    session: SessionDep,
):
    """Update the quantity of a specific cart item."""
    cart_data = _get_cart_from_cookie(request)
    items = cart_data["items"]

    target = next(
        (i for i in items if cart_service.entry_variant_id(i) == item_id), None
    )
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

    target["q"] = update.quantity
    _set_cart_cookie(response, cart_data)

    return _build_cart_response(cart_data, session)


@router.delete(
    "/api/cart",
    response_model=MessageResponse,
)
def clear_cart(request: Request, response: Response):
    """Clear all items from the cart."""
    cart_data = cart_service.create_empty_cart()
    _set_cart_cookie(response, cart_data)
    return MessageResponse(message="Cart cleared")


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
    session: SessionDep,
):
    """Remove an item from the cart."""
    cart_data = _get_cart_from_cookie(request)
    items = cart_data["items"]

    target = next(
        (i for i in items if cart_service.entry_variant_id(i) == item_id), None
    )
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

    cart_data["items"] = [
        i for i in items if cart_service.entry_variant_id(i) != item_id
    ]
    _set_cart_cookie(response, cart_data)

    return _build_cart_response(cart_data, session)
