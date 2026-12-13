import enum
import uuid
from datetime import datetime, timezone
from decimal import Decimal
from sqlalchemy import DateTime
from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.product import Product, SizeVariant


class OrderStatus(str, enum.Enum):
    PLACED = "Placed"
    CONFIRMED = "Confirmed"
    SHIPPED = "Shipped"
    DELIVERED = "Delivered"
    CANCELLED = "Cancelled"


# Valid status transitions
VALID_TRANSITIONS = {
    OrderStatus.PLACED: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
    OrderStatus.CONFIRMED: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
    OrderStatus.SHIPPED: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
    OrderStatus.DELIVERED: [],
    OrderStatus.CANCELLED: [],
}


class Order(SQLModel, table=True):
    __tablename__ = "orders"

    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    order_id_display: str = Field(unique=True, index=True, max_length=20)
    idempotency_key: Optional[str] = Field(default=None, unique=True, index=True, max_length=36)
    request_hash: Optional[str] = Field(default=None, max_length=64)
    customer_name: str = Field(max_length=100)
    customer_email: str = Field()
    customer_phone: str = Field()
    delivery_address: str = Field()
    status: OrderStatus = Field(default=OrderStatus.PLACED)
    total_pkr: Decimal = Field(max_digits=12, decimal_places=2)
    notes: Optional[str] = Field(default=None)
    # Orders are financial records: hidden from the default list rather
    # than deleted, so revenue history stays intact.
    is_archived: bool = Field(default=False, index=True)
    stock_restored: bool = Field(default=False)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        sa_type=DateTime(timezone=True),
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        sa_type=DateTime(timezone=True),
        sa_column_kwargs={"onupdate": lambda: datetime.now(timezone.utc)},
    )

    # Relationships
    line_items: list["OrderLineItem"] = Relationship(
        back_populates="order",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )


class OrderLineItem(SQLModel, table=True):
    __tablename__ = "order_line_items"

    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    order_id: str = Field(foreign_key="orders.id", index=True)
    product_id: str = Field(foreign_key="products.id")
    size_variant_id: str = Field(foreign_key="size_variants.id")
    product_name: str = Field()
    size_ml: int = Field()
    unit_price_pkr: Decimal = Field(max_digits=12, decimal_places=2)
    quantity: int = Field(gt=0)
    subtotal_pkr: Decimal = Field(max_digits=12, decimal_places=2)

    # Relationships
    order: Order = Relationship(back_populates="line_items")
    product_ref: "Product" = Relationship(back_populates="order_line_items")
    size_variant_ref: "SizeVariant" = Relationship(back_populates="order_line_items")
