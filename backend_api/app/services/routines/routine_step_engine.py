from typing import Any, Dict, List, Optional

ROUTINE_CATEGORIES = [
    "Cleanser",
    "Toner",
    "Essence",
    "Serum",
    "Treatment",
    "Eye Care",
    "Moisturizer",
    "Sunscreen",
    "Facial Oil",
    "Sleeping Mask",
    "Exfoliant",
    "Other",
]

DEFAULT_LAYER_PRIORITY: Dict[str, int] = {
    "Cleanser": 10,
    "Toner": 20,
    "Essence": 30,
    "Exfoliant": 40,
    "Treatment": 50,
    "Serum": 60,
    "Eye Care": 70,
    "Moisturizer": 80,
    "Facial Oil": 90,
    "Sleeping Mask": 95,
    "Sunscreen": 100,
    "Other": 85,
}

LAYER_EXPLANATIONS_ID: Dict[str, str] = {
    "Cleanser": "Langkah pembersihan awal untuk mengangkat kotoran dan minyak berlebih sebelum produk perawatan.",
    "Toner": "Digunakan setelah pembersihan untuk menyegarkan kulit dan membantu hidrasi awal.",
    "Essence": "Lapisan hidrasi ringan sebelum serum atau pelembap.",
    "Exfoliant": "Diaplikasikan pada kulit bersih sebelum pelembap; perhatikan frekuensi pemakaian.",
    "Treatment": "Langkah bahan aktif terarah; diurutkan sebelum pelembap agar kontak dengan kulit optimal.",
    "Serum": "Konsentrat perawatan yang umum digunakan sebelum pelembap.",
    "Eye Care": "Area sekitar mata sebelum penguncian dengan pelembap atau sunscreen.",
    "Moisturizer": "Membantu mengunci hidrasi dan mendukung fungsi skin barrier.",
    "Facial Oil": "Langkah emolien/oklusif ringan setelah atau bersama pelembap.",
    "Sleeping Mask": "Lapisan penutup malam hari setelah pelembap.",
    "Sunscreen": "Langkah terakhir rutinitas pagi untuk perlindungan UV sebelum aktivitas.",
    "Other": "Urutan dapat disesuaikan dengan petunjuk kemasan produk.",
}


def compute_layer_priority(category: str, estimated_ph_window: Optional[str] = None) -> int:
    base = DEFAULT_LAYER_PRIORITY.get(category, 85)
    # Low-pH exfoliants/treatments generally precede higher-pH hydrating layers when used in same period
    if estimated_ph_window and any(x in estimated_ph_window for x in ("3.", "4.0")) and category in {"Treatment", "Serum"}:
        return min(base, 45)
    return base


def explain_step_position(category: str, has_instructions: bool) -> Dict[str, str]:
    base_reason = LAYER_EXPLANATIONS_ID.get(category, LAYER_EXPLANATIONS_ID["Other"])
    if not has_instructions:
        return {
            "layering_reason": (
                f"{base_reason} (Panduan urutan praktis — instruksi spesifik produsen tidak tersedia di database)."
            ),
            "instructions_status": "unknown",
        }
    return {
        "layering_reason": f"{base_reason} (Urutan ini merupakan panduan praktis, bukan jaminan peningkatan efikasi).",
        "instructions_status": "available",
    }


def evaluate_manual_order_warnings(steps: List[Dict[str, Any]]) -> List[str]:
    warnings: List[str] = []
    by_period: Dict[str, List[Dict[str, Any]]] = {"AM": [], "PM": []}
    for s in steps:
        by_period.setdefault(s.get("routine_period", "AM"), []).append(s)

    for period, psteps in by_period.items():
        ordered = sorted(psteps, key=lambda x: x.get("step_order", 0))
        cats = [x.get("category") for x in ordered]
        if "Cleanser" in cats and cats.index("Cleanser") > 0:
            warnings.append(
                f"[{period}] Cleanser ditempatkan setelah produk lain; umumnya pembersih digunakan di langkah pertama."
            )
        if period == "AM" and "Sunscreen" in cats and cats.index("Sunscreen") < len(cats) - 1:
            warnings.append(
                "[AM] Sunscreen ditempatkan sebelum langkah lain; umumnya sunscreen diaplikasikan paling akhir di pagi hari."
            )
    return warnings
