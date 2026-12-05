from typing import Any, Dict, List, Optional
from app.models.tables import SkinProfile


def generate_personalized_insights(
    findings: List[Dict[str, Any]],
    skin_profile: Optional[SkinProfile],
    inference_status: str,
) -> List[Dict[str, Any]]:
    """
    Synthesize personalized insights clearly distinguishing:
    - Image-observable model predictions (when provider configured & confident)
    - Questionnaire-derived SkinProfile traits (Phase 5)
    """
    insights: List[Dict[str, Any]] = []

    for f in findings:
        insights.append(
            {
                "concern": f["concern_key"].replace("_", " ").title(),
                "observation": f["explanation"],
                "observation_source": f.get("observation_source", "image_model"),
                "confidence_or_evidence_status": (
                    f"Image model confidence {round((f.get('confidence_score') or 0) * 100)}% (non-diagnostic)"
                ),
                "explanation": f["explanation"],
                "suggested_approach": f["suggested_approach"],
                "limitations": f.get("limitations") or "2D visual estimate only; lighting/pose dependent.",
            }
        )

    if skin_profile is not None:
        concerns = skin_profile.main_concerns_json or []
        goals = skin_profile.skincare_goals_json or []
        cautions = skin_profile.ingredient_cautions_json or []

        insights.append(
            {
                "concern": f"Skin Profile ({skin_profile.primary_skin_type})",
                "observation": (
                    f"Self-reported skin type: {skin_profile.primary_skin_type}; "
                    f"concerns: {', '.join(concerns) if concerns else 'none specified'}."
                ),
                "observation_source": "questionnaire",
                "confidence_or_evidence_status": "User-reported Phase 5 SkinProfile",
                "explanation": (
                    f"Personalized skincare priorities focus on {', '.join(goals) if goals else 'balanced barrier care'}."
                ),
                "suggested_approach": (
                    "Use gentle, non-stripping steps aligned with your reported sensitivity"
                    + (f" while avoiding {', '.join(cautions)}." if cautions else ".")
                ),
                "limitations": (
                    "Questionnaire-derived self-report; not a clinical diagnosis."
                    + (" Image concern inference unavailable; using questionnaire profile." if inference_status == "inference_unavailable" else "")
                ),
            }
        )
    elif not insights:
        insights.append(
            {
                "concern": "Insufficient Profile & Inference Context",
                "observation": "No completed Phase 5 SkinProfile or active image concern inference is available.",
                "observation_source": "system_notice",
                "confidence_or_evidence_status": "Unavailable",
                "explanation": "Complete the Phase 5 Skin Assessment questionnaire to unlock personalized insights and catalog recommendations.",
                "suggested_approach": "Complete the Skin Assessment before building a targeted routine.",
                "limitations": "No diagnostic or fabricated estimates generated.",
            }
        )

    return insights
