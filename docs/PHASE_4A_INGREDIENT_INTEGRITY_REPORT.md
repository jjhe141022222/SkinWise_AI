# Phase 4A Report — Ingredient Matching Integrity & Seed Safety

## 1. Root Causes Addressed
1. **Dangling `VERIFIED_SYNONYM` Matches (`backend_api/app/services/ocr/confidence.py`)**:
   - `InciNormalizerAndMatcher.match_token()` previously assigned `verification_status = "VERIFIED_SYNONYM"` (`matching_confidence = 0.95`) whenever a token matched `SYNONYM_MAP` (such as `Aqua`, `Water`, `Ascorbic Acid`, `Tocopherol`, `Shea Butter`), even when `self.db_by_inci.get(canon)` returned `None` (`matched_ingredient_id: None`).
2. **Duplicated Synonym Dictionaries (`ingredient_normalizer.py` vs `confidence.py`)**:
   - `KNOWN_SYNONYMS` (19 entries in `backend_api/app/services/ingredients/ingredient_normalizer.py`) and `SYNONYM_MAP` (16 entries in `backend_api/app/services/ocr/confidence.py`) were maintained separately and had diverged.
3. **All-or-Nothing Seeding (`backend_api/app/db/init_db.py`)**:
   - `seed_initial_data()` previously guarded `Ingredient`, `EvidenceReference`, and `IngredientInteraction` inserts with `if db.query(...).count() == 0:`, preventing newly added seed records from being inserted into pre-existing databases.

---

## 2. Files Modified & Added
- **Modified**:
  - `backend_api/app/services/ingredients/ingredient_normalizer.py` — Unified canonical `KNOWN_SYNONYMS` (21 mappings), `normalize_inci_name()`, `strip_parens()`, `lookup_synonym()`, and `resolve_synonym()`.
  - `backend_api/app/services/ocr/confidence.py` — Removed duplicated `SYNONYM_MAP` definition, imported `KNOWN_SYNONYMS` / `lookup_synonym` / `normalize_inci_name` / `strip_parens` from `ingredient_normalizer.py`, and enforced `VERIFIED_SYNONYM` **only** when `ing = self.db_by_inci.get(synonym_target)` is non-`None` (otherwise `UNKNOWN`, `matched_ingredient_id=None`, `matching_confidence=0.0`, `match_method="unresolved_synonym"`, `needs_review=True`).
  - `backend_api/app/db/init_db.py` — Replaced `.count() == 0` gating with idempotent lookup-and-insert logic that preserves existing `Ingredient` IDs, curated fields, and foreign-key relationships.
  - `backend_api/tests/test_phase3_scanner_ocr.py` & `backend_api/tests/test_phase3_ocr_refinement.py` — Updated `"Aqua"` expectations from dangling `VERIFIED_SYNONYM` to honest `UNKNOWN` (`matched_ingredient_id=None`) until `AQUA` is seeded in a subsequent enrichment phase.
- **Added**:
  - `backend_api/tests/test_phase4a_ingredient_integrity.py` — Regression tests for canonical synonym unification, `VERIFIED_SYNONYM` integrity, unresolved synonym handling (`Aqua`, `Water`, `Vitamin C`, `Ascorbic Acid`, `Vitamin E`, `Tocopherol`, `Shea Butter`), and idempotent seeding.
  - `docs/PHASE_4A_INGREDIENT_INTEGRITY_REPORT.md` — This report.

---

## 3. Canonical Synonym Architecture & Idempotent Seeding Details
- **Single Source of Truth**: `KNOWN_SYNONYMS` in `backend_api/app/services/ingredients/ingredient_normalizer.py` is the single canonical dictionary; `SYNONYM_MAP` in `confidence.py` is now a direct reference (`SYNONYM_MAP = KNOWN_SYNONYMS`) for backward compatibility.
- **Idempotent Seeding**: `seed_initial_data(db)` checks existing `Ingredient` rows by `ingredient_id` and `inci_name.upper()`, skips existing records without overwriting curated fields, and checks existing `EvidenceReference` `(ingredient_id, source_title)` and `IngredientInteraction` `(ingredient_a_id, ingredient_b_id)` pairs.

---

## 4. Database Counts & Verification Results
- **Confirmation**: **No new ingredient monographs were added** in Phase 4A.
- **Before-and-After Database Counts (`backend_api/dev_skinwise.db`)**:
  - `ingredients`: **13** before -> **13** after
  - `evidence_references`: **3** before -> **3** after
  - `ingredient_interactions`: **1** before -> **1** after
- **Static Analysis (`python -m py_compile`)**: **PASS** (exit code `0` on `ingredient_normalizer.py`, `confidence.py`, `init_db.py`).
- **Schema / Migration Changes**: None required (`0` new migrations).
- **Full Backend Pytest Suite** (`/Users/jhessen/AI/backend_api/.venv/bin/python -m pytest -v`):
  - **`30 passed, 2 warnings in 17.70s`** (exit code `0`), including all 3 new tests in `tests/test_phase4a_ingredient_integrity.py` and full Phase 2–7 regression coverage.

---

## 5. Remaining Limitations
- Unseeded base/active ingredients whose synonyms exist in `KNOWN_SYNONYMS` (`AQUA`, `ASCORBIC ACID`, `TOCOPHEROL`, `BUTYROSPERMUM PARKII BUTTER`) and the 10 `UNKNOWN` NIVEA ingredients will continue to resolve as `UNKNOWN` until verified monographs are seeded in the next enrichment phase.
