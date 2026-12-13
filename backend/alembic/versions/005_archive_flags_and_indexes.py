"""Archive flags, stock-restore tracking, and the missing hot-path indexes

Covers audit findings I2, I7 and I15.

Revision ID: 005
Revises: 004
Create Date: 2026-09-05
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "005"
down_revision: Union[str, None] = "004"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


# Every column the app sorts, filters or groups by on a hot path.
INDEXES = [
    ("ix_orders_created_at", "orders", ["created_at"]),
    ("ix_orders_customer_email", "orders", ["customer_email"]),
    ("ix_orders_status_created_at", "orders", ["status", "created_at"]),
    ("ix_orders_is_archived", "orders", ["is_archived"]),
    ("ix_order_line_items_product_id", "order_line_items", ["product_id"]),
    ("ix_reviews_is_approved_created_at", "reviews", ["is_approved", "created_at"]),
    ("ix_products_is_archived", "products", ["is_archived"]),
    ("ix_contact_messages_created_at", "contact_messages", ["created_at"]),
]


def upgrade() -> None:
    op.add_column(
        "orders",
        sa.Column("is_archived", sa.Boolean(), nullable=False, server_default="false"),
    )
    op.add_column(
        "orders",
        sa.Column("stock_restored", sa.Boolean(), nullable=False, server_default="false"),
    )
    op.add_column(
        "products",
        sa.Column("is_archived", sa.Boolean(), nullable=False, server_default="false"),
    )

    # Orders already cancelled before this release never returned their stock.
    # Mark them restored so the new logic does not double-credit inventory for
    # units that were, in reality, never returned to the shelf.
    op.execute("UPDATE orders SET stock_restored = true WHERE status = 'Cancelled'")

    for name, table, columns in INDEXES:
        op.create_index(name, table, columns)


def downgrade() -> None:
    for name, table, _ in reversed(INDEXES):
        op.drop_index(name, table_name=table)
    op.drop_column("products", "is_archived")
    op.drop_column("orders", "stock_restored")
    op.drop_column("orders", "is_archived")
