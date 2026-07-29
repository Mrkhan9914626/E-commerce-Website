from datetime import datetime, timedelta, timezone
from sqlmodel import Session, select, func
from app.models.order import Order, OrderStatus
from app.models.contact import ContactMessage


def get_kpis(session: Session) -> dict:
    """Calculate dashboard KPI values."""
    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    prev_month_start = (month_start - timedelta(days=1)).replace(day=1)

    # Total revenue — current month
    current_revenue = session.exec(
        select(func.coalesce(func.sum(Order.total_pkr), 0.0)).where(
            Order.created_at >= month_start,
            Order.status != OrderStatus.CANCELLED,
        )
    ).one()

    # Total revenue — previous month
    prev_revenue = session.exec(
        select(func.coalesce(func.sum(Order.total_pkr), 0.0)).where(
            Order.created_at >= prev_month_start,
            Order.created_at < month_start,
            Order.status != OrderStatus.CANCELLED,
        )
    ).one()

    revenue_change = (
        round(((current_revenue - prev_revenue) / prev_revenue) * 100, 1)
        if prev_revenue > 0
        else 0.0
    )

    # Total orders — current month
    current_orders = session.exec(
        select(func.count(Order.id)).where(Order.created_at >= month_start)
    ).one()

    # Total orders — previous month
    prev_orders = session.exec(
        select(func.count(Order.id)).where(
            Order.created_at >= prev_month_start,
            Order.created_at < month_start,
        )
    ).one()

    orders_change = (
        round(((current_orders - prev_orders) / prev_orders) * 100, 1)
        if prev_orders > 0
        else 0.0
    )

    # Unique customers — current month
    current_customers = session.exec(
        select(func.count(func.distinct(Order.customer_email))).where(
            Order.created_at >= month_start
        )
    ).one()

    # Unique customers — previous month
    prev_customers = session.exec(
        select(func.count(func.distinct(Order.customer_email))).where(
            Order.created_at >= prev_month_start,
            Order.created_at < month_start,
        )
    ).one()

    customers_change = (
        round(((current_customers - prev_customers) / prev_customers) * 100, 1)
        if prev_customers > 0
        else 0.0
    )

    # Average order value (AOV)
    current_aov = round(current_revenue / current_orders, 2) if current_orders > 0 else 0.0
    prev_aov = round(prev_revenue / prev_orders, 2) if prev_orders > 0 else 0.0
    aov_change = (
        round(((current_aov - prev_aov) / prev_aov) * 100, 1)
        if prev_aov > 0
        else 0.0
    )

    return {
        "total_revenue_current": round(current_revenue, 2),
        "revenue_change_pct": revenue_change,
        "total_orders": current_orders,
        "orders_change_pct": orders_change,
        "total_customers": current_customers,
        "customers_change_pct": customers_change,
        "avg_order_value": current_aov,
        "avg_order_value_change_pct": aov_change,
    }


def get_revenue_chart(session: Session) -> dict:
    """Generate weekly and monthly revenue chart data."""
    now = datetime.now(timezone.utc)
    week_start = now - timedelta(days=6)
    week_start = week_start.replace(hour=0, minute=0, second=0, microsecond=0)

    # Weekly: aggregate revenue by day for the last 7 days
    orders_week = session.exec(
        select(Order).where(
            Order.created_at >= week_start,
            Order.status != OrderStatus.CANCELLED,
        )
    ).all()

    daily_revenue: dict[str, float] = {}
    for i in range(7):
        day = week_start + timedelta(days=i)
        label = day.strftime("%a")
        daily_revenue[label] = 0.0

    for order in orders_week:
        label = order.created_at.strftime("%a")
        daily_revenue[label] = daily_revenue.get(label, 0.0) + order.total_pkr

    weekly = [
        {"day": label, "amount": round(amount, 2)}
        for label, amount in daily_revenue.items()
    ]

    # Monthly: aggregate revenue by month for the last 6 months
    six_months_ago = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    for _ in range(5):
        six_months_ago -= timedelta(days=1)
        six_months_ago = six_months_ago.replace(day=1)

    orders_monthly = session.exec(
        select(Order).where(
            Order.created_at >= six_months_ago,
            Order.status != OrderStatus.CANCELLED,
        )
    ).all()

    monthly_revenue: dict[str, float] = {}
    for i in range(6):
        m = six_months_ago.replace(month=six_months_ago.month + i) if i > 0 else six_months_ago
        label = m.strftime("%b")
        monthly_revenue[label] = 0.0

    for order in orders_monthly:
        label = order.created_at.strftime("%b")
        monthly_revenue[label] = monthly_revenue.get(label, 0.0) + order.total_pkr

    monthly = [
        {"month": label, "amount": round(amount, 2)}
        for label, amount in monthly_revenue.items()
    ]

    # Yearly: aggregate revenue by year for the last 5 years
    five_years_ago = now.replace(year=now.year - 5, month=1, day=1, hour=0, minute=0, second=0, microsecond=0)

    orders_yearly = session.exec(
        select(Order).where(
            Order.created_at >= five_years_ago,
            Order.status != OrderStatus.CANCELLED,
        )
    ).all()

    yearly_revenue: dict[str, float] = {}
    for i in range(5):
        y = now.year - 4 + i
        label = str(y)
        yearly_revenue[label] = 0.0

    for order in orders_yearly:
        label = str(order.created_at.year)
        yearly_revenue[label] = yearly_revenue.get(label, 0.0) + order.total_pkr

    yearly = [
        {"year": label, "amount": round(amount, 2)}
        for label, amount in sorted(yearly_revenue.items())
    ]

    return {"weekly": weekly, "monthly": monthly, "yearly": yearly}


def get_recent_orders(session: Session, limit: int = 5) -> list[dict]:
    """Fetch the most recent orders."""
    statement = (
        select(Order)
        .order_by(Order.created_at.desc())
        .limit(limit)
    )
    orders = session.exec(statement).all()

    return [
        {
            "order_id": o.order_id_display,
            "customer_name": o.customer_name,
            "status": o.status.value,
            "total": o.total_pkr,
            "created_at": o.created_at.isoformat(),
        }
        for o in orders
    ]


def get_unread_messages_count(session: Session) -> int:
    """Count unread contact messages."""
    statement = select(func.count(ContactMessage.id)).select_from(ContactMessage)
    # For now, all messages are considered "new" since we don't have a read flag
    # We'll just return total count for the badge
    result = session.exec(statement).one()
    return result


def get_dashboard_data(session: Session) -> dict:
    """Assemble all dashboard data."""
    return {
        "kpis": get_kpis(session),
        "revenue_chart": get_revenue_chart(session),
        "recent_orders": get_recent_orders(session),
        "unread_messages_count": get_unread_messages_count(session),
    }
