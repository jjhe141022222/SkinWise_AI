# SkinWise AI — Ingredient Intelligence Engine

**Location:** `backend_api/app/services/ingredients/`

## Core Principles
1. **Multi-Category Classification:** Ingredients may belong to multiple cosmetic functional categories (`Humectants`, `Emollients`, `Occlusives`, `Surfactants`, `Preservatives`, `Antioxidants`, `Exfoliants`, `Skin-conditioning agents`, `Skin-soothing agents`, `UV filters`, `Fragrances`, `Colorants`, `Thickeners`, `pH adjusters`, `Chelating agents`, `Emulsifiers`).
2. **Provenance & Epistemic Separation:** Every claim distinguishes regulatory function (EU CosIng), scientific literature (with study type: `in vitro`, `in vivo`, `clinical`, `observational`, `review`), database-derived properties, and unavailable fields.
3. **No Fabrication:** Unknown tokens remain `UNKNOWN`; missing concentrations, pH windows, or clinical outcomes are returned explicitly as unavailable.
