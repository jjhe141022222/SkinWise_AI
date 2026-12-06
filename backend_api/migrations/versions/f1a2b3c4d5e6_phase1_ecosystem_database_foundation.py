"""phase1_ecosystem_database_foundation

Revision ID: f1a2b3c4d5e6
Revises: e9a1c4f2b810
Create Date: 2026-12-06 15:06:00.000000
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

from app.db.base import JSONType


revision: str = "f1a2b3c4d5e6"
down_revision: Union[str, None] = "e9a1c4f2b810"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "data_sources",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("code", sa.String(length=80), nullable=False),
        sa.Column("name", sa.String(length=180), nullable=False),
        sa.Column("authority_or_org", sa.String(length=180), nullable=False),
        sa.Column("license_type", sa.String(length=120), nullable=False),
        sa.Column("attribution_text", sa.Text(), nullable=True),
        sa.Column("attribution_required", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.Column("base_url", sa.String(length=500), nullable=True),
        sa.Column("dataset_version", sa.String(length=80), nullable=True),
        sa.Column("sync_cadence", sa.String(length=40), server_default="manual", nullable=False),
        sa.Column("last_synced_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("is_active", sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.Column("metadata_json", JSONType, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("code"),
    )
    op.create_index("ix_data_sources_code", "data_sources", ["code"], unique=True)

    op.create_table(
        "brands",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("slug", sa.String(length=140), nullable=False),
        sa.Column("canonical_name", sa.String(length=140), nullable=False),
        sa.Column("normalized_name", sa.String(length=140), nullable=False),
        sa.Column("country_code", sa.String(length=10), nullable=True),
        sa.Column("official_website", sa.String(length=500), nullable=True),
        sa.Column("aliases_json", JSONType, nullable=False),
        sa.Column("data_source_id", sa.String(length=36), nullable=True),
        sa.Column("is_verified", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["data_source_id"], ["data_sources.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slug"),
        sa.UniqueConstraint("normalized_name"),
    )
    op.create_index("ix_brands_slug", "brands", ["slug"], unique=True)
    op.create_index("ix_brands_canonical_name", "brands", ["canonical_name"], unique=False)
    op.create_index("ix_brands_normalized_name", "brands", ["normalized_name"], unique=True)
    op.create_index("ix_brands_data_source_id", "brands", ["data_source_id"], unique=False)

    op.create_table(
        "ingredient_synonyms",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("ingredient_id", sa.String(length=100), nullable=False),
        sa.Column("synonym_text", sa.String(length=255), nullable=False),
        sa.Column("normalized_text", sa.String(length=255), nullable=False),
        sa.Column("synonym_type", sa.String(length=40), server_default="common", nullable=False),
        sa.Column("language_code", sa.String(length=16), server_default="en", nullable=False),
        sa.Column("data_source_id", sa.String(length=36), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            "synonym_type IN ('inci', 'common', 'botanical', 'trade_name', 'ocr_variant', 'chemical')"
        ),
        sa.ForeignKeyConstraint(["ingredient_id"], ["ingredients.ingredient_id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["data_source_id"], ["data_sources.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("ingredient_id", "normalized_text", "language_code", name="uq_ing_synonym_norm_lang"),
    )
    op.create_index("ix_ingredient_synonyms_ingredient_id", "ingredient_synonyms", ["ingredient_id"], unique=False)
    op.create_index("ix_ingredient_synonyms_normalized_text", "ingredient_synonyms", ["normalized_text"], unique=False)
    op.create_index("ix_ing_synonym_norm_lookup", "ingredient_synonyms", ["normalized_text", "language_code"], unique=False)

    op.create_table(
        "ingredient_identifiers",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("ingredient_id", sa.String(length=100), nullable=False),
        sa.Column("identifier_type", sa.String(length=32), nullable=False),
        sa.Column("identifier_value", sa.String(length=120), nullable=False),
        sa.Column("normalized_value", sa.String(length=120), nullable=False),
        sa.Column("data_source_id", sa.String(length=36), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            "identifier_type IN ('CAS', 'EC', 'COSING_REF', 'PUBCHEM_CID', 'UNII', 'INCHI_KEY')"
        ),
        sa.ForeignKeyConstraint(["ingredient_id"], ["ingredients.ingredient_id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["data_source_id"], ["data_sources.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("identifier_type", "normalized_value", name="uq_ing_identifier_type_val"),
    )
    op.create_index("ix_ingredient_identifiers_ingredient_id", "ingredient_identifiers", ["ingredient_id"], unique=False)
    op.create_index("ix_ingredient_identifiers_identifier_type", "ingredient_identifiers", ["identifier_type"], unique=False)
    op.create_index("ix_ingredient_identifiers_identifier_value", "ingredient_identifiers", ["identifier_value"], unique=False)
    op.create_index("ix_ingredient_identifiers_normalized_value", "ingredient_identifiers", ["normalized_value"], unique=False)
    op.create_index("ix_ing_identifier_lookup", "ingredient_identifiers", ["identifier_type", "normalized_value"], unique=False)

    with op.batch_alter_table("products") as batch_op:
        batch_op.add_column(sa.Column("brand_id", sa.String(length=36), nullable=True))
        batch_op.add_column(sa.Column("data_source_id", sa.String(length=36), nullable=True))
        batch_op.create_foreign_key("fk_products_brand_id", "brands", ["brand_id"], ["id"], ondelete="SET NULL")
        batch_op.create_foreign_key(
            "fk_products_data_source_id", "data_sources", ["data_source_id"], ["id"], ondelete="SET NULL"
        )
        batch_op.create_index("ix_products_brand_id", ["brand_id"], unique=False)
        batch_op.create_index("ix_products_data_source_id", ["data_source_id"], unique=False)

    with op.batch_alter_table("ingredients") as batch_op:
        batch_op.add_column(sa.Column("data_source_id", sa.String(length=36), nullable=True))
        batch_op.create_foreign_key(
            "fk_ingredients_data_source_id", "data_sources", ["data_source_id"], ["id"], ondelete="SET NULL"
        )
        batch_op.create_index("ix_ingredients_data_source_id", ["data_source_id"], unique=False)

    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("CREATE EXTENSION IF NOT EXISTS pg_trgm")
        op.execute("CREATE INDEX IF NOT EXISTS ix_products_name_trgm ON products USING gin (name gin_trgm_ops)")
        op.execute("CREATE INDEX IF NOT EXISTS ix_brands_canonical_name_trgm ON brands USING gin (canonical_name gin_trgm_ops)")
        op.execute("CREATE INDEX IF NOT EXISTS ix_ingredients_inci_name_trgm ON ingredients USING gin (inci_name gin_trgm_ops)")
        op.execute("CREATE INDEX IF NOT EXISTS ix_ingredients_common_name_trgm ON ingredients USING gin (common_name gin_trgm_ops)")
        op.execute(
            "CREATE INDEX IF NOT EXISTS ix_ingredient_synonyms_norm_trgm ON ingredient_synonyms USING gin (normalized_text gin_trgm_ops)"
        )


def downgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("DROP INDEX IF EXISTS ix_ingredient_synonyms_norm_trgm")
        op.execute("DROP INDEX IF EXISTS ix_ingredients_common_name_trgm")
        op.execute("DROP INDEX IF EXISTS ix_ingredients_inci_name_trgm")
        op.execute("DROP INDEX IF EXISTS ix_brands_canonical_name_trgm")
        op.execute("DROP INDEX IF EXISTS ix_products_name_trgm")

    with op.batch_alter_table("ingredients") as batch_op:
        batch_op.drop_index("ix_ingredients_data_source_id")
        batch_op.drop_constraint("fk_ingredients_data_source_id", type_="foreignkey")
        batch_op.drop_column("data_source_id")

    with op.batch_alter_table("products") as batch_op:
        batch_op.drop_index("ix_products_data_source_id")
        batch_op.drop_index("ix_products_brand_id")
        batch_op.drop_constraint("fk_products_data_source_id", type_="foreignkey")
        batch_op.drop_constraint("fk_products_brand_id", type_="foreignkey")
        batch_op.drop_column("data_source_id")
        batch_op.drop_column("brand_id")

    op.drop_index("ix_ing_identifier_lookup", table_name="ingredient_identifiers")
    op.drop_index("ix_ingredient_identifiers_normalized_value", table_name="ingredient_identifiers")
    op.drop_index("ix_ingredient_identifiers_identifier_value", table_name="ingredient_identifiers")
    op.drop_index("ix_ingredient_identifiers_identifier_type", table_name="ingredient_identifiers")
    op.drop_index("ix_ingredient_identifiers_ingredient_id", table_name="ingredient_identifiers")
    op.drop_table("ingredient_identifiers")

    op.drop_index("ix_ing_synonym_norm_lookup", table_name="ingredient_synonyms")
    op.drop_index("ix_ingredient_synonyms_normalized_text", table_name="ingredient_synonyms")
    op.drop_index("ix_ingredient_synonyms_ingredient_id", table_name="ingredient_synonyms")
    op.drop_table("ingredient_synonyms")

    op.drop_index("ix_brands_data_source_id", table_name="brands")
    op.drop_index("ix_brands_normalized_name", table_name="brands")
    op.drop_index("ix_brands_canonical_name", table_name="brands")
    op.drop_index("ix_brands_slug", table_name="brands")
    op.drop_table("brands")

    op.drop_index("ix_data_sources_code", table_name="data_sources")
    op.drop_table("data_sources")
