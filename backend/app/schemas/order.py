from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class DirectOrderItem(BaseModel):
    product_id: str
    size_variant_id: str
    product_name: str
    size_ml: int
    unit_price_pkr: float
    quantity: int = 1


class PlaceOrderRequest(BaseModel):
    customer_name: str
    customer_email: str
    customer_phone: str
    delivery_address: str
    direct_items: Optional[list[DirectOrderItem]] = None


class OrderLineItem(BaseModel):
    product_name: str
    size_ml: int
    unit_price_pkr: float
    quantity: int
    subtotal_pkr: float


class OrderConfirmation(BaseModel):
    order_id: str
    status: str
    total_pkr: float
    customer_name: str
    customer_email: str
    delivery_address: str
    payment_method: str = "Cash on Delivery"
    line_items: list[OrderLineItem] = []


class OrderSummary(BaseModel):
    order_id: str
    customer_name: str
    status: str
    total_pkr: float
    created_at: datetime


class OrderDetail(OrderSummary):
    customer_email: str
    customer_phone: str
    delivery_address: str
    notes: Optional[str] = None
    line_items: list[OrderLineItem] = []


class UpdateOrderStatusRequest(BaseModel):
    status: str
