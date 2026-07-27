from datetime import datetime
from pydantic import BaseModel


class FrequentCustomer(BaseModel):
    customer_name: str
    customer_email: str
    customer_phone: str
    total_orders: int
    total_spent_pkr: float
    avg_order_value_pkr: float
    last_order_date: datetime
