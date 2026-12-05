from typing import Any, Dict, List, Optional

from app.models.tables import SkinProfile
from app.services.ingredients.ingredient_normalizer import normalize_inci_name
from app.services.routines.safety.safety_constants import make_finding


SENSITIVITY_SYNONYMS = {
    "fragrance": {"PARFUM", "FRAGRANCE", "LINALOOL", "LIMONENE", "CITRONELLOL"},
    "parfum": {"PARFUM", "FRAGRANCE"},
    "alcohol": {"ALCOHOL DENAT.", "SD ALCOHOL 40-B"},
    "glycolic": {"GLYCOLIC ACID"},
    "salicylic": {"SALICYLIC ACID"},
    "retinol": {"RETINOL", "RETINAL"},
}


def check_user_sensitivities(
    product_entries: List[Dict[str, Any]],
    skin_profile: Optional[SkinProfile],
) -> List[Dict[str, Any]]:
    if not skin_profile:
        return []

    cautions = [str(c).strip().lower() for c in (skin_profile.ingredient_cautions_json or []) if c]
    if not cautions:
        return []

    findings: List[Dict[str, Any]] = []
    for entry in product_entries:
        pname = entry["product_name"]
        tokens = [normalize_inci_name(t) for t in entry.get("inci_tokens", []) if t]
        matched_ings: List[str] = []
        matched_cautions: List[str] = []

        for caution in cautions:
            for key, target_tokens in SENSITIVITY_SYNONYMS.items():
                if key in caution:
                    hits = [t for t in tokens if t in target_tokens]
                    if hits:
                        matched_ings.extend(hits)
                        matched_cautions.append(caution)
            for t in tokens:
                if caution in t.lower() and t not in matched_ings:
                    matched_ings.append(t)
                    matched_cautions.append(caution)

        if matched_ings:
            unique_ings = sorted(set(matched_ings))
            findings.append(
                make_finding(
                    rule_id="sensitivity_profile_match",
                    severity="CAUTION",
                    affected_products=[pname],
                    affected_ingredients=unique_ings,
                    explanation=(
                        f"Produk {pname} mengandung {', '.join(unique_ings)}, yang beririsan dengan "
                        f"catatan sensitivitas yang Anda laporkan ({', '.join(sorted(set(matched_cautions)))}). "
                        "Ini merupakan catatan kehati-hatian, bukan diagnosis alergi klinis."
                    ),
                    evidence_status="User-reported sensitivity match (Phase 5 SkinProfile)",
                    recommended_action=(
                        "Lakukan uji tempel (patch test) terlebih dahulu atau ganti dengan alternatif bebas bahan tersebut."
                    ),
                )
            )
    return findings
