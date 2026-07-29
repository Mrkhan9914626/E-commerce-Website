from pydantic import BaseModel
from datetime import datetime


class KPIData(BaseModel):
    total_revenue_current: float
    revenue_change_pct: float
    total_orders: int
    orders_change_pct: float
    total_customers: int
    customers_change_pct: float
    avg_order_value: float
    avg_order_value_change_pct: float


class WeeklyRevenuePoint(BaseModel):
    day: str
    amount: float


class MonthlyRevenuePoint(BaseModel):
    month: str
    amount: float


class YearlyRevenuePoint(BaseModel):
    year: str
    amount: float


class RevenueChart(BaseModel):
    weekly: list[WeeklyRevenuePoint]
    monthly: list[MonthlyRevenuePoint]
    yearly: list[YearlyRevenuePoint]


class RecentOrder(BaseModel):
    order_id: str
    customer_name: str
    status: str
    total: float
    created_at: str


class DashboardResponse(BaseModel):
    kpis: KPIData
    revenue_chart: RevenueChart
    recent_orders: list[RecentOrder]
    unread_messages_count: int
