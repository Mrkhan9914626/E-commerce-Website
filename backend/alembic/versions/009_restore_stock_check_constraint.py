"""Restore the non-negative stock guard, lost when stock moved to variants

Migration 004 added ck_products_stock_non_negative. Migration 008 then dropped
products.stock_quantity, and Postgres dropped the constraint along with the
column — leaving the new size_variants.stock_quantity with no database-level
guard at all.

The application already rejects negative quantities at the request schema and
again in create_order, so nothing can currently write a negative value. This
restores the backstop, which matters because SQLModel skips validation on
table=True models: the database is the only layer that can guarantee this
invariant regardless of which code path reaches it.

Revision ID: 009
Revises: 008
Create Date: 2026-09-11
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "009"
down_revision: Union[str, None] = "008"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

CONSTRAINT_NAME = "ck_size_variants_stock_non_negative"
CONDITION = "stock_quantity >= 0"


def upgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "sqlite":
        return

    offending = bind.execute(
        sa.text(f"SELECT COUNT(*) FROM size_variants WHERE NOT ({CONDITION})")
    ).scalar()
    if offending:
        raise RuntimeError(
            f"{offending} size_variants row(s) have a negative stock_quantity. "
            "Correct them before applying this constraint."
        )

    op.create_check_constraint(CONSTRAINT_NAME, "size_variants", CONDITION)


def downgrade() -> None:
    if op.get_bind().dialect.name == "sqlite":
        return
    op.drop_constraint(CONSTRAINT_NAME, "size_variants", type_="check")
