from fastapi import APIRouter, BackgroundTasks, Header, HTTPException, Request, Response, status
from decimal import Decimal
import hashlib
import uuid
from app.db import SessionDep
from app.schemas.order import (
    PlaceOrderRequest,
    OrderConfirmation,
    OrderDetail,
    OrderLineItem,
)
from app.schemas.error import ErrorResponse
from app.services import cart_service, notification_service, order_service
from app.auth.order_access import tracking_token, valid_tracking_token

CART_COOKIE_NAME = "alnoor_cart"

router = APIRouter(tags=["Orders"])


def _confirmation(order) -> OrderConfirmation:
    return OrderConfirmation(
        order_id=order.order_id_display,
        tracking_token=tracking_token(order.order_id_display),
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
            ) for li in order.line_items
        ],
    )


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
    background_tasks: BackgroundTasks,
    idempotency_key: str | None = Header(default=None),
):
    """Place a new order from the current cart contents (Cash on Delivery).

    If `order_data.direct_items` is provided, those items are used directly
    instead of reading from the cart cookie. This is used by the "Buy Now" flow.
    """
    cart_items: list[dict]

    request_hash = None
    if idempotency_key is not None:
        try:
            if uuid.UUID(idempotency_key).version != 4:
                raise ValueError
        except ValueError:
            raise HTTPException(status_code=400, detail={"error": {"code": "BAD_REQUEST", "message": "Idempotency-Key must be a UUID v4."}})
        request_hash = hashlib.sha256(order_data.model_dump_json().encode()).hexdigest()
        try:
            existing = order_service.existing_order_for_key(session, idempotency_key, request_hash)
        except order_service.IdempotencyConflict as e:
            raise HTTPException(status_code=409, detail={"error": {"code": "IDEMPOTENCY_CONFLICT", "message": str(e)}})
        if existing is not None:
            return _confirmation(existing)

    if order_data.direct_items is not None:
        # Direct buy — the request body names variants and quantities only.
        # create_order looks up price, name and size from the database.
        cart_items = [
            {"size_variant_id": item.size_variant_id, "quantity": item.quantity}
            for item in order_data.direct_items
        ]
        if not cart_items:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "error": {
                        "code": "BAD_REQUEST",
                        "message": "Select at least one item before placing your order.",
                    }
                },
            )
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
        cart_items = [
            {
                "size_variant_id": cart_service.entry_variant_id(entry),
                "quantity": cart_service.entry_quantity(entry),
            }
            for entry in cart_data["items"]
        ]

    try:
        order = order_service.create_order(
            session=session,
            customer_name=order_data.customer_name,
            customer_email=order_data.customer_email,
            customer_phone=order_data.customer_phone,
            delivery_address=order_data.delivery_address,
            cart_items=cart_items,
            expected_total_pkr=Decimal(str(order_data.expected_total_pkr)).quantize(Decimal("0.01")) if order_data.expected_total_pkr is not None else None,
            idempotency_key=idempotency_key,
            request_hash=request_hash,
        )
    except order_service.IdempotencyConflict as e:
        raise HTTPException(status_code=409, detail={"error": {"code": "IDEMPOTENCY_CONFLICT", "message": str(e)}})
    except order_service.PriceChangedError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail={"error": {"code": "PRICE_CHANGED", "message": str(e)}},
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

    # Best-effort: a mail failure is logged, never surfaced to the customer,
    # and never rolls back a committed order.
    background_tasks.add_task(notification_service.notify_order_placed, order)

    return _confirmation(order)


@router.get(
    "/api/orders/lookup/{order_id}",
    response_model=OrderDetail,
    responses={
        404: {"model": ErrorResponse, "description": "Order not found"},
    },
)
def lookup_order(order_id: str, session: SessionDep, token: str | None = None):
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

    if not valid_tracking_token(order_id, token):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"error": {"code": "FORBIDDEN", "message": "A tracking token is required for order details."}},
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
