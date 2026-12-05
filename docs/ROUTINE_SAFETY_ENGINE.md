# Routine Safety & Frequency Validation Engine

## 1. Whole-Routine Safety Inspection (`backend_api/app/services/routines/safety/`)
Evaluates the entire routine holistically across four specialized checkers:
1. `ingredient_conflict_checker.py`:
   - Multiple exfoliating products (`Salicylic Acid`, `Glycolic Acid`, `Lactic Acid`, `Mandelic Acid`, `Gluconolactone`).
   - Multiple retinoid-containing products (`Retinol`, `Retinal`, `Retinyl Palmitate`, `Adapalene`).
   - Combined retinoid + exfoliant exposure in the same period or same day.
   - Formulation-dependent context (e.g., `Niacinamide` + `Ascorbic Acid`) explicitly distinguished from proven incompatibility.
2. `sensitivity_checker.py`:
   - Compares product INCI tokens against Phase 5 `SkinProfile.ingredient_cautions_json` and self-reported sensitivities (e.g., `PARFUM`, `ALCOHOL DENAT.`).
   - Never treats self-reported sensitivity as a clinically diagnosed allergy.
3. `irritation_risk_checker.py`:
   - Evaluates cumulative active load across AM/PM steps and flags missing/insufficient INCI data (`insufficient_formulation_data`).
4. `frequency_validator.py`:
   - Supports `Daily`, `Every morning`, `Every evening`, `2 times per week`, `3 times per week`, `Every other day`, and `Custom schedule` (with `days_of_week` / `rest_days`).
   - Flags daily usage of strong exfoliants or retinoids with conservative guidance while allowing user configuration.

## 2. Severity Levels & Mandatory Structure
Severities: `INFO`, `CAUTION`, `WARNING`, `REVIEW_REQUIRED`.
Every finding includes: `rule_id`, `severity`, `affected_products`, `affected_ingredients`, `explanation`, `evidence_status`, and `recommended_action`.

## 3. Mandatory Disclaimer
> "Analisis rutinitas ini merupakan panduan berbasis informasi produk dan karakteristik kulit yang Anda laporkan, bukan diagnosis medis. Hentikan penggunaan produk jika muncul reaksi yang mengkhawatirkan dan konsultasikan dengan tenaga kesehatan bila diperlukan."
