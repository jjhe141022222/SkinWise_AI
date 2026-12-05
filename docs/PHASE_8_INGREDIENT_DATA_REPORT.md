# Phase 8 Ingredient Data Report

## 1. Measured Ingredient Database Coverage (`backend_api/dev_skinwise.db`)
- **Total Ingredient Monographs (`ingredients`)**: **40** (expanded idempotently from 13)
- **Product-to-Ingredient Links (`product_ingredients`)**: **187** total tokens, **184** linked to verified monographs (**98.4%**)
- **Synonym Registry (`KNOWN_SYNONYMS`)**: **24** canonical mappings in `backend_api/app/services/ingredients/ingredient_normalizer.py` (including `"avocado oil"` -> `PERSEA GRATISSIMA OIL` and `"grape seed oil"` / `"grapeseed oil"` -> `VITIS VINIFERA SEED OIL`).

## 2. Enrichment & Integrity Safeguards
- All 10 previously audited `UNKNOWN` NIVEA ingredients (`C15-19 ALKANE`, `DISTARCH PHOSPHATE`, `DIMETHICONE`, `GLYCERYL STEARATE CITRATE`, `ISOPROPYL PALMITATE`, `CARBOMER`, `CETEARYL ALCOHOL`, `SODIUM HYDROXIDE`, `PERSEA GRATISSIMA OIL`, `VITIS VINIFERA SEED OIL`) plus core actives/bases (`AQUA`, `ASCORBIC ACID`, `TOCOPHEROL`, `BUTYROSPERMUM PARKII BUTTER`, `GLYCOLIC ACID`, `CERAMIDE AP`, `CERAMIDE EOP`, `CHOLESTEROL`, `ALLANTOIN`, `MADECASSOSIDE`, `BETAINE SALICYLATE`, `1,2-HEXANEDIOL`, etc.) are now seeded idempotently.
- Corrected `PARFUM` and `ALCOHOL DENAT.` `evidence_level` labels to `Regulatory Consensus (Safety/Allergen)` / `Regulatory Consensus (Formulation Role)`.
- Phase 4A safeguards remain intact: unresolved tokens remain `UNKNOWN` (`matched_ingredient_id=None`), never fabricated.
