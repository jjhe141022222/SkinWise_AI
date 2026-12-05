from typing import Any, Dict, List


PROFILE_ENGINE_VERSION = "rule-engine-v1"


def generate_explainable_profile(answers: Dict[str, Any]) -> Dict[str, Any]:
    """
    Deterministic, transparent skin-care profile generator derived strictly from user-reported answers.
    Never claims clinical/medical diagnosis.
    """
    selected_type = answers.get("selected_skin_type") or "Uncertain"
    oiliness = answers.get("oiliness") or "Uncertain"
    dryness = answers.get("dryness_tightness") or "Uncertain"
    sensitivity = answers.get("reported_sensitivity") or "Uncertain"
    concerns: List[str] = list(answers.get("concerns") or [])
    goals: List[str] = list(answers.get("goals") or [])
    habits: Dict[str, Any] = dict(answers.get("habits") or {})
    sensitivities: List[str] = list(answers.get("sensitivities") or [])
    reaction_history: List[str] = list(answers.get("reaction_history") or [])

    explanations: List[Dict[str, Any]] = []
    secondary: List[str] = []
    priorities: List[str] = []
    focus: List[str] = []
    cautions: List[str] = []

    # 1. Primary skin type derivation (never force certainty when user selects Uncertain)
    if selected_type != "Uncertain":
        primary_type = selected_type
        explanations.append({
            "conclusion": f"Tipe kulit utama: {primary_type}",
            "based_on": f"Pilihan langsung Anda pada langkah Karakteristik Dasar Kulit ({selected_type}).",
            "note": "Karakteristik kulit yang dilaporkan — bukan diagnosis klinis.",
        })
    else:
        if oiliness == "High" and dryness in ("None", "Uncertain"):
            primary_type = "Oily (Perlu evaluasi lebih lanjut)"
        elif dryness == "Frequent" and oiliness in ("Low", "Uncertain"):
            primary_type = "Dry (Perlu evaluasi lebih lanjut)"
        elif oiliness == "High" and dryness in ("Mild", "Frequent"):
            primary_type = "Combination (Perlu evaluasi lebih lanjut)"
        elif sensitivity == "High":
            primary_type = "Sensitive (Perlu evaluasi lebih lanjut)"
        else:
            primary_type = "Combination / Normal (Perlu evaluasi lebih lanjut)"
        explanations.append({
            "conclusion": f"Kecenderungan awal: {primary_type}",
            "based_on": (
                f"Berdasarkan jawaban Anda (minyak siang hari={oiliness}, "
                f"rasa tertarik={dryness}, sensitivitas={sensitivity}) karena Anda memilih 'Belum Yakin'."
            ),
            "note": "Perlu evaluasi lebih lanjut dengan pengamatan rutin 2-4 minggu.",
        })

    if sensitivity in ("Moderate", "High") or "Skin sensitivity" in concerns:
        secondary.append("Kecenderungan reaktif / sensitif")
    if dryness in ("Mild", "Frequent") or "Dryness and dehydration" in concerns:
        secondary.append("Memerlukan dukungan hidrasi & barrier")
    if oiliness == "High" or "Excessive oiliness" in concerns:
        secondary.append("Produksi sebum permukaan lebih aktif")

    # 2. Skincare priorities mapped from concerns & habits
    if "Skin sensitivity" in concerns or "Redness" in concerns or sensitivity == "High":
        priorities.append("Prioritas perawatan kulit: Menenangkan & menjaga skin barrier terlebih dahulu")
        focus.append("Pembersih lembut pH fisiologis + pelembap humektan/ceramide tanpa pewangi berlebih")
        explanations.append({
            "conclusion": "Prioritas utama: Perlindungan Barrier & Formula Lembut",
            "based_on": "Berdasarkan jawaban Anda terkait keluhan kemerahan/sensitivitas.",
            "note": "Hindari menumpuk beberapa eksfolian atau retinoid sekaligus pada awal rutinitas.",
        })

    if any(c in concerns for c in ("Acne and breakouts", "Blackheads and whiteheads", "Excessive oiliness", "Visible pores")):
        priorities.append("Pengelolaan pori & sebum secara bertahap")
        focus.append("Bahan sebum-regulating ringan (mis. Niacinamide, Zinc PCA) atau eksfolian terukur sesuai toleransi")
        explanations.append({
            "conclusion": "Fokus pengelolaan tampilan komedo & minyak berlebih",
            "based_on": f"Berdasarkan jawaban Anda pada keluhan: {', '.join(c for c in concerns if c in ('Acne and breakouts', 'Blackheads and whiteheads', 'Excessive oiliness', 'Visible pores'))}.",
            "note": "Jika keluhan jerawat menetap atau meradang berat, konsultasikan dengan dokter kulit.",
        })

    if any(c in concerns for c in ("Dark spots and hyperpigmentation", "Uneven skin tone", "Dullness")):
        priorities.append("Perlindungan UV & perawatan kecerahan kulit")
        focus.append("Sunscreen spektrum luas harian + antioksidan/brightening yang sesuai toleransi barrier")

    if habits.get("sunscreen_frequency") in ("Sometimes", "Rarely / Never"):
        priorities.append("Konsistensi penggunaan sunscreen harian")
        explanations.append({
            "conclusion": "Peningkatan konsistensi proteksi UV",
            "based_on": f"Berdasarkan jawaban Anda mengenai frekuensi sunscreen ({habits.get('sunscreen_frequency')}).",
            "note": "Proteksi UV harian membantu menjaga hasil perawatan kulit lainnya.",
        })

    if not priorities:
        priorities.append("Pemeliharaan dasar (Cleanser lembut, Moisturizer, Sunscreen)")
    if not focus:
        focus.append("Rutinitas dasar konsisten sesuai tujuan perawatan Anda")

    # 3. Ingredient cautions (derived strictly from user-reported sensitivities/reactions)
    for item in sensitivities:
        cautions.append(f"Perhatikan / hindari bila memicu reaksi: {item}")
    for rx in reaction_history:
        if rx and rx.strip():
            cautions.append(f"Riwayat reaksi yang dilaporkan pengguna: {rx.strip()}")
    if sensitivity == "High" and not cautions:
        cautions.append("Lakukan patch test pada area rahang/belakang telinga sebelum pemakaian penuh.")

    return {
        "primary_skin_type": primary_type,
        "secondary_characteristics": secondary,
        "main_concerns": concerns,
        "skincare_goals": goals,
        "skincare_priorities": priorities,
        "recommended_focus": focus,
        "ingredient_cautions": cautions,
        "profile_explanation": explanations,
        "profile_generation_version": PROFILE_ENGINE_VERSION,
    }
