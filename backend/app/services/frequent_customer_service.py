from sqlalchemy import case
from sqlmodel import Session, func, select

from app.models.order import Order, OrderStatus


def get_frequent_customers(session: Session, min_orders: int) -> list[dict]:
    """Customers with at least `min_orders` orders, most frequent first.

    Aggregated in SQL rather than by loading every order into Python. Customers
    are identified by email; name and phone come from their most recent order.
    Cancelled orders count toward order volume but not toward spend.
    """
    spend = func.sum(
        case((Order.status != OrderStatus.CANCELLED, Order.total_pkr), else_=0)
    )

    rows = session.exec(
        select(
            Order.customer_email,
            func.count(Order.id).label("total_orders"),
            spend.label("total_spent"),
            func.max(Order.created_at).label("last_order_date"),
        )
        .group_by(Order.customer_email)
        .having(func.count(Order.id) >= min_orders)
        .order_by(func.count(Order.id).desc(), spend.desc())
    ).all()

    if not rows:
        return []

    # One extra query resolves the latest name/phone for every customer at once.
    emails = [row[0] for row in rows]
    latest_orders = session.exec(
        select(Order)
        .where(Order.customer_email.in_(emails))
        .order_by(Order.created_at.desc())
    ).all()

    latest_by_email: dict[str, Order] = {}
    for order in latest_orders:
        latest_by_email.setdefault(order.customer_email, order)

    result = []
    for email, total_orders, total_spent, last_order_date in rows:
        latest = latest_by_email.get(email)
        spent = float(total_spent or 0.0)
        result.append({
            "customer_name": latest.customer_name if latest else "",
            "customer_email": email,
            "customer_phone": latest.customer_phone if latest else "",
            "total_orders": int(total_orders),
            "total_spent_pkr": round(spent, 2),
            "avg_order_value_pkr": round(spent / total_orders, 2) if total_orders else 0.0,
            "last_order_date": last_order_date,
        })
    return result
