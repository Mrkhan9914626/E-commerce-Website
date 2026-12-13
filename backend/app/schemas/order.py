from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class DirectOrderItem(BaseModel):
    """A single line in the 'Buy Now' flow.

    Deliberately carries no price, product name or size: those are looked up
    from the database at order time so the client cannot set what it is charged.
    """

    size_variant_id: str
    quantity: int = Field(default=1, gt=0, le=50)


class PlaceOrderRequest(BaseModel):
    customer_name: str = Field(min_length=2, max_length=100)
    customer_email: EmailStr
    customer_phone: str = Field(min_length=7, max_length=20)
    delivery_address: str = Field(min_length=10, max_length=500)
    direct_items: Optional[list[DirectOrderItem]] = Field(default=None, max_length=25)
    expected_total_pkr: Optional[float] = Field(default=None, ge=0)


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


class OrderTracking(BaseModel):
    """Minimal public order data returned when a customer tracks by ID."""

    order_id: str
    status: str
    total_pkr: float
    created_at: datetime
    line_items: list[OrderLineItem] = []


class UpdateOrderStatusRequest(BaseModel):
    status: str
