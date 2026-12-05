from typing import Any, Dict, List, Set

from app.services.ingredients.ingredient_normalizer import normalize_inci_name
from app.services.routines.safety.safety_constants import make_finding

EXFOLIANT_TOKENS = {
    "SALICYLIC ACID",
    "GLYCOLIC ACID",
    "LACTIC ACID",
    "MANDELIC ACID",
    "GLUCONOLACTONE",
    "BETAINE SALICYLATE",
}
RETINOID_TOKENS = {"RETINOL", "RETINAL", "RETINYL PALMITATE", "ADAPALENE"}


def check_ingredient_conflicts(
    product_entries: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    """
    Evaluate whole-routine ingredient co-occurrence across AM/PM products.
    Distinguishes cumulative irritation, formulation-dependent context, and missing data.
    """
    findings: List[Dict[str, Any]] = []

    exfoliant_products: List[str] = []
    exfoliant_ings: Set[str] = set()
    retinoid_products: List[str] = []
    retinoid_ings: Set[str] = set()
    has_niacinamide = False
    has_ascorbic = False
    niacinamide_products: List[str] = []
    ascorbic_products: List[str] = []
    insufficient_products: List[str] = []

    for entry in product_entries:
        pname = entry["product_name"]
        tokens = [normalize_inci_name(t) for t in entry.get("inci_tokens", []) if t]
        if len(tokens) <= 1:
            insufficient_products.append(pname)

        tset = set(tokens)
        exf = tset.intersection(EXFOLIANT_TOKENS)
        if exf:
            exfoliant_products.append(f"{pname} ({entry.get('routine_period', 'AM')})")
            exfoliant_ings.update(exf)

        ret = tset.intersection(RETINOID_TOKENS)
        if ret:
            retinoid_products.append(f"{pname} ({entry.get('routine_period', 'PM')})")
            retinoid_ings.update(ret)

        if "NIACINAMIDE" in tset:
            has_niacinamide = True
            niacinamide_products.append(pname)
        if "ASCORBIC ACID" in tset:
            has_ascorbic = True
            ascorbic_products.append(pname)

    if len(exfoliant_products) >= 2:
        findings.append(
            make_finding(
                rule_id="conflict_multiple_exfoliants",
                severity="WARNING",
                affected_products=exfoliant_products,
                affected_ingredients=sorted(exfoliant_ings),
                explanation=(
                    "Terdapat lebih dari satu produk eksfolian dalam rutinitas. Penggunaan beberapa agen "
                    "eksfolian dapat meningkatkan risiko kekeringan, perih, atau iritasi kumulatif."
                ),
                evidence_status="Cumulative irritation potential (concentration & pH dependent)",
                recommended_action=(
                    "Pertimbangkan menggunakan hanya satu produk eksfolian atau menjadwalkannya di hari terpisah."
                ),
            )
        )

    if len(retinoid_products) >= 2:
        findings.append(
            make_finding(
                rule_id="conflict_multiple_retinoids",
                severity="WARNING",
                affected_products=retinoid_products,
                affected_ingredients=sorted(retinoid_ings),
                explanation=(
                    "Terdapat lebih dari satu produk mengandung retinoid dalam rutinitas Anda, yang "
                    "dapat meningkatkan potensi iritasi kumulatif pada skin barrier."
                ),
                evidence_status="Cumulative retinoid irritation risk",
                recommended_action="Gunakan cukup satu produk retinoid dalam satu periode rutinitas.",
            )
        )

    if exfoliant_products and retinoid_products:
        findings.append(
            make_finding(
                rule_id="caution_retinoid_plus_exfoliant",
                severity="CAUTION",
                affected_products=sorted(set(retinoid_products + exfoliant_products)),
                affected_ingredients=sorted(retinoid_ings.union(exfoliant_ings)),
                explanation=(
                    "Rutinitas mengandung kombinasi retinoid dan bahan eksfolian. Kedua bahan ini tidak "
                    "selalu inkompatibel secara kimia, namun pemakaian berdekatan dapat memicu iritasi "
                    "terutama bila konsentrasi dan toleransi kulit belum diketahui."
                ),
                evidence_status="Formulation & tolerance dependent",
                recommended_action=(
                    "Gunakan pada malam yang berbeda atau selang-seling, serta pantau respons kulit."
                ),
            )
        )

    if has_niacinamide and has_ascorbic:
        findings.append(
            make_finding(
                rule_id="info_niacinamide_ascorbic_context",
                severity="INFO",
                affected_products=sorted(set(niacinamide_products + ascorbic_products)),
                affected_ingredients=["NIACINAMIDE", "ASCORBIC ACID"],
                explanation=(
                    "Rutinitas mengandung Niacinamide dan Ascorbic Acid. Keduanya tidak otomatis "
                    "inkompatibel pada formulasi modern; konversi signifikan umumnya hanya terjadi "
                    "pada kondisi panas ekstrem dan pH sangat rendah berkepanjangan."
                ),
                evidence_status="Formulation-dependent context (not proven incompatible)",
                recommended_action=(
                    "Umumnya dapat digunakan terpisah (mis. pagi dan malam) atau sesuai petunjuk kemasan."
                ),
            )
        )

    if insufficient_products:
        findings.append(
            make_finding(
                rule_id="data_insufficient_inci",
                severity="REVIEW_REQUIRED",
                affected_products=insufficient_products,
                affected_ingredients=[],
                explanation=(
                    "Satu atau lebih produk memiliki daftar komposisi INCI yang tidak lengkap (<= 1 token), "
                    "sehingga pemeriksaan interaksi bahan aktif belum dapat dipastikan."
                ),
                evidence_status="Insufficient formulation data",
                recommended_action="Lengkapi daftar INCI produk melalui scanner atau input manual untuk analisis penuh.",
            )
        )

    return findings
