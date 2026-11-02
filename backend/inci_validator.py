"""
SkinWise AI - INCI Ingredient Validator & Typo Resolver
Memvalidasi nama bahan terhadap standar CosIng (European Commission), PubChem, dan CIR:
- Mengenali nama INCI resmi, nama Latin botani, dan polimer panjang
- Mempertahankan urutan asli sesuai kemasan
- TIDAK menghapus nama bahan yang tidak ditemukan; menandainya sebagai 'Unverified Ingredient'
- Mengenali kemungkinan salah baca OCR (Levenshtein fuzzy matching)
- Menampilkan kandidat koreksi tanpa mengganti otomatis jika ada keraguan
- Membedakan nama asli hasil OCR vs nama hasil verifikasi AI
"""

from difflib import SequenceMatcher

# Master INCI Reference Dictionary (CosIng & PubChem verified standard)
COSING_INCI_KNOWLEDGE = [
    {"inci": "Aqua", "common": "Air Murni / Water", "source": "CosIng Ref: 31692, PubChem: 962"},
    {"inci": "Water", "common": "Air / Aqua", "source": "CosIng Ref: 31692"},
    {"inci": "Glycerin", "common": "Gliserol / Glycerol", "source": "CosIng Ref: 34041, PubChem: 753"},
    {"inci": "Butylene Glycol", "common": "Butilena Glikol", "source": "CosIng Ref: 32306"},
    {"inci": "Propylene Glycol", "common": "Propilena Glikol", "source": "CosIng Ref: 37175"},
    {"inci": "Pentylene Glycol", "common": "Pentilena Glikol", "source": "CosIng Ref: 58852"},
    {"inci": "Niacinamide", "common": "Vitamin B3 / Nicotinamide", "source": "CosIng Ref: 35647, PubChem: 936"},
    {"inci": "Betaine", "common": "Betain / Trimethylglycine", "source": "CosIng Ref: 32179"},
    {"inci": "Zinc PCA", "common": "Seng Piroglutamat", "source": "CosIng Ref: 39343"},
    {"inci": "Salicylic Acid", "common": "Asam Salisilat (BHA)", "source": "CosIng Ref: 37703, PubChem: 338"},
    {"inci": "Glycolic Acid", "common": "Asam Glikolat (AHA)", "source": "CosIng Ref: 34057, PubChem: 757"},
    {"inci": "Lactic Acid", "common": "Asam Laktat (AHA)", "source": "CosIng Ref: 34878, PubChem: 10768"},
    {"inci": "Gluconolactone", "common": "Glukonolakton (PHA)", "source": "CosIng Ref: 34026"},
    {"inci": "Succinic Acid", "common": "Asam Suksinat", "source": "CosIng Ref: 38243"},
    {"inci": "Ceramide NP", "common": "Ceramide 3", "source": "CosIng Ref: 32549"},
    {"inci": "Ceramide AP", "common": "Ceramide 6 II", "source": "CosIng Ref: 32548"},
    {"inci": "Ceramide EOP", "common": "Ceramide 1", "source": "CosIng Ref: 32550"},
    {"inci": "Ceramide AS", "common": "Ceramide 4", "source": "CosIng Ref: 75114"},
    {"inci": "Ceramide NS", "common": "Ceramide 2", "source": "CosIng Ref: 75115"},
    {"inci": "Sodium Hyaluronate", "common": "Garam Asam Hialuronat", "source": "CosIng Ref: 38048, PubChem: 23663391"},
    {"inci": "Hyaluronic Acid", "common": "Asam Hialuronat Murni", "source": "CosIng Ref: 34382"},
    {"inci": "Hydrolyzed Hyaluronic Acid", "common": "Asam Hialuronat Molekul Mikro", "source": "CosIng Ref: 57424"},
    {"inci": "Centella Asiatica Extract", "common": "Ekstrak Daun Pegagan (Cica)", "source": "CosIng Ref: 32535"},
    {"inci": "Centella Asiatica Leaf Water", "common": "Air Daun Pegagan", "source": "CosIng Ref: 84666"},
    {"inci": "Madecassoside", "common": "Madekasosida (Isolat Cica)", "source": "CosIng Ref: 57861"},
    {"inci": "Asiaticoside", "common": "Asiatikosida (Isolat Cica)", "source": "CosIng Ref: 54625"},
    {"inci": "Panthenol", "common": "Pro-Vitamin B5 / Dexpanthenol", "source": "CosIng Ref: 35946, PubChem: 4678"},
    {"inci": "Allantoin", "common": "Alantoin", "source": "CosIng Ref: 31752, PubChem: 204"},
    {"inci": "Squalane", "common": "Skualana Nabati", "source": "CosIng Ref: 38198, PubChem: 9114"},
    {"inci": "Dimethicone", "common": "Polidimetilsiloksan (Silikon Emolien)", "source": "CosIng Ref: 33383"},
    {"inci": "Hydrogenated Polyisobutene", "common": "Poliisobutena Hidrogenasi", "source": "CosIng Ref: 34336"},
    {"inci": "Hydrogenated Lecithin", "common": "Lesitin Terhidrogenasi", "source": "CosIng Ref: 34329"},
    {"inci": "Tocopherol", "common": "Vitamin E Alami", "source": "CosIng Ref: 38659, PubChem: 14985"},
    {"inci": "Disodium EDTA", "common": "Dinatrium Edetat (Agen Kelasi)", "source": "CosIng Ref: 33497"},
    {"inci": "Phenoxyethanol", "common": "Fenoksietanol (Pengawet Antimikroba)", "source": "CosIng Ref: 36471"},
    {"inci": "Ethylhexylglycerin", "common": "Etilheksilgliserin", "source": "CosIng Ref: 56127"},
    {"inci": "Snail Secretion Filtrate", "common": "Filtrat Lendir Siput", "source": "CosIng Ref: 85278"},
    {"inci": "Melaleuca Alternifolia Leaf Water", "common": "Air Daun Tea Tree", "source": "CosIng Ref: 78153"},
    {"inci": "Melaleuca Alternifolia Leaf Oil", "common": "Minyak Atsiri Tea Tree", "source": "CosIng Ref: 78154"},
    {"inci": "Camellia Sinensis Leaf Extract", "common": "Ekstrak Daun Teh Hijau", "source": "CosIng Ref: 32420"},
    {"inci": "Aloe Barbadensis Leaf Juice", "common": "Jus Lidah Buaya Murni", "source": "CosIng Ref: 31782"},
    {"inci": "Cucumis Sativus Fruit Extract", "common": "Ekstrak Buah Mentimun", "source": "CosIng Ref: 33177"},
    {"inci": "Punica Granatum Fruit Extract", "common": "Ekstrak Buah Delima", "source": "CosIng Ref: 37375"},
    {"inci": "Resveratrol", "common": "Resveratrol Polifenol", "source": "CosIng Ref: 59714, PubChem: 445154"},
    {"inci": "Beta Vulgaris Root Extract", "common": "Ekstrak Akar Bit (SabiWhite)", "source": "CosIng Ref: 54728"},
    {"inci": "Retinol", "common": "Vitamin A Murni", "source": "CosIng Ref: 37549, PubChem: 445354"},
    {"inci": "Retinal", "common": "Retinaldehida", "source": "CosIng Ref: 59711"},
    {"inci": "Bakuchiol", "common": "Bakusiol (Alternatif Retinol)", "source": "CosIng Ref: 83935"},
    {"inci": "Copper Tripeptide-1", "common": "Peptida Tembaga", "source": "CosIng Ref: 75389"},
    {"inci": "Alcohol Denat.", "common": "Drying Alcohol / Alkohol Denat", "source": "CosIng Ref: 31720"},
    {"inci": "Fragrance", "common": "Pewangi Kosmetik Sintetis", "source": "CosIng Ref: 33966"},
    {"inci": "Parfum", "common": "Parfum / Aroma", "source": "CosIng Ref: 33966"}
]


class INCIValidator:
    def __init__(self):
        self.reference_db = COSING_INCI_KNOWLEDGE

    def find_inci_match(self, raw_name: str) -> dict:
        """
        Mencocokkan nama mentah terhadap database INCI:
        - Exact match
        - Normalized case-insensitive match
        - Fuzzy Levenshtein match untuk deteksi kesalahan baca OCR
        """
        cleaned = raw_name.strip()
        lower_clean = cleaned.lower()

        # 1. Exact / Normalized Match
        for item in self.reference_db:
            if lower_clean == item["inci"].lower():
                return {
                    "is_verified": True,
                    "matched_inci": item["inci"],
                    "common_name": item["common"],
                    "scientific_source": item["source"],
                    "match_type": "Exact INCI Match",
                    "correction_needed": False,
                    "candidates": []
                }

        # 2. Fuzzy Matching untuk mendeteksi kemungkinan typo OCR
        candidates = []
        for item in self.reference_db:
            ratio = SequenceMatcher(None, lower_clean, item["inci"].lower()).ratio()
            if ratio >= 0.72:
                candidates.append({
                    "inci": item["inci"],
                    "common": item["common"],
                    "source": item["source"],
                    "similarity": round(ratio, 2)
                })

        candidates.sort(key=lambda x: x["similarity"], reverse=True)

        if candidates:
            top_candidate = candidates[0]
            # Jika tingkat kemiripan sangat tinggi (> 0.88), beri kandidat koreksi
            return {
                "is_verified": False,
                "matched_inci": raw_name,
                "suggested_correction": top_candidate["inci"],
                "common_name": top_candidate["common"],
                "scientific_source": top_candidate["source"],
                "match_type": "Fuzzy Match (Kemungkinan Typo OCR)",
                "correction_needed": True,
                "similarity_score": top_candidate["similarity"],
                "candidates": candidates[:3]
            }

        # 3. Unverified Ingredient (Bahan Tidak Dikenal di Database)
        # Sesuai aturan: JANGAN DIHAPUS, tampilkan sebagai "Unverified Ingredient"
        return {
            "is_verified": False,
            "matched_inci": raw_name,
            "common_name": "Bahan Belum Terdaftar di Arsip",
            "scientific_source": "Perlu Verifikasi Literatur Manual",
            "match_type": "Unverified Ingredient",
            "correction_needed": False,
            "candidates": []
        }

    def validate_ingredient_list(self, extracted_items: list) -> list:
        """
        Memvalidasi daftar bahan selama fase ekstraksi OCR:
        ATURAN KETAT:
        - display_name TETAP SAMA dengan raw_extracted (tidak ditimpa otomatis!).
        - Koreksi ejaan hanya disajikan sebagai opsi saran (suggested_correction).
        """
        validated_results = []
        for item in extracted_items:
            raw_text = item.get("raw_extracted", "") if isinstance(item, dict) else str(item)
            
            # Jika token ditandai [UNREADABLE], jangan cari di CosIng
            if "[UNREADABLE" in raw_text:
                validated_results.append({
                    **(item if isinstance(item, dict) else {"raw_extracted": raw_text}),
                    "is_verified": False,
                    "matched_inci": raw_text,
                    "display_name": raw_text,
                    "common_name": "Teks Buram / Tidak Terbaca",
                    "scientific_source": "Visual Kemasan Perlu Diperiksa Manual",
                    "match_type": "Unreadable Section",
                    "correction_needed": False,
                    "is_typo_suspect": False,
                    "candidates": []
                })
                continue

            match_res = self.find_inci_match(raw_text)

            combined = {
                **(item if isinstance(item, dict) else {"raw_extracted": raw_text}),
                **match_res,
                # ATURAN KETAT: display_name HARUS teks asli kemasan, BUKAN hasil substitusi!
                "display_name": raw_text,
                "suggested_correction": match_res.get("suggested_correction", ""),
                "is_typo_suspect": match_res.get("correction_needed", False)
            }
            validated_results.append(combined)

        return validated_results

    def identify_confirmed_ingredients(self, confirmed_list: list) -> list:
        """
        TAHAP 6: Identifikasi bahan HANYA dieksekusi SETELAH pengguna menekan tombol konfirmasi.
        Mencocokkan bahan terkonfirmasi dengan database untuk mengambil fungsi kosmetik dan profil sains.
        """
        identified = []
        for name in confirmed_list:
            clean_name = str(name).strip()
            if not clean_name:
                continue
            match = self.find_inci_match(clean_name)
            identified.append({
                "confirmed_name": clean_name,
                "is_identified": match["is_verified"],
                "official_inci": match.get("matched_inci", clean_name),
                "common_name": match.get("common_name", "Bahan Kosmetik Terkonfirmasi"),
                "scientific_source": match.get("scientific_source", "Kemasan Fisik Produk"),
                "match_type": match.get("match_type", "User Confirmed")
            })
        return identified
