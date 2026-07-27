from sqlmodel import Session, select
from app.models.order import Order, OrderStatus


def get_frequent_customers(session: Session, min_orders: int) -> list[dict]:
    """Return customers with at least `min_orders` orders, sorted by order count desc.

    Each customer is identified by their email. Name and phone are taken from their
    most recent order (orders are fetched newest-first, so the first encounter wins).
    """
    # Fetch all orders sorted by most recent first
    statement = select(Order).order_by(Order.created_at.desc())
    orders = session.exec(statement).all()

    # Aggregate by customer email in Python
    groups: dict[str, dict] = {}

    for order in orders:
        email = order.customer_email
        if email not in groups:
            groups[email] = {
                "customer_name": order.customer_name,
                "customer_email": email,
                "customer_phone": order.customer_phone,
                "total_orders": 0,
                "total_spent_pkr": 0.0,
                "last_order_date": order.created_at,
            }
        groups[email]["total_orders"] += 1
        if order.status != OrderStatus.CANCELLED:
            groups[email]["total_spent_pkr"] += order.total_pkr

    # Filter by threshold and compute derived fields
    result = []
    for g in groups.values():
        if g["total_orders"] >= min_orders:
            g["avg_order_value_pkr"] = round(
                g["total_spent_pkr"] / g["total_orders"], 2
            )
            result.append(g)

    # Sort by total orders desc, then total spent desc
    result.sort(key=lambda x: (-x["total_orders"], -x["total_spent_pkr"]))
    return result
