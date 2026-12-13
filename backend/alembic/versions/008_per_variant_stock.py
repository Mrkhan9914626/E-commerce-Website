"""Move stock from products to size_variants

Covers audit finding N2. A 50ml and a 100ml bottle are different physical
items, but they shared a single stock pool: selling a 50ml decremented the
100ml's availability too.

SPLITTING EXISTING STOCK
------------------------
The old column recorded one number per product, and the true per-size split is
not recoverable from it. This migration distributes the total evenly across a
product's variants, giving any remainder to the smallest size.

That choice preserves the physically true total. Copying the product total onto
every variant would have been the alternative, but it silently multiplies
claimed inventory by the number of sizes and invites overselling on
cash-on-delivery orders.

Review and correct the per-size numbers in the admin panel after upgrading.

Revision ID: 008
Revises: 007
Create Date: 2026-09-11
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "008"
down_revision: Union[str, None] = "007"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "size_variants",
        sa.Column("stock_quantity", sa.Integer(), nullable=False, server_default="0"),
    )

    conn = op.get_bind()
    rows = conn.execute(
        sa.text("SELECT id, stock_quantity FROM products")
    ).fetchall()

    for product_id, product_stock in rows:
        variant_ids = [
            r[0]
            for r in conn.execute(
                sa.text(
                    "SELECT id FROM size_variants WHERE product_id = :pid "
                    "ORDER BY size_ml ASC"
                ),
                {"pid": product_id},
            ).fetchall()
        ]
        if not variant_ids:
            continue

        total = int(product_stock or 0)
        share, remainder = divmod(total, len(variant_ids))
        for index, variant_id in enumerate(variant_ids):
            # Remainder goes to the smallest size, which typically turns over
            # fastest and is the least damaging place to hold a spare unit.
            allocation = share + (1 if index < remainder else 0)
            conn.execute(
                sa.text(
                    "UPDATE size_variants SET stock_quantity = :qty WHERE id = :vid"
                ),
                {"qty": allocation, "vid": variant_id},
            )

    op.drop_column("products", "stock_quantity")


def downgrade() -> None:
    op.add_column(
        "products",
        sa.Column("stock_quantity", sa.Integer(), nullable=False, server_default="0"),
    )
    # Recombine into the single pool the old schema expected.
    op.execute(
        "UPDATE products SET stock_quantity = COALESCE(("
        " SELECT SUM(stock_quantity) FROM size_variants"
        " WHERE size_variants.product_id = products.id"
        "), 0)"
    )
    op.drop_column("size_variants", "stock_quantity")
