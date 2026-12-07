from app.db.catalog_expansion import EXPANSION_INGREDIENTS
from app.db.init_db import SEED_INGREDIENTS, seed_initial_data
from app.models.tables import EvidenceReference, Ingredient, IngredientInteraction, ProductIngredient
from app.services.ingredients.ingredient_normalizer import (
    KNOWN_SYNONYMS,
    normalize_inci_name,
    resolve_synonym,
)
from app.services.ocr.confidence import SYNONYM_MAP, InciNormalizerAndMatcher


def test_canonical_synonym_registry_and_normalization():
    # Single canonical dictionary shared between Ingredient Intelligence & OCR matcher
    assert SYNONYM_MAP is KNOWN_SYNONYMS
    for legacy_key in ("aqua", "water", "shea butter", "cica", "gotu kola", "ethanol", "vitamin b3"):
        assert legacy_key in KNOWN_SYNONYMS

    assert normalize_inci_name("  vitamin   b3 * ") == "VITAMIN B3"
    assert resolve_synonym("  vitamin   b3 * ") == "NIACINAMIDE"
    assert resolve_synonym("Tocopherol (Vitamin E)") == "TOCOPHEROL (VITAMIN E)"


def test_verified_synonym_integrity_and_no_dangling_matches(db_session_factory):
    with db_session_factory() as db:
        matcher = InciNormalizerAndMatcher(db=db)

        # DB-backed synonyms MUST resolve to VERIFIED_SYNONYM with non-None matched_ingredient_id
        for tok, expected_id in [
            ("Vitamin B3", "niacinamide"),
            ("  glycerol ", "glycerin"),
            ("BHA", "salicylic_acid"),
            ("Ceramide 3", "ceramide_np"),
            ("Gotu Kola", "centella_asiatica_extract"),
        ]:
            res = matcher.match_token(tok, 0.96, 1)
            assert res["verification_status"] == "VERIFIED_SYNONYM"
            assert res["matched_ingredient_id"] == expected_id
            assert res["matching_confidence"] >= 0.9

        # Unresolved linguistic synonyms (when target INCI is absent from DB) MUST NOT receive VERIFIED_SYNONYM
        matcher.db_by_inci.pop("AQUA", None)
        matcher.db_by_inci.pop("ASCORBIC ACID", None)
        matcher.db_by_inci.pop("TOCOPHEROL", None)
        for unresolved in ("Aqua", "Water", "Vitamin C", "Ascorbic Acid", "Vitamin E", "Tocopherol"):
            res = matcher.match_token(unresolved, 0.99, 1)
            assert res["verification_status"] == "UNKNOWN"
            assert res["matched_ingredient_id"] is None
            assert res["matching_confidence"] == 0.0
            assert res["needs_review"] is True

        # Unrelated token must not be falsely matched via fuzzy matching
        unrelated = matcher.match_token("CompletelyUnrelatedCompoundXYZ", 0.99, 1)
        assert unrelated["verification_status"] == "UNKNOWN"
        assert unrelated["matched_ingredient_id"] is None


def test_idempotent_seeding_preserves_curated_data_and_relationships(db_session_factory):
    with db_session_factory() as db:
        before_ing_count = db.query(Ingredient).count()
        before_ref_count = db.query(EvidenceReference).count()
        before_int_count = db.query(IngredientInteraction).count()
        expected_ing_count = len(
            {item["inci_name"].strip().upper() for item in SEED_INGREDIENTS + EXPANSION_INGREDIENTS}
        )
        assert before_ing_count == expected_ing_count
        assert before_ing_count >= 35

        # Simulate manual curation on an existing ingredient
        niac = db.query(Ingredient).filter(Ingredient.ingredient_id == "niacinamide").one()
        original_benefits = niac.benefits
        niac.benefits = "CURATED_BENEFITS_DO_NOT_OVERWRITE"
        db.commit()

        # Re-run seeding -> no duplicates, curated field preserved, relationships intact
        seed_initial_data(db)
        assert db.query(Ingredient).count() == before_ing_count
        assert db.query(EvidenceReference).count() == before_ref_count
        assert db.query(IngredientInteraction).count() == before_int_count

        niac_after = db.query(Ingredient).filter(Ingredient.ingredient_id == "niacinamide").one()
        assert niac_after.benefits == "CURATED_BENEFITS_DO_NOT_OVERWRITE"
        assert db.query(ProductIngredient).filter(ProductIngredient.ingredient_id == "niacinamide").count() >= 1

        # Restore original benefits cleanly
        niac_after.benefits = original_benefits
        db.commit()
