import uuid
from datetime import datetime, timezone
from decimal import Decimal
from sqlalchemy import DateTime
from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.order import OrderLineItem


class SizeVariant(SQLModel, table=True):
    __tablename__ = "size_variants"

    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    product_id: str = Field(foreign_key="products.id", index=True)
    size_ml: int = Field(gt=0)
    # Stock is per size, not per product: a 50ml and a 100ml bottle are
    # different physical items and sell at different rates.
    stock_quantity: int = Field(default=0, ge=0)
    # Money is NUMERIC(12,2), never float: binary floats cannot represent
    # every decimal amount, and the error accumulates through sums.
    price_pkr: Decimal = Field(max_digits=12, decimal_places=2)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        sa_type=DateTime(timezone=True),
    )

    # Relationships
    product: Optional["Product"] = Relationship(back_populates="variants")
    order_line_items: list["OrderLineItem"] = Relationship(back_populates="size_variant_ref")


class Product(SQLModel, table=True):
    __tablename__ = "products"

    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    name: str = Field(max_length=200)
    description: Optional[str] = Field(default=None)
    image_url: Optional[str] = Field(default=None)
    is_top_seller: bool = Field(default=False)
    # Products with order history cannot be deleted without breaking the
    # foreign key from order_line_items, so they are archived instead.
    is_archived: bool = Field(default=False, index=True)
    cloudinary_public_id: Optional[str] = Field(default=None, unique=True)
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
    variants: list[SizeVariant] = Relationship(
        back_populates="product",
        sa_relationship_kwargs={
            "cascade": "all, delete-orphan",
            "order_by": "SizeVariant.size_ml",
        },
    )
    order_line_items: list["OrderLineItem"] = Relationship(back_populates="product_ref")
