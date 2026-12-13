"""Create contact_messages table

Fix: 001_initial_schema never created contact_messages (it was only
created by the app's create_all() at startup). This migration creates
the table before 002 (add phone) runs, so fresh databases migrate cleanly.

NOTE: revision ids here are not chronological. This one runs AFTER 003,
which creates the table. See alembic/README.md for the full order.

Revision ID: 003
Revises: a2dae70145d7
Create Date: 2026-08-01

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
import sqlmodel


revision: str = "003"
down_revision: Union[str, None] = "a2dae70145d7"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "contact_messages",
        sa.Column("id", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("name", sqlmodel.sql.sqltypes.AutoString(length=100), nullable=False),
        # NOTE: no "phone" column here — 002 adds it. This migration recreates
        # the table as it existed before 002 (matching the model at that time).
        sa.Column("email", sqlmodel.sql.sqltypes.AutoString(), nullable=True),
        sa.Column("subject", sqlmodel.sql.sqltypes.AutoString(length=200), nullable=True),
        sa.Column("message", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )


def downgrade() -> None:
    op.drop_table("contact_messages")
