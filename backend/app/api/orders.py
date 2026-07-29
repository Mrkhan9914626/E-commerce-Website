from fastapi import APIRouter, HTTPException, status, Request, Response
from app.db import SessionDep
from app.schemas.order import (
    PlaceOrderRequest,
    OrderConfirmation,
    OrderDetail,
    OrderLineItem,
)
from app.schemas.error import ErrorResponse
from app.models.product import Product
from app.services import order_service, cart_service

CART_COOKIE_NAME = "alnoor_cart"

router = APIRouter(tags=["Orders"])


@router.post(
    "/api/orders",
    response_model=OrderConfirmation,
    status_code=status.HTTP_201_CREATED,
    responses={
        400: {"model": ErrorResponse, "description": "Validation error or out of stock"},
    },
)
def place_order(
    request: Request,
    response: Response,
    order_data: PlaceOrderRequest,
    session: SessionDep,
):
    """Place a new order from the current cart contents (Cash on Delivery).

    If `order_data.direct_items` is provided, those items are used directly
    instead of reading from the cart cookie. This is used by the "Buy Now" flow.
    """
    cart_items: list[dict]

    if order_data.direct_items:
        # Direct buy flow — items come from the request body
        cart_items = []
        for item in order_data.direct_items:
            # Validate product and variant exist
            product = session.get(Product, item.product_id)
            if not product:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail={
                        "error": {
                            "code": "BAD_REQUEST",
                            "message": f"Product with id={item.product_id} not found",
                        }
                    },
                )
            if product.stock_quantity < item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail={
                        "error": {
                            "code": "OUT_OF_STOCK",
                            "message": f"Insufficient stock for {product.name}. Available: {product.stock_quantity}, requested: {item.quantity}",
                        }
                    },
                )
            cart_items.append({
                "product_id": item.product_id,
                "size_variant_id": item.size_variant_id,
                "product_name": item.product_name,
                "size_ml": item.size_ml,
                "unit_price_pkr": item.unit_price_pkr,
                "quantity": item.quantity,
                "subtotal_pkr": item.unit_price_pkr * item.quantity,
            })
    else:
        # Normal flow — read from cart cookie
        encrypted = request.cookies.get(CART_COOKIE_NAME)
        if not encrypted:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "error": {
                        "code": "BAD_REQUEST",
                        "message": "Cannot place order: your cart is empty. Add items to your cart first.",
                    }
                },
            )

        cart_data = cart_service.decrypt_cart(encrypted)
        if not cart_data or not cart_data.get("items"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "error": {
                        "code": "BAD_REQUEST",
                        "message": "Cannot place order: your cart is empty. Add items to your cart first.",
                    }
                },
            )
        cart_items = cart_data["items"]

    try:
        order = order_service.create_order(
            session=session,
            customer_name=order_data.customer_name,
            customer_email=order_data.customer_email,
            customer_phone=order_data.customer_phone,
            delivery_address=order_data.delivery_address,
            cart_items=cart_items,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "ORDER_ERROR",
                    "message": str(e),
                }
            },
        )

    # Clear the cart cookie after successful order
    response.delete_cookie(CART_COOKIE_NAME, path="/")

    return OrderConfirmation(
        order_id=order.order_id_display,
        status=order.status.value,
        total_pkr=order.total_pkr,
        customer_name=order.customer_name,
        customer_email=order.customer_email,
        delivery_address=order.delivery_address,
        line_items=[
            OrderLineItem(
                product_name=li.product_name,
                size_ml=li.size_ml,
                unit_price_pkr=li.unit_price_pkr,
                quantity=li.quantity,
                subtotal_pkr=li.subtotal_pkr,
            )
            for li in order.line_items
        ],
    )


@router.get(
    "/api/orders/lookup/{order_id}",
    response_model=OrderDetail,
    responses={
        404: {"model": ErrorResponse, "description": "Order not found"},
    },
)
def lookup_order(order_id: str, session: SessionDep):
    """Look up an order by its display ID (e.g., ANP-7X3K2F9R)."""
    order = order_service.get_order_by_display_id(session, order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Order with id={order_id} not found. Please check your Order ID and try again.",
                }
            },
        )

    return OrderDetail(
        order_id=order.order_id_display,
        customer_name=order.customer_name,
        status=order.status.value,
        total_pkr=order.total_pkr,
        created_at=order.created_at,
        customer_email=order.customer_email,
        customer_phone=order.customer_phone,
        delivery_address=order.delivery_address,
        notes=order.notes,
        line_items=[
            OrderLineItem(
                product_name=li.product_name,
                size_ml=li.size_ml,
                unit_price_pkr=li.unit_price_pkr,
                quantity=li.quantity,
                subtotal_pkr=li.subtotal_pkr,
            )
            for li in order.line_items
        ],
    )
