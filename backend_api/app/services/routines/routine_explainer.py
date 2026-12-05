from typing import Any, Dict, List
from app.models.tables import SkinProfile


def build_routine_explanation(
    profile: SkinProfile,
    am_steps: List[Dict[str, Any]],
    pm_steps: List[Dict[str, Any]],
    safety_findings: List[Dict[str, Any]],
    missing_notes: List[str],
) -> Dict[str, Any]:
    concerns = profile.main_concerns_json or []
    goals = profile.skincare_goals_json or []
    cautions = profile.ingredient_cautions_json or []

    return {
        "why_generated": (
            f"Rutinitas AM & PM ini disusun berdasarkan profil kulit '{profile.primary_skin_type}' "
            "serta relevansi bahan dari modul Ingredient Intelligence dan Recommendation Engine."
        ),
        "considered_profile_characteristics": {
            "primary_skin_type": profile.primary_skin_type,
            "secondary_characteristics": profile.secondary_characteristics_json or [],
            "main_concerns": concerns,
            "skincare_goals": goals,
            "reported_cautions": cautions,
        },
        "supported_goals": goals or ["Dukungan perawatan kulit dasar dan skin barrier"],
        "am_step_count": len(am_steps),
        "pm_step_count": len(pm_steps),
        "safety_summary": (
            f"Ditemukan {len(safety_findings)} catatan pemeriksaan keamanan rutinitas."
            if safety_findings
            else "Tidak ada catatan konflik bahan utama yang terdeteksi dari data yang tersedia."
        ),
        "missing_information": missing_notes,
        "guideline_note": (
            "Urutan dan frekuensi adalah panduan awal berbasis data produk yang tersedia, bukan diagnosis medis."
        ),
    }
