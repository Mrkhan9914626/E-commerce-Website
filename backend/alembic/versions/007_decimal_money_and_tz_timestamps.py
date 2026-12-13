"""Convert money columns to NUMERIC(12,2) and timestamps to TIMESTAMPTZ

Covers audit findings I16 and I17.

Money was stored as double precision, which cannot represent every decimal
amount exactly; the error accumulates through SUM() in revenue reporting.

Timestamps were TIMESTAMP WITHOUT TIME ZONE while the application wrote
timezone-aware UTC values, so the offset was discarded on write. Existing rows
are UTC, so the conversion states that explicitly.

Revision ID: 007
Revises: 006
Create Date: 2026-09-05
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "007"
down_revision: Union[str, None] = "006"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

MONEY_COLUMNS = [
    ("size_variants", "price_pkr"),
    ("orders", "total_pkr"),
    ("order_line_items", "unit_price_pkr"),
    ("order_line_items", "subtotal_pkr"),
]

TIMESTAMP_COLUMNS = [
    ("products", "created_at"),
    ("products", "updated_at"),
    ("size_variants", "created_at"),
    ("orders", "created_at"),
    ("orders", "updated_at"),
    ("admins", "created_at"),
    ("admins", "updated_at"),
    ("contact_messages", "created_at"),
    ("reviews", "created_at"),
]


def upgrade() -> None:
    # SQLite cannot ALTER column types; it is only used by the test suite,
    # which builds its schema from the models directly.
    if op.get_bind().dialect.name == "sqlite":
        return

    for table, column in MONEY_COLUMNS:
        op.alter_column(
            table,
            column,
            type_=sa.Numeric(12, 2),
            postgresql_using=f"{column}::numeric(12,2)",
            existing_nullable=False,
        )

    for table, column in TIMESTAMP_COLUMNS:
        op.alter_column(
            table,
            column,
            type_=sa.DateTime(timezone=True),
            postgresql_using=f"{column} AT TIME ZONE 'UTC'",
            existing_nullable=False,
        )


def downgrade() -> None:
    if op.get_bind().dialect.name == "sqlite":
        return

    for table, column in TIMESTAMP_COLUMNS:
        op.alter_column(
            table, column, type_=sa.DateTime(), existing_nullable=False
        )
    for table, column in MONEY_COLUMNS:
        op.alter_column(
            table,
            column,
            type_=sa.Float(),
            postgresql_using=f"{column}::double precision",
            existing_nullable=False,
        )
