from typing import Any, Dict, List

QUESTIONNAIRE_VERSION = "2026.1"

SKIN_TYPE_OPTIONS = [
    {"value": "Normal", "label": "Normal", "description": "Seimbang, tidak terlalu berminyak atau kering."},
    {"value": "Dry", "label": "Kering (Dry)", "description": "Sering terasa kencang, kasar, atau mudah mengelupas."},
    {"value": "Oily", "label": "Berminyak (Oily)", "description": "Kilap berlebih di seluruh wajah beberapa jam setelah mencuci muka."},
    {"value": "Combination", "label": "Kombinasi (Combination)", "description": "T-zone cenderung berminyak, area pipi normal atau kering."},
    {"value": "Sensitive", "label": "Sensitif (Sensitive)", "description": "Mudah perih, memerah, atau bereaksi terhadap produk tertentu."},
    {"value": "Uncertain", "label": "Belum Yakin / Tidak Tahu", "description": "Tidak yakin jenis kulit Anda; sistem akan memperkirakan dari kebiasaan & sensasi kulit."},
]

CONCERN_OPTIONS = [
    "Acne and breakouts",
    "Blackheads and whiteheads",
    "Excessive oiliness",
    "Dryness and dehydration",
    "Uneven skin tone",
    "Dark spots and hyperpigmentation",
    "Redness",
    "Visible pores",
    "Rough texture",
    "Fine lines",
    "Dullness",
    "Skin sensitivity",
]

GOAL_OPTIONS = [
    "Maintain healthy skin",
    "Improve hydration",
    "Manage excess oil",
    "Reduce the appearance of blemishes",
    "Improve skin texture",
    "Improve the appearance of uneven skin tone",
    "Support skin barrier care",
    "Maintain a consistent skincare routine",
]

SENSITIVITY_OPTIONS = [
    "Synthetic Fragrance / Parfum",
    "Alcohol Denat.",
    "Essential Oils",
    "High-Strength AHA / BHA",
    "Retinoids / Retinol",
    "Sodium Lauryl Sulfate (SLS)",
]

QUESTIONNAIRE_SCHEMA: Dict[str, Any] = {
    "version": QUESTIONNAIRE_VERSION,
    "disclaimer": (
        "Pertanyaan ini mengumpulkan informasi karakteristik kulit yang Anda laporkan, "
        "bukan alat diagnosis medis."
    ),
    "steps": [
        {
            "step": 1,
            "id": "skin_characteristics",
            "title": "Karakteristik Dasar Kulit",
            "required": True,
            "questions": [
                {
                    "key": "selected_skin_type",
                    "type": "single_choice",
                    "required": True,
                    "label": "Bagaimana Anda menggambarkan jenis kulit utama Anda?",
                    "options": SKIN_TYPE_OPTIONS,
                },
                {
                    "key": "oiliness",
                    "type": "single_choice",
                    "required": True,
                    "label": "Tingkat minyak permukaan di siang hari",
                    "options": ["Low", "Balanced", "High", "Uncertain"],
                },
                {
                    "key": "dryness_tightness",
                    "type": "single_choice",
                    "required": True,
                    "label": "Rasa tertarik atau kering setelah mencuci muka",
                    "options": ["None", "Mild", "Frequent", "Uncertain"],
                },
                {
                    "key": "reported_sensitivity",
                    "type": "single_choice",
                    "required": True,
                    "label": "Seberapa mudah kulit terasa perih atau memerah?",
                    "options": ["Low", "Moderate", "High", "Uncertain"],
                },
            ],
        },
        {
            "step": 2,
            "id": "skin_concerns",
            "title": "Keluhan & Fokus Kulit",
            "required": True,
            "questions": [
                {
                    "key": "concerns",
                    "type": "multiple_choice",
                    "required": True,
                    "label": "Pilih keluhan tampilan kulit yang paling ingin diperhatikan:",
                    "options": CONCERN_OPTIONS,
                }
            ],
        },
        {
            "step": 3,
            "id": "skin_goals",
            "title": "Tujuan Perawatan Kulit",
            "required": True,
            "questions": [
                {
                    "key": "goals",
                    "type": "multiple_choice",
                    "required": True,
                    "label": "Pilih tujuan utama perawatan skincare Anda:",
                    "options": GOAL_OPTIONS,
                }
            ],
        },
        {
            "step": 4,
            "id": "skincare_habits",
            "title": "Kebiasaan & Rutinitas Saat Ini (Opsional)",
            "required": False,
            "questions": [
                {"key": "current_routine", "type": "single_choice", "required": False, "options": ["None", "Basic (Cleanser + Moisturizer/SPF)", "Multi-step"]},
                {"key": "sunscreen_frequency", "type": "single_choice", "required": False, "options": ["Daily", "Sometimes", "Rarely / Never"]},
                {"key": "sun_exposure", "type": "single_choice", "required": False, "options": ["Low (Mostly indoors)", "Moderate", "High (Outdoor)"]},
            ],
        },
        {
            "step": 5,
            "id": "ingredient_sensitivities",
            "title": "Sensitivitas Bahan & Riwayat Reaksi (Opsional)",
            "required": False,
            "questions": [
                {"key": "sensitivities", "type": "multiple_choice", "required": False, "options": SENSITIVITY_OPTIONS},
                {"key": "reaction_history", "type": "multiple_choice", "required": False, "options": []},
            ],
        },
        {
            "step": 6,
            "id": "review",
            "title": "Tinjauan & Konfirmasi",
            "required": True,
            "questions": [],
        },
    ],
}


def validate_complete_answers(answers: Dict[str, Any]) -> List[str]:
    errors: List[str] = []
    valid_types = {o["value"] for o in SKIN_TYPE_OPTIONS}
    sel_type = answers.get("selected_skin_type")
    if sel_type not in valid_types:
        errors.append("selected_skin_type must be one of Normal, Dry, Oily, Combination, Sensitive, or Uncertain.")
    if answers.get("oiliness") not in {"Low", "Balanced", "High", "Uncertain"}:
        errors.append("oiliness is required.")
    if answers.get("dryness_tightness") not in {"None", "Mild", "Frequent", "Uncertain"}:
        errors.append("dryness_tightness is required.")
    if answers.get("reported_sensitivity") not in {"Low", "Moderate", "High", "Uncertain"}:
        errors.append("reported_sensitivity is required.")

    concerns = answers.get("concerns") or []
    if not isinstance(concerns, list) or len(concerns) == 0:
        errors.append("At least one skin concern must be selected.")
    else:
        invalid_c = [c for c in concerns if c not in CONCERN_OPTIONS]
        if invalid_c:
            errors.append(f"Unsupported concern option(s): {invalid_c}")

    goals = answers.get("goals") or []
    if not isinstance(goals, list) or len(goals) == 0:
        errors.append("At least one skincare goal must be selected.")
    else:
        invalid_g = [g for g in goals if g not in GOAL_OPTIONS]
        if invalid_g:
            errors.append(f"Unsupported goal option(s): {invalid_g}")

    return errors
