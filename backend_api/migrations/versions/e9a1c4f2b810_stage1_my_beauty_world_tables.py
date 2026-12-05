"""stage1_my_beauty_world_tables

Revision ID: e9a1c4f2b810
Revises: d714289e9052
Create Date: 2026-12-05 21:52:00.000000
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

from app.db.base import JSONType


revision: str = "e9a1c4f2b810"
down_revision: Union[str, None] = "d714289e9052"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "user_avatars",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("user_id", sa.String(length=36), nullable=False),
        sa.Column("appearance_json", JSONType, nullable=False),
        sa.Column("fashion_json", JSONType, nullable=False),
        sa.Column("expression", sa.String(length=40), nullable=False),
        sa.Column("pose", sa.String(length=40), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id"),
    )
    op.create_index("ix_user_avatars_user_id", "user_avatars", ["user_id"], unique=True)

    op.create_table(
        "beauty_rooms",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("user_id", sa.String(length=36), nullable=False),
        sa.Column("theme_id", sa.String(length=60), nullable=False),
        sa.Column("color_variant", sa.String(length=40), nullable=False),
        sa.Column("layout_json", JSONType, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id"),
    )
    op.create_index("ix_beauty_rooms_user_id", "beauty_rooms", ["user_id"], unique=True)

    op.create_table(
        "user_experiences",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("user_id", sa.String(length=36), nullable=False),
        sa.Column("total_xp", sa.Integer(), nullable=False),
        sa.Column("level", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=80), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id"),
    )
    op.create_index("ix_user_experiences_user_id", "user_experiences", ["user_id"], unique=True)

    op.create_table(
        "reward_transactions",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("user_id", sa.String(length=36), nullable=False),
        sa.Column("action_type", sa.String(length=60), nullable=False),
        sa.Column("idempotency_key", sa.String(length=128), nullable=False),
        sa.Column("xp_awarded", sa.Integer(), nullable=False),
        sa.Column("metadata_json", JSONType, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id", "idempotency_key", name="uq_reward_tx_user_idempotency"),
    )
    op.create_index("ix_reward_transactions_user_id", "reward_transactions", ["user_id"])
    op.create_index("ix_reward_transactions_action_type", "reward_transactions", ["action_type"])
    op.create_index(
        "ix_reward_tx_user_action_created",
        "reward_transactions",
        ["user_id", "action_type", "created_at"],
    )

    op.create_table(
        "user_achievements",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("user_id", sa.String(length=36), nullable=False),
        sa.Column("achievement_key", sa.String(length=80), nullable=False),
        sa.Column("unlocked_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id", "achievement_key", name="uq_user_achievement_key"),
    )
    op.create_index("ix_user_achievements_user_id", "user_achievements", ["user_id"])

    op.create_table(
        "user_collection_items",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("user_id", sa.String(length=36), nullable=False),
        sa.Column("item_key", sa.String(length=80), nullable=False),
        sa.Column("category", sa.String(length=40), nullable=False),
        sa.Column("equipped", sa.Boolean(), nullable=False),
        sa.Column("unlocked_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id", "item_key", name="uq_user_collection_item_key"),
    )
    op.create_index("ix_user_collection_items_user_id", "user_collection_items", ["user_id"])
    op.create_index("ix_user_collection_user_cat", "user_collection_items", ["user_id", "category"])


def downgrade() -> None:
    op.drop_index("ix_user_collection_user_cat", table_name="user_collection_items")
    op.drop_index("ix_user_collection_items_user_id", table_name="user_collection_items")
    op.drop_table("user_collection_items")

    op.drop_index("ix_user_achievements_user_id", table_name="user_achievements")
    op.drop_table("user_achievements")

    op.drop_index("ix_reward_tx_user_action_created", table_name="reward_transactions")
    op.drop_index("ix_reward_transactions_action_type", table_name="reward_transactions")
    op.drop_index("ix_reward_transactions_user_id", table_name="reward_transactions")
    op.drop_table("reward_transactions")

    op.drop_index("ix_user_experiences_user_id", table_name="user_experiences")
    op.drop_table("user_experiences")

    op.drop_index("ix_beauty_rooms_user_id", table_name="beauty_rooms")
    op.drop_table("beauty_rooms")

    op.drop_index("ix_user_avatars_user_id", table_name="user_avatars")
    op.drop_table("user_avatars")
