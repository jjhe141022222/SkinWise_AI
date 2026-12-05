# SkinWise AI — Formula Analysis Engine

**Location:** `backend_api/app/services/formula/`

## Pipeline
1. **INCI Parsing (`inci_parser.py`):** Splits lists preserving original order, hyphenated compounds, numeric locants (`1,2-Hexanediol`), parentheses, duplicates, and unknown tokens without altering user input.
2. **Normalization & Provenance (`formula_normalizer.py`):** Distinguishes `ocr_extracted_text`, `corrected_text`, `matched_ingredient_id`, and `verification_status`.
3. **Controlled Interaction Rules (`ingredient_interactions.py`):** Distinguishes chemical/pH incompatibility, formulation context dependency, and cumulative irritation risk (e.g., multiple exfoliants or retinoid + exfoliant, fragrance vs. user-reported fragrance sensitivity) without blanket warnings.
4. **Personalization (`formula_explainer.py`):** Connects to Phase 5 `SkinProfile` using transparent phrasing (`"Relevan dengan prioritas hidrasi Anda"`, `"Perlu diperhatikan karena Anda melaporkan sensitivitas terhadap..."`, `"Kecocokan belum dapat ditentukan karena informasi konsentrasi tidak tersedia"`).
