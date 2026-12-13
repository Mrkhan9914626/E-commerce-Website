"""Add token_version to admins for real session revocation

Covers audit finding I13. Clearing a cookie left the JWT valid for its full
lifetime; tokens now carry the version and are rejected once it moves.

Revision ID: 006
Revises: 005
Create Date: 2026-09-05
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "006"
down_revision: Union[str, None] = "005"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "admins",
        sa.Column("token_version", sa.Integer(), nullable=False, server_default="0"),
    )


def downgrade() -> None:
    op.drop_column("admins", "token_version")
