# SkinWise AI — Ingredient Database Audit Report (Read-Only)

**Audit Date:** 2026-12-05  
**Scope:** Strictly read-only inspection of `backend_api/`, `dev_skinwise.db`, `js/data/ingredients.js`, and `frontend-web/` without modifying any code, migrations, or database records.

---

## 1. Executive Summary

The previously cited inventory of **36 monographs / 72 IDs** belongs to the **legacy** frontend dataset (`js/data/ingredients.js`), **not** the active FastAPI/SQLAlchemy backend database. Inspection of `backend_api/dev_skinwise.db` and `backend_api/app/db/init_db.py` confirms that the active `ingredients` table currently holds **13 seeded monographs**, **3 `evidence_references`**, and **1 `ingredient_interactions`** row.

All **10** `UNKNOWN` ingredients observed in the NIVEA integration test are **absent from the active `ingredients` table** (`MISSING`), although **`Dimethicone`** already exists in the legacy monograph dataset (`js/data/ingredients.js`) and can be migrated with verification. Furthermore, the audit uncovered a **matching/synonym integrity bug** in `InciNormalizerAndMatcher` (`backend_api/app/services/ocr/confidence.py:79-86`) where synonyms whose canonical target is missing from `ingredients` (e.g., `AQUA`, `ASCORBIC ACID`, `TOCOPHEROL`) still return `VERIFIED_SYNONYM` with `matched_ingredient_id: None`.

---

## 2. Actual Database Inventory & Verified Counts

| Source | Verified Count | Details | Reference |
|---|---|---|---|
| **Active SQLite DB (`ingredients`)** | **13 records** | `alcohol_denat`, `centella_asiatica_extract`, `ceramide_np`, `fragrance` (`PARFUM`), `glycerin`, `niacinamide`, `panthenol`, `phenoxyethanol`, `retinol`, `salicylic_acid`, `sodium_hyaluronate`, `squalane`, `zinc_pca` | `backend_api/dev_skinwise.db`, `backend_api/app/db/init_db.py` (`SEED_INGREDIENTS`) |
| **Evidence References (`evidence_references`)** | **3 records** | Linked to seeded monographs (`niacinamide`, etc.) | `backend_api/dev_skinwise.db`, `backend_api/app/db/init_db.py:222` |
| **Ingredient Interactions (`ingredient_interactions`)** | **1 record** | Curated pair record | `backend_api/dev_skinwise.db` |
| **Backend Intelligence Synonyms (`KNOWN_SYNONYMS`)** | **19 entries** | Maps common/alt names (e.g. `vitamin b3` -> `NIACINAMIDE`) | `backend_api/app/services/ingredients/ingredient_normalizer.py:5-25` |
| **Phase 3 OCR Synonyms (`SYNONYM_MAP`)** | **16 entries** | Separate synonym dictionary used by OCR matcher | `backend_api/app/services/ocr/confidence.py:10-27` |
| **Legacy JS Dataset (`js/data/ingredients.js`)** | **36 monographs / 72 `id:` occurrences** | Each of the 36 monographs lists `id:` twice | `js/data/ingredients.js` |
| **Frontend Fallback Mocks (`DEMO_INGREDIENTS`)** | **8 monographs** | Used only when backend API is unreachable | `frontend-web/src/mocks/ingredients.ts` |

### Classification Systems
1. **Stored Primary Category (`Ingredient.ingredient_category`)**: Free-text string (e.g. `Humectant`, `Solvent`, `Preservative`, `Fragrance`, `Chemical Exfoliant`, `Barrier & Sebum Regulator`).
2. **Dynamic Multi-Category Classifier (`classify_multi_categories`)**: 17 functional categories (`Humectants`, `Emollients`, `Occlusives`, `Surfactants`, `Cleansing agents`, `Preservatives`, `Antioxidants`, `Exfoliants`, `Skin-conditioning agents`, `Skin-soothing agents`, `UV filters`, `Fragrances`, `Colorants`, `Thickeners`, `pH adjusters`, `Chelating agents`, `Emulsifiers`) in `backend_api/app/services/ingredients/ingredient_classifier.py:4-28`.
3. **Frontend HEO Role Union (`IngredientMonograph.heoRole`)**: `'Humectant' | 'Emollient' | 'Occlusive' | 'Active' | 'Solvent' | 'Surfactant' | 'Preservative' | 'Other'` in `frontend-web/src/types/index.ts:50`.

---

## 3. Database Schema & Data Structure

Defined in `backend_api/app/models/tables.py`:
- **`ingredients` (`Ingredient`, lines 251–267)**:
  - `ingredient_id` (`String(100)`, PK)
  - `inci_name` (`String(255)`, `unique=True`, `index=True`, `nullable=False`)
  - `common_name` (`String(255)`, `index=True`, `nullable=False`)
  - `ingredient_category` (`String(120)`, `index=True`, `nullable=False`)
  - `cosmetic_function`, `benefits`, `mechanism_of_action`, `potential_concerns` (`Text`, `nullable=False`)
  - `concentration_information`, `ph_information`, `solubility_information` (`nullable=True`)
  - `evidence_level` (`String(120)`, `nullable=False`), `data_source` (`String(255)`, `nullable=False`), `last_verified_at` (`DateTime(timezone=True)`)
- **`product_ingredients` (`ProductIngredient`, lines 270–291)**:
  - Links `products.id` (`ON DELETE CASCADE`) and `ingredients.ingredient_id` (`ON DELETE SET NULL`, `nullable=True`), with `UniqueConstraint("product_id", "ingredient_order")` and `Index("idx_prod_ing_lookup", "product_id", "ingredient_order")`.
- **`ingredient_interactions` (`IngredientInteraction`, lines 294–315)**:
  - FKs to `ingredients.ingredient_id` (`ingredient_a_id`, `ingredient_b_id`), `UniqueConstraint("ingredient_a_id", "ingredient_b_id")`, `CheckConstraint` on `interaction_class`.
- **`evidence_references` (`EvidenceReference`, lines 318–331)**:
  - FK `ingredient_id` -> `ingredients.ingredient_id` (`ON DELETE SET NULL`), storing `source_title`, `author_or_institution`, `publication_date`, `doi`, `source_url`, `evidence_category`, `last_reviewed_at`.

---

## 4. Ingredient Matching Workflow & Failure Points

1. **OCR Matching (`backend_api/app/services/ocr/confidence.py:52-129`)**:
   - `normalize_candidate()` applies NFKC normalization, whitespace collapsing, `*`/`†` stripping, and `.upper()`.
   - Lookup order:
     1. Exact `inci_name` -> `EXACT_MATCH` (`1.0`)
     2. Stripped-parentheses `base_name` against `inci_name` -> `EXACT_MATCH` (`0.98`)
     3. `base_name.lower()` in `SYNONYM_MAP` -> `VERIFIED_SYNONYM` (`0.95`)
     4. `base_name.lower()` in `common_name` -> `VERIFIED_SYNONYM` (`0.92`)
     5. `SequenceMatcher` fuzzy match (`>= 0.84`) -> `AMBIGUOUS` (margin `< 0.04`) or `PROBABLE_MATCH`
     6. Otherwise -> `UNKNOWN` (`0.0`, `needs_review=True`).
2. **Intelligence & Formula Lookup (`backend_api/app/services/ingredients/ingredient_intelligence.py:41-69`)**:
   - Uses `KNOWN_SYNONYMS` (`ingredient_normalizer.py`) and queries `Ingredient.inci_name`. Returns `UNKNOWN` if not in DB.
3. **API & Frontend Retrieval**:
   - `GET /api/v1/ingredients`, `GET /api/v1/ingredients/search`, `POST /api/v1/ingredients/analyze`, `GET /api/v1/ingredients/{id}/intelligence` (`backend_api/app/api/v1/endpoints/ingredients.py`).
   - `frontend-web/src/features/ingredients/IngredientIntelligencePage.tsx` calls `ingredientService.searchIntelligence` / `analyzeTokens` and maps categories via `mapCategoryToHeoRole` while displaying full backend categories and `evidence_references` in the detail modal.

**Where valid INCI ingredients fail to match:**
- Only 13 monographs are seeded in `ingredients`; common base/emollient/thickener/oil INCI names are absent.
- `SYNONYM_MAP` (16 entries) and `KNOWN_SYNONYMS` (19 entries) are duplicated in two files and contain targets (`AQUA`, `ASCORBIC ACID`, `TOCOPHEROL`, `BUTYROSPERMUM PARKII BUTTER`) that do **not** exist in `SEED_INGREDIENTS`.

---

## 5. Audit Table for the 10 `UNKNOWN` NIVEA Ingredients

| # | Ingredient (INCI) | Active DB (`dev_skinwise.db`) | Legacy JS (`js/data/ingredients.js`) | Classification | Notes |
|---|---|---|---|---|---|
| 1 | `C15-19 Alkane` | Not present | Not present | **MISSING** | Hydrocarbon emollient; needs verified CosIng/CIR monograph |
| 2 | `Distarch Phosphate` | Not present | Not present | **MISSING** | Starch-derived rheology/skin-conditioning agent; needs monograph |
| 3 | `Dimethicone` | Not present | **Present** | **MISSING** *(in active DB; exists in legacy JS)* | Can be migrated from `js/data/ingredients.js` after CosIng/CIR provenance check |
| 4 | `Glyceryl Stearate Citrate` | Not present | Not present | **MISSING** | Anionic O/W emulsifier; needs monograph |
| 5 | `Isopropyl Palmitate` | Not present | Not present | **MISSING** | Ester emollient; needs monograph |
| 6 | `Carbomer` | Not present | Not present | **MISSING** | Viscosity-controlling polymer; needs monograph |
| 7 | `Cetearyl Alcohol` | Not present | Not present | **MISSING** | Fatty alcohol emollient/emulsion stabilizer; needs monograph |
| 8 | `Sodium Hydroxide` | Not present | Not present | **MISSING** | pH adjuster / buffering agent; needs monograph |
| 9 | `Persea Gratissima Oil` | Not present | Not present | **MISSING** | Avocado oil emollient; also add synonym `"avocado oil"` |
| 10 | `Vitis Vinifera Seed Oil` | Not present | Not present | **MISSING** | Grape seed oil emollient; also add synonym `"grape seed oil"` |

---

## 6. Data Quality Issues & Coverage Gaps

1. **Seed Coverage Gap (13 vs 36+)**: Only 13 of the 36 legacy monographs were migrated to `SEED_INGREDIENTS`, leaving common cosmetic excipients (`AQUA`, `DIMETHICONE`, `CETEARYL ALCOHOL`, `CARBOMER`, `SODIUM HYDROXIDE`, etc.) unseeded.
2. **Dangling Synonym Bug (`confidence.py:79-86`)**: `InciNormalizerAndMatcher.match_token()` marks `"Aqua"`, `"Ascorbic Acid"`, `"Tocopherol"`, and `"Shea Butter"` as `VERIFIED_SYNONYM` (`0.95`) even when `self.db_by_inci.get(canon)` is `None` (`matched_ingredient_id: None`).
3. **Duplicate Synonym Dictionaries**: `SYNONYM_MAP` (`confidence.py`) and `KNOWN_SYNONYMS` (`ingredient_normalizer.py`) are maintained separately and already diverge (e.g. `cica`, `gotu kola`, `ethanol` are only in `KNOWN_SYNONYMS`; `shea butter` is only in `SYNONYM_MAP`).
4. **Evidence Level vs Cosmetic Role Conflation**: `PARFUM` and `ALCOHOL DENAT.` carry `evidence_level: "Level 1: Strong Clinical Evidence"` in `init_db.py:195,210` despite having cosmetic/solvent/sensory roles rather than clinical efficacy (the `Level 1` label reflects regulatory/safety consensus, not clinical skin benefit).
5. **Partial `EvidenceReference` Coverage**: Only **3** `evidence_references` rows exist for **13** ingredients, leaving 10 seeded ingredients without linked structured `EvidenceReference` records.
6. **Non-Idempotent Seeding (`init_db.py:217`)**: `if db.query(Ingredient).count() == 0:` skips inserting newly added `SEED_INGREDIENTS` into any pre-existing non-empty database.

---

## 7. Recommended Enrichment Strategy & Safeguards

### Affected Files & Tables (Future Implementation)
- **Database Table**: `ingredients` (and `evidence_references` for citations). No schema or migration change is required because `Ingredient` already supports all needed columns.
- **Files**:
  - `backend_api/app/db/init_db.py` (idempotent upsert by `ingredient_id` / `inci_name` + expanded monographs + `EvidenceReference` rows)
  - `backend_api/app/services/ingredients/ingredient_normalizer.py` (single canonical synonym map)
  - `backend_api/app/services/ocr/confidence.py` (import canonical synonym map + guard `if ing is not None:` before assigning `VERIFIED_SYNONYM`)

### Safeguards
- **Deduplication**: Normalize `inci_name` to uppercase before upsert; check existing `ingredient_id` and `inci_name` (`unique=True`) to avoid duplicate rows.
- **No Unverified Claims**: Keep `Cosmetic Formulation Role Only` / `Regulatory Consensus` distinct from `Strong Clinical Evidence` for excipients (`Carbomer`, `Sodium Hydroxide`, `Distarch Phosphate`).
- **Dangling Synonym Guard**: Never emit `VERIFIED_SYNONYM` when `matched_ingredient_id` is `None`.

---

## 8. Conclusion

1. **How many ingredients are already covered?** **0 of the 10** audited `UNKNOWN` ingredients are in the active backend `ingredients` table (`dev_skinwise.db` has **13** total monographs; **1** of the 10 — `Dimethicone` — exists in legacy `js/data/ingredients.js`).
2. **How many genuinely need to be added?** **All 10** need to be added to the active `ingredients` table (**1** can be ported & verified from `js/data/ingredients.js`, and **9** are completely new monographs).
3. **How many need synonym or matching improvements?** **2** (`Persea Gratissima Oil` / `"avocado oil"` and `Vitis Vinifera Seed Oil` / `"grape seed oil"`), plus unifying `SYNONYM_MAP`/`KNOWN_SYNONYMS` and fixing the dangling-synonym bug in `confidence.py` (which also affects `AQUA`, `ASCORBIC ACID`, and `TOCOPHEROL`).
4. **Safest next implementation step:** First fix the dangling-synonym guard in `confidence.py` and unify `KNOWN_SYNONYMS`, then add idempotent monograph upserts (including `AQUA`, `DIMETHICONE`, and the remaining 9 NIVEA ingredients with EU CosIng / CIR provenance) in `init_db.py`, followed by regression tests verifying zero `VERIFIED_SYNONYM` responses with `matched_ingredient_id=None`.
