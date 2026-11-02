"""
SkinWise AI - Formulation Analyzer & Clinical Reasoning Engine
Menganalisis formulasi secara holistik (bukan hanya per bahan terisolasi),
mengevaluasi rasio HEO (Humectant, Emollient, Occlusive), mendeteksi sinergi/konflik,
menghitung kecocokan profil tanpa memberikan jaminan mutlak,
dan menyertakan batasan sains formulasi terkait konsentrasi bahan.
"""

# Klasifikasi Kategori Sains Formulasi
HEO_CATEGORIES = {
    "humectant": [
        "glycerin", "hyaluronic acid", "sodium hyaluronate", "hydrolyzed hyaluronic acid",
        "butylene glycol", "propylene glycol", "pentylene glycol", "panthenol",
        "betaine", "beta vulgaris root extract", "aloe barbadensis leaf juice",
        "lactic acid", "gluconolactone"
    ],
    "emollient": [
        "dimethicone", "hydrogenated polyisobutene", "squalane", "caprylic/capric triglyceride",
        "cetyl alcohol", "cetearyl alcohol", "isopropyl myristate", "hydrogenated lecithin",
        "phytosteryl/octyldodecyl lauroyl glutamate", "ceramide np", "ceramide ap", "ceramide eop"
    ],
    "occlusive": [
        "petrolatum", "mineral oil", "butyrospermum parkii butter", "shea butter",
        "cera alba", "beeswax", "dimethicone crosspolymer", "squalane"
    ]
}

BARRIER_SUPPORT_ACTIVES = [
    "ceramide np", "ceramide ap", "ceramide eop", "ceramide ns", "ceramide as",
    "cholesterol", "phytosphingosine", "panthenol", "centella asiatica extract",
    "madecassoside", "asiaticoside", "squalane", "bifida ferment lysate",
    "allantoin", "sodium hyaluronate", "hydrogenated lecithin"
]

EXFOLIATING_AGENTS = [
    "glycolic acid", "lactic acid", "mandelic acid", "salicylic acid", "betaine salicylate",
    "gluconolactone", "lactobionic acid", "succinic acid", "capryloyl salicylic acid"
]

ACTIVE_COMBINATIONS = [
    {
        "actives": ["niacinamide", "zinc pca"],
        "name": "Duo Sebum Regulator & Blemish Clarifier",
        "effect": "Sangat sinergis dalam menekan produksi minyak kelenjar sebasea dan meredakan kemerahan pori.",
        "type": "synergy"
    },
    {
        "actives": ["ceramide np", "squalane", "sodium hyaluronate"],
        "name": "Trilipid Physiological Barrier Rebuilder",
        "effect": "Kombinasi meniru rasio stratum corneum alami untuk mempercepat pemulihan barrier yang rusak.",
        "type": "synergy"
    },
    {
        "actives": ["centella asiatica extract", "panthenol"],
        "name": "Duo Calming & Anti-Inflammatory",
        "effect": "Menenangkan peradangan sitokin vaskular dan mempercepat regenerasi fibroblast.",
        "type": "synergy"
    },
    {
        "actives": ["glycolic acid", "salicylic acid"],
        "name": "Dual Chemical Exfoliant (AHA + BHA)",
        "effect": "Membersihkan permukaan kulit mati dan membuka sumbatan pori. Berpotensi meningkatkan risiko iritasi pada kulit tipis/sensitif.",
        "type": "potent_caution"
    },
    {
        "actives": ["retinol", "glycolic acid"],
        "name": "Retinoid + AHA Super-Turnover",
        "effect": "Risiko sensitisasi dan rusaknya stratum corneum meningkat jika digunakan dalam satu sesi tanpa jeda waktu.",
        "type": "conflict_risk"
    }
]


class FormulationAnalyzer:
    def __init__(self):
        pass

    def match_known_terms(self, text: str, term_list: list) -> bool:
        t_low = text.lower()
        return any(term in t_low for term in term_list)

    def analyze_formulation_holistic(self, raw_inci_list: list) -> dict:
        """
        Menganalisis formulasi secara utuh:
        - Fungsi keseluruhan formulasi
        - Rasio HEO (Humectant, Emollient, Occlusive)
        - Barrier support vs Exfoliating load
        - Potensi kombinasi risiko iritasi
        - Keterbatasan analisis (disclaimer konsentrasi)
        """
        lower_inci = [i.lower().strip() for i in raw_inci_list if i]

        # 1. Identifikasi HEO
        humectants_found = []
        emollients_found = []
        occlusives_found = []

        for item in lower_inci:
            for h in HEO_CATEGORIES["humectant"]:
                if h in item and item not in humectants_found:
                    humectants_found.append(item)
            for e in HEO_CATEGORIES["emollient"]:
                if e in item and item not in emollients_found:
                    emollients_found.append(item)
            for o in HEO_CATEGORIES["occlusive"]:
                if o in item and item not in occlusives_found:
                    occlusives_found.append(item)

        h_count = len(humectants_found)
        e_count = len(emollients_found)
        o_count = len(occlusives_found)
        total_heo = max(1, h_count + e_count + o_count)

        heo_ratio = {
            "humectants": {"count": h_count, "pct": round((h_count / total_heo) * 100), "items": humectants_found},
            "emollients": {"count": e_count, "pct": round((e_count / total_heo) * 100), "items": emollients_found},
            "occlusives": {"count": o_count, "pct": round((o_count / total_heo) * 100), "items": occlusives_found}
        }

        # 2. Barrier Support & Exfoliating Agents
        barrier_actives = []
        exfoliating_actives = []

        for item in lower_inci:
            for b in BARRIER_SUPPORT_ACTIVES:
                if b in item and item not in barrier_actives:
                    barrier_actives.append(item)
            for ex in EXFOLIATING_AGENTS:
                if ex in item and item not in exfoliating_actives:
                    exfoliating_actives.append(item)

        # 3. Active Combinations & Synergy / Conflict Detection
        synergies_detected = []
        cautions_detected = []

        for combo in ACTIVE_COMBINATIONS:
            matched = sum(1 for act in combo["actives"] if any(act in item for item in lower_inci))
            if matched >= 2:
                if combo["type"] == "synergy":
                    synergies_detected.append(combo)
                else:
                    cautions_detected.append(combo)

        # 4. Deteksi Pemicu Sensitisasi Umum (Pewangi / Alkohol / Surfaktan Keras)
        sensitizers = []
        for item in lower_inci:
            if any(s in item for s in ["fragrance", "parfum", "aroma"]):
                sensitizers.append("Pewangi / Parfum (Sensitizer potensial)")
            elif "alcohol denat" in item or "denatured alcohol" in item:
                sensitizers.append("Alcohol Denat (Pengering & penetrator)")
            elif "sodium lauryl sulfate" in item:
                sensitizers.append("Sodium Lauryl Sulfate (Surfaktan mengikis)")

        # 5. Menentukan Profil Keseluruhan Formulasi
        if len(exfoliating_actives) >= 2:
            overall_function = "Formulasi Eksfoliasi Aktif Kimiawi (Keratolytic Exfoliant)"
            vehicle_type = "Cair / Solutif Berpenetrasi Tinggi"
        elif len(barrier_actives) >= 3 and h_count > 0:
            overall_function = "Formulasi Restorasi & Penguat Skin Barrier (Barrier Repair)"
            vehicle_type = "Emulsi Gel-Krim Hidratif Menenangkan"
        elif any("sunscreen" in i or "triazine" in i or "methoxycinnamate" in i or "zinc oxide" in i for i in lower_inci):
            overall_function = "Formulasi Fotoproteksi Spektrum Luas (UV Shield)"
            vehicle_type = "Emulsi Tabir Surya"
        elif any("niacinamide" in i or "arbutin" in i or "ascorbic" in i or "tranexamic" in i for i in lower_inci):
            overall_function = "Formulasi Pencerah & Pengatur Melanin / Sebum"
            vehicle_type = "Serum Perawatan Tertarget"
        else:
            overall_function = "Formulasi Perawatan Hidrasi & Pemeliharaan Dasar"
            vehicle_type = "Solusi Perawatan Harian"

        # 6. Kesimpulan Sederhana Bahasa Awam
        simple_conclusion = (
            f"Formulasi ini berfokus pada {overall_function.lower()}. "
            f"Keseimbangan pelembapnya tersusun dari {heo_ratio['humectants']['pct']}% penarik air (humektan) "
            f"dan {heo_ratio['emollients']['pct']}% pelembut tekstur (emolien). "
        )
        if len(barrier_actives) > 0:
            simple_conclusion += f"Didukung oleh {len(barrier_actives)} komponen pelindung barrier seperti {', '.join(barrier_actives[:2])}. "
        if len(cautions_detected) > 0:
            simple_conclusion += f"Perhatian: terdapat {len(cautions_detected)} kombinasi aktif kuat yang disarankan diperkenalkan secara bertahap."

        # 7. Keterbatasan Analisis (Mandatory Disclaimer)
        limitations = (
            "Keterbatasan Analisis Formulasi: Persentase dan konsentrasi eksak setiap bahan aktif dilindungi oleh "
            "rahasia dagang produsen (proprietary formulation). Analisis ini mengevaluasi ada atau tidaknya bahan, "
            "bukan dosis pastinya. Berdasarkan regulasi FDA dan BPOM, bahan dengan konsentrasi di bawah 1% dapat dicantumkan "
            "dalam urutan acak, sehingga urutan penulisan tidak boleh dijadikan satu-satunya acuan konsentrasi bahan."
        )

        return {
            "overall_function": overall_function,
            "vehicle_type": vehicle_type,
            "heo_ratio": heo_ratio,
            "barrier_support": {
                "count": len(barrier_actives),
                "items": barrier_actives,
                "rating": "Kuat" if len(barrier_actives) >= 3 else ("Sedang" if len(barrier_actives) >= 1 else "Minimal")
            },
            "exfoliating_agents": {
                "count": len(exfoliating_actives),
                "items": exfoliating_actives,
                "has_exfoliants": len(exfoliating_actives) > 0
            },
            "synergies": synergies_detected,
            "cautions": cautions_detected,
            "sensitizers": sensitizers,
            "simple_conclusion": simple_conclusion,
            "limitations_disclaimer": limitations
        }

    def evaluate_product_compatibility(self, formulation_data: dict, raw_inci_list: list, user_profile: dict) -> dict:
        """
        Fitur E: Product Compatibility
        Menghasilkan 4 pilar terstruktur:
        1. Potential Benefits
        2. Ingredients to Consider
        3. Skin Compatibility Explanation
        4. Usage Considerations
        Transparan, tanpa jaminan mutlak.
        """
        lower_inci = [i.lower().strip() for i in raw_inci_list if i]
        skin_type = user_profile.get("skinType", "combination")
        concerns = user_profile.get("concerns", [])
        sensitivities = user_profile.get("sensitivities", [])
        goals = user_profile.get("goals", [])

        potential_benefits = []
        ingredients_to_consider = []
        usage_considerations = []

        # 1. Evaluasi Manfaat Potensial berdasarkan Goals & Concerns
        if "barrier repair" in goals or "damaged_barrier" in concerns:
            if formulation_data["barrier_support"]["count"] > 0:
                potential_benefits.append(
                    f"Mendukung rekonstruksi skin barrier dengan {', '.join(formulation_data['barrier_support']['items'][:3])}."
                )

        if "hydration" in goals or "dehydrated" in concerns:
            if formulation_data["heo_ratio"]["humectants"]["count"] > 0:
                potential_benefits.append(
                    "Menarik kelembapan air ke stratum corneum berkat humektan alami seperti Hyaluronic Acid / Glycerin."
                )

        if "acne care" in goals or "acne" in concerns:
            if any("salicylic acid" in i or "zinc" in i or "succinic" in i for i in lower_inci):
                potential_benefits.append(
                    "Membantu membersihkan pori tersumbat dan mengendalikan proliferasi bakteri jerawat."
                )

        if "brightening" in goals or "pigmentation" in concerns:
            if any("niacinamide" in i or "arbutin" in i or "tranexamic" in i or "ascorbic" in i for i in lower_inci):
                potential_benefits.append(
                    "Menargetkan transfer melanin dan menyamarkan noda hiperpigmentasi / bekas jerawat."
                )

        if not potential_benefits:
            potential_benefits.append("Menjaga fungsi fisiologis kulit dan hidrasi permukaan harian.")

        # 2. Bahan yang Perlu Diperhatikan (Ingredients to Consider)
        for sens in sensitivities:
            if sens == "fragrance" and any("fragrance" in i or "parfum" in i for i in lower_inci):
                ingredients_to_consider.append(
                    "Pewangi / Parfum: Terdapat dalam formulasi, bertentangan dengan preferensi riwayat sensitivitas Anda."
                )
            if sens == "alcohol" and any("alcohol denat" in i for i in lower_inci):
                ingredients_to_consider.append(
                    "Alcohol Denat: Berpotensi menguapkan kelembapan alami bila kulit Anda rentan dehidrasi."
                )

        if user_profile.get("pregnancySafeOnly") and any("retinol" in i or "retinal" in i for i in lower_inci):
            ingredients_to_consider.append(
                "Retinoid: Tidak direkomendasikan untuk ibu hamil atau menyusui."
            )

        if formulation_data["exfoliating_agents"]["has_exfoliants"] and skin_type == "sensitive":
            ingredients_to_consider.append(
                f"Eksfoliator Kimia ({', '.join(formulation_data['exfoliating_agents']['items'])}): Perlu introduksi bertahap pada kulit sensitif."
            )

        if not ingredients_to_consider:
            ingredients_to_consider.append("Tidak ditemukan alergen mayor atau pemicu iritasi langsung berdasarkan profil Anda.")

        # 3. Penjelasan Kecocokan Kulit (Skin Compatibility Explanation)
        score_base = 78
        score_base += len(potential_benefits) * 5
        score_base -= len(ingredients_to_consider) * 8
        match_score = max(20, min(96, score_base))

        explanation = (
            f"Berdasarkan analisis formulasi terhadap tipe kulit Anda ({skin_type.upper()}) dengan tujuan "
            f"'{', '.join(goals) if goals else 'perawatan umum'}', produk ini menunjukkan tingkat keselarasan "
            f"sebesar {match_score}%. "
        )
        if len(ingredients_to_consider) > 1 and "Tidak ditemukan" not in ingredients_to_consider[0]:
            explanation += (
                "Meskipun menawarkan manfaat pada tujuan kulit Anda, terdapat bahan pemicu yang memerlukan "
                "kehati-hatian khusus agar tidak memicu reaktivitas barrier."
            )
        else:
            explanation += (
                "Komposisi bahan aktif dan pendukung bekerja harmonis tanpa kontradiksi signifikan dengan "
                "profil sensitivitas yang Anda catatkan."
            )

        # 4. Pertimbangan Penggunaan (Usage Considerations)
        if formulation_data["exfoliating_agents"]["has_exfoliants"]:
            usage_considerations.append("Mulai penggunaan 1–2 kali per minggu pada malam hari, tingkatkan bertahap.")
            usage_considerations.append("Wajib gunakan sunscreen minimal SPF 30 di pagi hari karena eksfoliasi meningkatkan fotosensitivitas.")
        else:
            usage_considerations.append("Dapat digunakan pagi dan malam hari setelah tahap pembersihan (cleansing).")

        usage_considerations.append("Lakukan patch test pada area rahang bawah atau belakang telinga 24 jam sebelum pemakaian penuh.")

        # Disclaimer Transparansi Wajib
        transparent_disclaimer = (
            "Catatan Transparansi Medis: Penilaian ini bukan jaminan pasti kecocokan atau keamanan 100%. "
            "Biologi kulit setiap individu bersifat unik dan dapat merespons bahan kosmetik dengan cara yang berbeda. "
            "Konsultasikan dengan dokter spesialis kulit untuk kondisi inflamasi aktif parah."
        )

        return {
            "match_score": match_score,
            "potential_benefits": potential_benefits,
            "ingredients_to_consider": ingredients_to_consider,
            "skin_compatibility_explanation": explanation,
            "usage_considerations": usage_considerations,
            "transparent_disclaimer": transparent_disclaimer
        }
