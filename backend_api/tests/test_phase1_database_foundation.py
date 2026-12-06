import os
import subprocess
import sys
import tempfile
import pytest
from sqlalchemy import create_engine, inspect
from sqlalchemy.exc import IntegrityError

from app.models.tables import (
    Brand,
    DataSource,
    Ingredient,
    IngredientIdentifier,
    IngredientSynonym,
    Product,
)
from app.services.ecosystem.search_service import (
    EcosystemSearchService,
    normalize_brand_name,
    normalize_identifier_value,
    normalize_synonym_text,
)


def test_fresh_alembic_upgrade_and_data_preservation():
    with tempfile.TemporaryDirectory() as tmpdir:
        db_path = os.path.join(tmpdir, "fresh_phase1.db")
        env = dict(os.environ)
        env["DATABASE_URL"] = f"sqlite:///{db_path}"

        # 1. Upgrade up to e9a1c4f2b810 first, insert existing records, then upgrade to head
        r1 = subprocess.run(
            [sys.executable, "-m", "alembic", "upgrade", "e9a1c4f2b810"],
            cwd=os.path.dirname(os.path.dirname(__file__)),
            env=env,
            capture_output=True,
            text=True,
        )
        assert r1.returncode == 0, r1.stderr

        engine = create_engine(f"sqlite:///{db_path}")
        with engine.begin() as conn:
            conn.exec_driver_sql(
                "INSERT INTO ingredients (ingredient_id, inci_name, common_name, ingredient_category, cosmetic_function, benefits, mechanism_of_action, potential_concerns, evidence_level, data_source, last_verified_at, created_at, updated_at) "
                "VALUES ('niacinamide', 'Niacinamide', 'Vitamin B3', 'Active', 'Barrier', 'Brightening', 'NAD+', 'Low', 'High', 'Seed', '2026-01-01 00:00:00', '2026-01-01 00:00:00', '2026-01-01 00:00:00')"
            )
            conn.exec_driver_sql(
                "INSERT INTO products (id, slug, name, brand, category, record_status, verification_state, suitable_skin_types_json, target_concerns_json, completeness_score, is_public, created_at, updated_at) "
                "VALUES ('prod-1', 'skinwise-barrier-serum', 'Barrier Serum', 'SkinWise', 'Serum', 'VERIFIED', 'verified', '[]', '[]', 0.9, 1, '2026-01-01 00:00:00', '2026-01-01 00:00:00')"
            )

        # 2. Upgrade to head (f1a2b3c4d5e6) and verify existing rows remain intact
        r2 = subprocess.run(
            [sys.executable, "-m", "alembic", "upgrade", "head"],
            cwd=os.path.dirname(os.path.dirname(__file__)),
            env=env,
            capture_output=True,
            text=True,
        )
        assert r2.returncode == 0, r2.stderr

        insp = inspect(engine)
        tables = set(insp.get_table_names())
        assert {"data_sources", "brands", "ingredient_synonyms", "ingredient_identifiers"}.issubset(tables)

        prod_cols = {c["name"] for c in insp.get_columns("products")}
        ing_cols = {c["name"] for c in insp.get_columns("ingredients")}
        assert {"brand_id", "data_source_id"}.issubset(prod_cols)
        assert "data_source_id" in ing_cols

        with engine.connect() as conn:
            p_count = conn.exec_driver_sql("SELECT COUNT(*) FROM products").scalar()
            i_count = conn.exec_driver_sql("SELECT COUNT(*) FROM ingredients").scalar()
            assert p_count == 1
            assert i_count == 1
        engine.dispose()


def test_postgresql_migration_sql_contains_pg_trgm_and_boolean_defaults():
    env = dict(os.environ)
    env["DATABASE_URL"] = "postgresql+psycopg2://user:pass@localhost:5432/skinwise_test"
    res = subprocess.run(
        [sys.executable, "-m", "alembic", "upgrade", "e9a1c4f2b810:f1a2b3c4d5e6", "--sql"],
        cwd=os.path.dirname(os.path.dirname(__file__)),
        env=env,
        capture_output=True,
        text=True,
    )
    assert res.returncode == 0, res.stderr
    sql = res.stdout
    assert "CREATE EXTENSION IF NOT EXISTS pg_trgm" in sql
    assert "ix_products_name_trgm" in sql
    assert "ix_ingredient_synonyms_norm_trgm" in sql
    assert "DEFAULT false" in sql or "DEFAULT true" in sql


def test_ecosystem_fk_integrity_duplicate_prevention_and_search(db_session_factory):
    with db_session_factory() as db:
        src = DataSource(
            code="eu_cosing_test",
            name="EU CosIng Test",
            authority_or_org="European Commission",
            license_type="public_eu_open_data",
            attribution_required=False,
            base_url="https://ec.europa.eu/growth/tools-databases/cosing/",
            sync_cadence="monthly",
            is_active=True,
        )
        db.add(src)
        db.flush()

        brand = Brand(
            slug="somethinc",
            canonical_name="SOMETHINC",
            normalized_name=normalize_brand_name("SOMETHINC"),
            country_code="ID",
            data_source_id=src.id,
            is_verified=True,
        )
        db.add(brand)
        db.flush()

        ing = Ingredient(
            ingredient_id="ectoin_p1_test",
            inci_name="Ectoin Phase1 Test",
            common_name="Ectoin",
            ingredient_category="Active",
            cosmetic_function="Skin Conditioning",
            benefits="Barrier protection",
            mechanism_of_action="Osmolyte hydration",
            potential_concerns="Low",
            evidence_level="High",
            data_source="EU CosIng",
            data_source_id=src.id,
        )
        db.add(ing)
        db.flush()

        syn = IngredientSynonym(
            ingredient_id=ing.ingredient_id,
            synonym_text="Tetrahydropyrimidine Carboxylic Acid",
            normalized_text=normalize_synonym_text("Tetrahydropyrimidine Carboxylic Acid"),
            synonym_type="chemical",
            language_code="en",
            data_source_id=src.id,
        )
        ident = IngredientIdentifier(
            ingredient_id=ing.ingredient_id,
            identifier_type="CAS",
            identifier_value="96702-03-3",
            normalized_value=normalize_identifier_value("96702-03-3"),
            data_source_id=src.id,
        )
        prod = Product(
            slug="somethinc-ectoin-test",
            name="Ectoin Barrier Serum",
            brand="SOMETHINC",
            normalized_brand="somethinc",
            brand_id=brand.id,
            category="Serum",
            data_source="Catalog Test",
            data_source_id=src.id,
        )
        db.add_all([syn, ident, prod])
        db.commit()

        try:
            # Search by product name, brand, synonym, and CAS identifier
            assert len(EcosystemSearchService.search_products(db, "Ectoin Barrier")) >= 1
            assert len(EcosystemSearchService.search_brands(db, "somethinc")) == 1
            assert len(EcosystemSearchService.search_ingredients(db, "tetrahydropyrimidine")) == 1
            assert len(EcosystemSearchService.search_ingredients(db, "96702-03-3")) == 1

            # Duplicate normalized brand must fail
            db.add(
                Brand(
                    slug="somethinc-dup",
                    canonical_name="Somethinc.",
                    normalized_name=normalize_brand_name("Somethinc."),
                )
            )
            with pytest.raises(IntegrityError):
                db.commit()
            db.rollback()

            # Duplicate identifier (type + normalized_value) must fail
            db.add(
                IngredientIdentifier(
                    ingredient_id=ing.ingredient_id,
                    identifier_type="CAS",
                    identifier_value="96702-03-3",
                    normalized_value=normalize_identifier_value("96702-03-3"),
                )
            )
            with pytest.raises(IntegrityError):
                db.commit()
            db.rollback()

            # Duplicate synonym (ingredient + normalized_text + language_code) must fail
            db.add(
                IngredientSynonym(
                    ingredient_id=ing.ingredient_id,
                    synonym_text="  TETRAHYDROPYRIMIDINE CARBOXYLIC ACID ",
                    normalized_text=normalize_synonym_text("  TETRAHYDROPYRIMIDINE CARBOXYLIC ACID "),
                    synonym_type="common",
                    language_code="en",
                )
            )
            with pytest.raises(IntegrityError):
                db.commit()
            db.rollback()
        finally:
            db.delete(prod)
            db.delete(ing)
            db.delete(brand)
            db.delete(src)
            db.commit()
