"""add_is_top_seller_to_products

Revision ID: a2dae70145d7
Revises: dd85f73da5a2
Create Date: 2026-07-24 22:20:57.847990
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
import sqlmodel


revision: str = 'a2dae70145d7'
down_revision: Union[str, None] = 'dd85f73da5a2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('products', sa.Column('is_top_seller', sa.Boolean(), nullable=False, server_default=sa.text('false')))
    op.alter_column('products', 'is_top_seller', server_default=None)


def downgrade() -> None:
    op.drop_column('products', 'is_top_seller')
