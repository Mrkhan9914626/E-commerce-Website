"""Add integrity constraints for quantities, prices and stock

Defence in depth for the September 2026 audit findings. Request schemas already
reject negative quantities and prices; these constraints make it impossible for
any future code path to write such a row regardless of which layer reaches it.

SQLModel skips Pydantic validation on table=True models, so the ge/gt bounds
declared in app/models are not enforced at runtime. The database is the only
place these invariants can actually be guaranteed.

Revision ID: 004
Revises: 002
Create Date: 2026-09-05
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "004"
down_revision: Union[str, None] = "002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


# (table, constraint name, condition)
CONSTRAINTS = [
    ("order_line_items", "ck_order_line_items_quantity_positive", "quantity > 0"),
    ("order_line_items", "ck_order_line_items_unit_price_non_negative", "unit_price_pkr >= 0"),
    ("order_line_items", "ck_order_line_items_subtotal_non_negative", "subtotal_pkr >= 0"),
    ("orders", "ck_orders_total_non_negative", "total_pkr >= 0"),
    ("products", "ck_products_stock_non_negative", "stock_quantity >= 0"),
    ("size_variants", "ck_size_variants_price_non_negative", "price_pkr >= 0"),
    ("size_variants", "ck_size_variants_size_positive", "size_ml > 0"),
    ("reviews", "ck_reviews_rating_range", "rating BETWEEN 1 AND 5"),
]


def _assert_no_violations() -> None:
    """Fail loudly, with detail, rather than silently rewriting financial rows."""
    conn = op.get_bind()
    problems = []
    for table, name, condition in CONSTRAINTS:
        count = conn.execute(
            sa.text(f"SELECT COUNT(*) FROM {table} WHERE NOT ({condition})")  # noqa: S608
        ).scalar()
        if count:
            problems.append(f"  {table}: {count} row(s) violate {condition}")

    if problems:
        raise RuntimeError(
            "Existing rows violate the new integrity constraints:\n"
            + "\n".join(problems)
            + "\n\nThese are likely artefacts of the pre-fix price/quantity "
            "tampering bugs. Review and correct them manually (they may be real "
            "orders), then re-run this migration."
        )


def upgrade() -> None:
    _assert_no_violations()
    for table, name, condition in CONSTRAINTS:
        op.create_check_constraint(name, table, condition)


def downgrade() -> None:
    for table, name, _ in reversed(CONSTRAINTS):
        op.drop_constraint(name, table, type_="check")
