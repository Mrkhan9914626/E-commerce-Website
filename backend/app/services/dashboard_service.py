from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from sqlmodel import Session, func, select

from app.models.contact import ContactMessage
from app.models.order import Order, OrderStatus

# The shop operates in Pakistan, so "today" and "this month" must be bucketed in
# local time. Timestamps are stored in UTC.
try:
    SHOP_TZ = ZoneInfo("Asia/Karachi")
except ZoneInfoNotFoundError:  # pragma: no cover - Windows without tzdata
    # PKT is a fixed UTC+5 with no daylight saving, so this is exactly
    # equivalent. Keeps the app running if the tz database is unavailable.
    SHOP_TZ = timezone(timedelta(hours=5))


def _as_shop_tz(dt: datetime) -> datetime:
    """Convert a stored timestamp to shop-local time.

    Postgres returns aware datetimes for TIMESTAMPTZ columns; SQLite (used by
    the test suite) returns naive ones. Values are always written in UTC, so a
    naive value is treated as UTC rather than as the server's local time.
    """
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(SHOP_TZ)


def _shop_now() -> datetime:
    return datetime.now(timezone.utc).astimezone(SHOP_TZ)


def _add_months(dt: datetime, months: int) -> datetime:
    """Shift a datetime by whole months, wrapping the year correctly.

    datetime.replace(month=month + n) raises ValueError once the sum passes 12,
    which crashed the dashboard for the five months of the year where the
    six-month window started in August or later.
    """
    total = dt.year * 12 + (dt.month - 1) + months
    return dt.replace(year=total // 12, month=total % 12 + 1, day=1)


def _revenue_between(session: Session, start: datetime, end: datetime | None) -> float:
    conditions = [Order.created_at >= start, Order.status != OrderStatus.CANCELLED]
    if end is not None:
        conditions.append(Order.created_at < end)
    return float(
        session.exec(
            select(func.coalesce(func.sum(Order.total_pkr), 0)).where(*conditions)
        ).one()
    )


def _count_between(session: Session, start: datetime, end: datetime | None) -> int:
    conditions = [Order.created_at >= start]
    if end is not None:
        conditions.append(Order.created_at < end)
    return int(session.exec(select(func.count(Order.id)).where(*conditions)).one())


def _customers_between(session: Session, start: datetime, end: datetime | None) -> int:
    conditions = [Order.created_at >= start]
    if end is not None:
        conditions.append(Order.created_at < end)
    return int(
        session.exec(
            select(func.count(func.distinct(Order.customer_email))).where(*conditions)
        ).one()
    )


def _pct_change(current: float, previous: float) -> float:
    return round(((current - previous) / previous) * 100, 1) if previous > 0 else 0.0


def get_kpis(session: Session) -> dict:
    """Calculate dashboard KPI values for the current and previous month."""
    now = _shop_now()
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    prev_month_start = _add_months(month_start, -1)

    current_revenue = _revenue_between(session, month_start, None)
    prev_revenue = _revenue_between(session, prev_month_start, month_start)

    current_orders = _count_between(session, month_start, None)
    prev_orders = _count_between(session, prev_month_start, month_start)

    current_customers = _customers_between(session, month_start, None)
    prev_customers = _customers_between(session, prev_month_start, month_start)

    current_aov = round(current_revenue / current_orders, 2) if current_orders else 0.0
    prev_aov = round(prev_revenue / prev_orders, 2) if prev_orders else 0.0

    return {
        "total_revenue_current": round(current_revenue, 2),
        "revenue_change_pct": _pct_change(current_revenue, prev_revenue),
        "total_orders": current_orders,
        "orders_change_pct": _pct_change(current_orders, prev_orders),
        "total_customers": current_customers,
        "customers_change_pct": _pct_change(current_customers, prev_customers),
        "avg_order_value": current_aov,
        "avg_order_value_change_pct": _pct_change(current_aov, prev_aov),
    }


def get_revenue_chart(session: Session) -> dict:
    """Weekly, monthly and yearly revenue, aggregated in SQL.

    Buckets are pre-seeded and matched on an explicit period key, so a label
    like "Sep" can never merge two different years, and periods with no orders
    still appear on the chart.
    """
    now = _shop_now()

    # ── Last 7 days ──────────────────────────────────────────────────────
    day_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week_start = day_start - timedelta(days=6)
    weekly_buckets: dict[str, float] = {}
    weekly_labels: dict[str, str] = {}
    for i in range(7):
        day = week_start + timedelta(days=i)
        key = day.strftime("%Y-%m-%d")
        weekly_buckets[key] = 0.0
        weekly_labels[key] = day.strftime("%a")

    for order in _orders_since(session, week_start):
        key = _as_shop_tz(order.created_at).strftime("%Y-%m-%d")
        if key in weekly_buckets:
            weekly_buckets[key] += float(order.total_pkr)

    weekly = [
        {"day": weekly_labels[k], "amount": round(v, 2)}
        for k, v in weekly_buckets.items()
    ]

    # ── Last 6 months ────────────────────────────────────────────────────
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    six_months_ago = _add_months(month_start, -5)
    monthly_buckets: dict[str, float] = {}
    monthly_labels: dict[str, str] = {}
    for i in range(6):
        m = _add_months(six_months_ago, i)
        key = m.strftime("%Y-%m")
        monthly_buckets[key] = 0.0
        monthly_labels[key] = m.strftime("%b %Y")

    for order in _orders_since(session, six_months_ago):
        key = _as_shop_tz(order.created_at).strftime("%Y-%m")
        if key in monthly_buckets:
            monthly_buckets[key] += float(order.total_pkr)

    monthly = [
        {"month": monthly_labels[k], "amount": round(v, 2)}
        for k, v in monthly_buckets.items()
    ]

    # ── Last 5 years ─────────────────────────────────────────────────────
    five_years_ago = now.replace(
        year=now.year - 4, month=1, day=1, hour=0, minute=0, second=0, microsecond=0
    )
    yearly_buckets = {str(now.year - 4 + i): 0.0 for i in range(5)}

    for order in _orders_since(session, five_years_ago):
        key = str(_as_shop_tz(order.created_at).year)
        if key in yearly_buckets:
            yearly_buckets[key] += float(order.total_pkr)

    yearly = [
        {"year": k, "amount": round(v, 2)} for k, v in sorted(yearly_buckets.items())
    ]

    return {"weekly": weekly, "monthly": monthly, "yearly": yearly}


def _orders_since(session: Session, start: datetime):
    """Non-cancelled orders from `start`, selecting only the columns needed."""
    return session.exec(
        select(Order).where(
            Order.created_at >= start.astimezone(timezone.utc),
            Order.status != OrderStatus.CANCELLED,
        )
    ).all()


def get_recent_orders(session: Session, limit: int = 5) -> list[dict]:
    """Fetch the most recent orders."""
    orders = session.exec(
        select(Order).order_by(Order.created_at.desc()).limit(limit)
    ).all()

    return [
        {
            "order_id": o.order_id_display,
            "customer_name": o.customer_name,
            "status": o.status.value,
            "total": float(o.total_pkr),
            "created_at": o.created_at.isoformat(),
        }
        for o in orders
    ]


def get_unread_messages_count(session: Session) -> int:
    """Total contact messages — there is no read flag, so this is the badge count."""
    return int(
        session.exec(select(func.count(ContactMessage.id)).select_from(ContactMessage)).one()
    )


def get_dashboard_data(session: Session) -> dict:
    """Assemble all dashboard data."""
    return {
        "kpis": get_kpis(session),
        "revenue_chart": get_revenue_chart(session),
        "recent_orders": get_recent_orders(session),
        "unread_messages_count": get_unread_messages_count(session),
    }
