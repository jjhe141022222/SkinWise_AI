from typing import Any, Dict, List, Optional, Set
from app.models.tables import SkinProfile


EXFOLIANT_NAMES = {
    "SALICYLIC ACID", "GLYCOLIC ACID", "LACTIC ACID", "MANDELIC ACID", "GLUCONOLACTONE", "BETAINE SALICYLATE"
}
RETINOID_NAMES = {"RETINOL", "RETINAL", "RETINYL PALMITATE", "ADAPALENE"}
FRAGRANCE_NAMES = {"PARFUM", "FRAGRANCE", "LINALOOL", "LIMONENE"}


def evaluate_formula_interactions(
    normalized_incis: List[str],
    skin_profile: Optional[SkinProfile] = None,
) -> List[Dict[str, Any]]:
    """
    Controlled interaction analysis distinguishing:
    - chemical/pH incompatibility
    - formulation context dependency
    - cumulative irritation potential
    - supported synergy
    Never marks every active combination as incompatible.
    """
    inci_set: Set[str] = set(normalized_incis)
    findings: List[Dict[str, Any]] = []

    present_exfoliants = sorted(inci_set.intersection(EXFOLIANT_NAMES))
    present_retinoids = sorted(inci_set.intersection(RETINOID_NAMES))

    if len(present_exfoliants) >= 2:
        findings.append({
            "classification": "potential_irritation",
            "ingredients": present_exfoliants,
            "summary": "Mengandung lebih dari satu bahan eksfolian dalam satu formulasi.",
            "detail": "Kombinasi beberapa eksfolian dapat meningkatkan risiko kekeringan atau iritasi tergantung konsentrasi dan pH akhir produk yang tidak tercantum di label.",
        })

    if present_exfoliants and present_retinoids:
        findings.append({
            "classification": "context_dependent_formulation",
            "ingredients": present_retinoids + present_exfoliants,
            "summary": "Mengandung retinoid dan agen eksfolian dalam satu komposisi.",
            "detail": "Kecocokan belum dapat ditentukan secara pasti tanpa data pH, sistem enkapsulasi, dan konsentrasi. Pada kulit sensitif, kombinasi ini berisiko menimbulkan iritasi kumulatif.",
        })

    if "NIACINAMIDE" in inci_set and "ASCORBIC ACID" in inci_set:
        findings.append({
            "classification": "context_dependent_formulation",
            "ingredients": ["NIACINAMIDE", "ASCORBIC ACID"],
            "summary": "Pertimbangan pH & stabilitas formulasi (Niacinamide + Ascorbic Acid).",
            "detail": "Tidak otomatis tidak kompatibel; konversi menjadi asam nikotinat umumnya memerlukan paparan panas/pH sangat rendah berkepanjangan, tergantung sistem formulasi pabrik.",
        })

    if "NIACINAMIDE" in inci_set and "CERAMIDE NP" in inci_set:
        findings.append({
            "classification": "supported_synergy",
            "ingredients": ["NIACINAMIDE", "CERAMIDE NP"],
            "summary": "Sinergi pendukung skin barrier (Niacinamide + Ceramide NP).",
            "detail": "Niacinamide mendukung sintesis lipid endogen sementara Ceramide NP melengkapi matriks lipid stratum corneum.",
        })

    # User-reported sensitivity check (never treated as diagnosed allergy)
    if skin_profile is not None:
        cautions = " ".join(skin_profile.ingredient_cautions_json or []).lower()
        if ("fragrance" in cautions or "parfum" in cautions) and inci_set.intersection(FRAGRANCE_NAMES):
            findings.append({
                "classification": "user_sensitivity_caution",
                "ingredients": sorted(inci_set.intersection(FRAGRANCE_NAMES)),
                "summary": "Perlu diperhatikan karena Anda melaporkan sensitivitas terhadap Fragrance / Parfum.",
                "detail": "Produk mengandung komponen pewangi; pertimbangkan patch test atau pilih alternatif bebas pewangi.",
            })
        if "alcohol" in cautions and "ALCOHOL DENAT." in inci_set:
            findings.append({
                "classification": "user_sensitivity_caution",
                "ingredients": ["ALCOHOL DENAT."],
                "summary": "Perlu diperhatikan karena Anda melaporkan sensitivitas terhadap Alcohol Denat.",
                "detail": "Toleransi bergantung pada konsentrasi aktual dan keseimbangan emolien dalam formulasi.",
            })

    return findings
