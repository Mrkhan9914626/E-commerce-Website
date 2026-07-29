from fastapi import APIRouter, HTTPException, status
from sqlmodel import select
from app.db import SessionDep
from app.auth.dependencies import AdminDep
from app.schemas.order import OrderSummary, OrderDetail, OrderLineItem, UpdateOrderStatusRequest
from app.schemas.error import ErrorResponse
from app.services import order_service
from app.models.order import Order, OrderStatus

router = APIRouter(tags=["Admin Orders"])


def _get_order_by_id(session: SessionDep, order_id: str) -> Order | None:
    """Look up an order by UUID primary key or display ID."""
    # Try UUID first
    order = session.get(Order, order_id)
    if order:
        return order
    # Fall back to display ID
    statement = select(Order).where(Order.order_id_display == order_id)
    return session.exec(statement).first()


@router.get("/api/admin/orders", response_model=list[OrderSummary])
def admin_list_orders(
    session: SessionDep,
    admin: AdminDep,
):
    """List all orders ordered by creation date (newest first)."""
    statement = select(Order).order_by(Order.created_at.desc())
    orders = session.exec(statement).all()

    return [
        OrderSummary(
            order_id=o.order_id_display,
            customer_name=o.customer_name,
            status=o.status.value,
            total_pkr=o.total_pkr,
            created_at=o.created_at,
        )
        for o in orders
    ]


@router.get(
    "/api/admin/orders/{order_id}",
    response_model=OrderDetail,
    responses={
        404: {"model": ErrorResponse, "description": "Order not found"},
    },
)
def admin_get_order(
    order_id: str,
    session: SessionDep,
    admin: AdminDep,
):
    """Get full order details with line items."""
    order = _get_order_by_id(session, order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Order with id={order_id} not found",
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


@router.patch(
    "/api/admin/orders/{order_id}",
    response_model=OrderDetail,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid status transition"},
        404: {"model": ErrorResponse, "description": "Order not found"},
    },
)
def admin_update_order_status(
    order_id: str,
    update: UpdateOrderStatusRequest,
    session: SessionDep,
    admin: AdminDep,
):
    """Update order status. Valid transitions: Placed→Confirmed→Shipped→Delivered, any→Cancelled."""
    order = _get_order_by_id(session, order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Order with id={order_id} not found",
                }
            },
        )

    # Validate status transition
    if not order_service.validate_status_transition(order.status, update.status):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "BAD_REQUEST",
                    "message": f"Cannot transition order {order.order_id_display} from '{order.status.value}' to '{update.status}'. "
                               f"Allowed transitions from '{order.status.value}': "
                               f"{[s.value for s in order_service.VALID_TRANSITIONS.get(order.status, [])]}",
                }
            },
        )

    order.status = OrderStatus(update.status)
    session.commit()
    session.refresh(order)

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


@router.delete(
    "/api/admin/orders/{order_id}",
    status_code=status.HTTP_200_OK,
    responses={
        404: {"model": ErrorResponse, "description": "Order not found"},
    },
)
def admin_delete_order(
    order_id: str,
    session: SessionDep,
    admin: AdminDep,
):
    """Delete an order and its line items permanently."""
    order = _get_order_by_id(session, order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Order with id={order_id} not found",
                }
            },
        )

    session.delete(order)
    session.commit()
    return {"message": f"Order {order.order_id_display} deleted successfully"}
