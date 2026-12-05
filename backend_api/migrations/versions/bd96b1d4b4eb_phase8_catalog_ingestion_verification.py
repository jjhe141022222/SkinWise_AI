"""phase8_catalog_ingestion_verification

Revision ID: bd96b1d4b4eb
Revises: 4f85679d5431
Create Date: 2026-12-05 17:11:22.868074
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy import Text
from sqlalchemy.dialects import postgresql

revision: str = 'bd96b1d4b4eb'
down_revision: Union[str, None] = '4f85679d5431'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if not inspector.has_table('catalog_ingestion_jobs'):
        op.create_table('catalog_ingestion_jobs',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('triggered_by_user_id', sa.String(length=36), nullable=True),
        sa.Column('source_name', sa.String(length=160), nullable=False),
        sa.Column('source_type', sa.String(length=40), nullable=False),
        sa.Column('status', sa.String(length=30), nullable=False),
        sa.Column('total_submitted', sa.Integer(), nullable=False),
        sa.Column('inserted_count', sa.Integer(), nullable=False),
        sa.Column('updated_count', sa.Integer(), nullable=False),
        sa.Column('duplicate_count', sa.Integer(), nullable=False),
        sa.Column('review_required_count', sa.Integer(), nullable=False),
        sa.Column('error_count', sa.Integer(), nullable=False),
        sa.Column('errors_json', sa.JSON().with_variant(postgresql.JSONB(astext_type=Text()), 'postgresql'), nullable=False),
        sa.Column('summary_json', sa.JSON().with_variant(postgresql.JSONB(astext_type=Text()), 'postgresql'), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['triggered_by_user_id'], ['users.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
        )
    if not inspector.has_table('product_verification_audits'):
        op.create_table('product_verification_audits',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('product_id', sa.String(length=36), nullable=False),
        sa.Column('actor_user_id', sa.String(length=36), nullable=True),
        sa.Column('previous_state', sa.String(length=40), nullable=True),
        sa.Column('new_state', sa.String(length=40), nullable=False),
        sa.Column('registration_number', sa.String(length=64), nullable=True),
        sa.Column('verification_source', sa.String(length=160), nullable=False),
        sa.Column('evidence_note', sa.Text(), nullable=True),
        sa.Column('verified_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['actor_user_id'], ['users.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['product_id'], ['products.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
        )
        op.create_index(op.f('ix_product_verification_audits_product_id'), 'product_verification_audits', ['product_id'], unique=False)
    op.add_column('products', sa.Column('normalized_brand', sa.String(length=140), nullable=True))
    op.add_column('products', sa.Column('normalized_category', sa.String(length=80), nullable=True))
    op.add_column('products', sa.Column('description', sa.Text(), nullable=True))
    op.add_column('products', sa.Column('verification_state', sa.String(length=40), server_default='IMPORTED', nullable=False))
    op.add_column('products', sa.Column('bpom_registration_number', sa.String(length=64), nullable=True))
    op.add_column('products', sa.Column('size_volume', sa.String(length=64), nullable=True))
    op.add_column('products', sa.Column('price_amount', sa.Float(), nullable=True))
    op.add_column('products', sa.Column('currency', sa.String(length=10), nullable=True))
    op.add_column('products', sa.Column('image_url', sa.String(length=500), nullable=True))
    op.add_column('products', sa.Column('source_url', sa.String(length=500), nullable=True))
    op.add_column('products', sa.Column('official_brand_url', sa.String(length=500), nullable=True))
    op.add_column('products', sa.Column('country_or_market', sa.String(length=80), nullable=True))
    op.add_column('products', sa.Column('suitable_skin_types_json', sa.JSON().with_variant(postgresql.JSONB(astext_type=Text()), 'postgresql'), server_default='[]', nullable=False))
    op.add_column('products', sa.Column('target_concerns_json', sa.JSON().with_variant(postgresql.JSONB(astext_type=Text()), 'postgresql'), server_default='[]', nullable=False))
    op.add_column('products', sa.Column('data_source', sa.String(length=160), nullable=True))
    op.add_column('products', sa.Column('collected_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('products', sa.Column('completeness_score', sa.Float(), server_default='0.0', nullable=False))
    op.add_column('products', sa.Column('is_public', sa.Boolean(), server_default=sa.text('1'), nullable=False))
    op.create_index(op.f('ix_products_bpom_registration_number'), 'products', ['bpom_registration_number'], unique=False)
    op.create_index(op.f('ix_products_is_public'), 'products', ['is_public'], unique=False)
    op.create_index(op.f('ix_products_normalized_brand'), 'products', ['normalized_brand'], unique=False)
    op.create_index(op.f('ix_products_normalized_category'), 'products', ['normalized_category'], unique=False)
    op.create_index(op.f('ix_products_verification_state'), 'products', ['verification_state'], unique=False)
    # ### end Alembic commands ###


def downgrade() -> None:
    # ### commands auto generated by Alembic - please adjust! ###
    op.drop_index(op.f('ix_products_verification_state'), table_name='products')
    op.drop_index(op.f('ix_products_normalized_category'), table_name='products')
    op.drop_index(op.f('ix_products_normalized_brand'), table_name='products')
    op.drop_index(op.f('ix_products_is_public'), table_name='products')
    op.drop_index(op.f('ix_products_bpom_registration_number'), table_name='products')
    op.drop_column('products', 'is_public')
    op.drop_column('products', 'completeness_score')
    op.drop_column('products', 'collected_at')
    op.drop_column('products', 'data_source')
    op.drop_column('products', 'target_concerns_json')
    op.drop_column('products', 'suitable_skin_types_json')
    op.drop_column('products', 'country_or_market')
    op.drop_column('products', 'official_brand_url')
    op.drop_column('products', 'source_url')
    op.drop_column('products', 'image_url')
    op.drop_column('products', 'currency')
    op.drop_column('products', 'price_amount')
    op.drop_column('products', 'size_volume')
    op.drop_column('products', 'bpom_registration_number')
    op.drop_column('products', 'verification_state')
    op.drop_column('products', 'description')
    op.drop_column('products', 'normalized_category')
    op.drop_column('products', 'normalized_brand')
    op.drop_index(op.f('ix_product_verification_audits_product_id'), table_name='product_verification_audits')
    op.drop_table('product_verification_audits')
    op.drop_table('catalog_ingestion_jobs')
    # ### end Alembic commands ###
