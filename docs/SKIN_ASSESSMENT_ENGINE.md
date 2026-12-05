# SkinWise AI — Skin Assessment & Profile Generation Methodology

**Questionnaire Version:** `2026.1`  
**Profile Engine Version:** `rule-engine-v1` (Deterministic, Non-Diagnostic)

---

## 1. Epistemic & Clinical Boundary
- Questionnaire answers capture **user-reported skin characteristics, concerns, goals, and habits**.
- Generated profiles represent **skincare care priorities** ("Berdasarkan jawaban Anda", "Karakteristik kulit yang dilaporkan", "Prioritas perawatan kulit"), **never a medical diagnosis**.
- Optional facial image uploads execute **OpenCV image quality validation only** (resolution, blur, brightness, contrast). SkinWise AI does **not** fabricate acne lesion counts, pigmentation percentages, wrinkle depth, or race/ethnicity attributes from unvalidated image models.

---

## 2. Deterministic Profile Generation Rules (`rule-engine-v1`)
1. **Primary Skin Type Resolution:**
   - Uses user-selected skin type (`Normal`, `Dry`, `Oily`, `Combination`, `Sensitive`, or `Uncertain`).
   - If the user selects `Uncertain` ("Belum yakin"), derives a provisional care tendency from reported oiliness + post-wash tightness + sensitivity and marks `"Perlu evaluasi lebih lanjut"`.
2. **Skincare Priorities & Recommended Focus:**
   - Maps selected concerns (`Dryness and dehydration`, `Skin sensitivity`, `Acne and breakouts`, `Dark spots and hyperpigmentation`, etc.) and sun-exposure/sunscreen habits into ranked care priorities, recording the exact answer(s) that triggered each priority in `profile_explanation`.
3. **Ingredient Caution List:**
   - Maps self-reported sensitivities and product reaction notes (e.g., Synthetic Fragrance, Alcohol Denat., Essential Oils, High-strength AHAs/BHAs, Retinoids) into non-diagnostic caution flags without inferring medical allergies.
