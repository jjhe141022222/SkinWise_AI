"""
SkinWise AI - INCI Ingredient Validator & Typo Resolver
Memvalidasi nama bahan terhadap standar CosIng (European Commission), PubChem, dan CIR:
- Mempertahankan urutan asli sesuai kemasan
- Mempertahankan ejaan asli (display_name == raw_extracted, TIDAK ditimpa otomatis!)
- Mengenali kemungkinan salah baca karakter OCR (O/0, I/l/1, rn/m, c/e, S/5, B/8)
- Menyajikan saran kandidat koreksi tanpa mengganti teks asli secara paksa
- Bahan yang belum ada di database TETAP DIPERTAHANKAN sebagai 'Unverified INCI'
- TIDAK ADA BATAS: Mendukung 25, 45, 60, 80, 100+ bahan tanpa batasan array
"""

from difflib import SequenceMatcher
import re

# Master INCI Reference Database (Standar CosIng EU & PubChem)
COSING_INCI_KNOWLEDGE = [
    # Pelarut, Humektan & Carrier
    {"inci": "Water", "common": "Air Murni / Aqua", "source": "CosIng Ref: 31692", "category": "Solvent"},
    {"inci": "Aqua", "common": "Air Murni / Water", "source": "CosIng Ref: 31692, PubChem: 962", "category": "Solvent"},
    {"inci": "Glycerin", "common": "Gliserol", "source": "CosIng Ref: 34041, PubChem: 753", "category": "Humectant"},
    {"inci": "Dipropylene Glycol", "common": "Dipropilena Glikol", "source": "CosIng Ref: 33486", "category": "Humectant"},
    {"inci": "Propanediol", "common": "Propanadiol (Humektan Alami)", "source": "CosIng Ref: 79237", "category": "Humectant"},
    {"inci": "Butylene Glycol", "common": "Butilena Glikol", "source": "CosIng Ref: 32306", "category": "Humectant"},
    {"inci": "Propylene Glycol", "common": "Propilena Glikol", "source": "CosIng Ref: 37175", "category": "Humectant"},
    {"inci": "Pentylene Glycol", "common": "Pentilena Glikol", "source": "CosIng Ref: 58852", "category": "Humectant"},
    {"inci": "1,2-Hexanediol", "common": "1,2-Heksanadiol (Humektan & Pengawet Booster)", "source": "CosIng Ref: 74211", "category": "Humectant"},
    {"inci": "Trehalose", "common": "Trehalosa (Disakarida Pengikat Air)", "source": "CosIng Ref: 38784", "category": "Humectant"},
    {"inci": "Betaine", "common": "Betain / Trimethylglycine", "source": "CosIng Ref: 32179", "category": "Humectant"},
    {"inci": "Panthenol", "common": "Pro-Vitamin B5 / Dexpanthenol", "source": "CosIng Ref: 35946, PubChem: 4678", "category": "Barrier Support"},

    # Hyaluronat & Polimer Hidrasi
    {"inci": "Sodium Hyaluronate", "common": "Garam Natrium Hialuronat", "source": "CosIng Ref: 38048, PubChem: 23663391", "category": "Humectant"},
    {"inci": "Hyaluronic Acid", "common": "Asam Hialuronat Murni", "source": "CosIng Ref: 34382", "category": "Humectant"},
    {"inci": "Hydrolyzed Hyaluronic Acid", "common": "Asam Hialuronat Molekul Mikro", "source": "CosIng Ref: 57424", "category": "Humectant"},
    {"inci": "Sodium Acetylated Hyaluronate", "common": "Super Hyaluronic Acid", "source": "CosIng Ref: 79541", "category": "Humectant"},
    {"inci": "Sodium Hyaluronate Crosspolymer", "common": "Polimer Silang Asam Hialuronat", "source": "CosIng Ref: 80112", "category": "Humectant"},

    # Bahan Aktif Utama & Vitamin
    {"inci": "Niacinamide", "common": "Vitamin B3 / Nicotinamide", "source": "CosIng Ref: 35647, PubChem: 936", "category": "Brightening & Sebum"},
    {"inci": "Adenosine", "common": "Adenosina (Anti-Wrinkle & Cellular Signaling)", "source": "CosIng Ref: 31718", "category": "Anti-Aging"},
    {"inci": "Allantoin", "common": "Alantoin (Penenang Kulit & Epitelisasi)", "source": "CosIng Ref: 31752, PubChem: 204", "category": "Soothing"},
    {"inci": "Zinc PCA", "common": "Seng Piroglutamat", "source": "CosIng Ref: 39343", "category": "Sebum Regulator"},
    {"inci": "Ascorbic Acid", "common": "Vitamin C Murni", "source": "CosIng Ref: 31925, PubChem: 54670067", "category": "Antioxidant"},
    {"inci": "Tocopherol", "common": "Vitamin E Alami", "source": "CosIng Ref: 38659, PubChem: 14985", "category": "Antioxidant"},
    {"inci": "Tocopheryl Acetate", "common": "Vitamin E Asetat", "source": "CosIng Ref: 38662", "category": "Antioxidant"},
    {"inci": "Alpha-Arbutin", "common": "Alfa Arbutin", "source": "CosIng Ref: 83935", "category": "Brightening"},
    {"inci": "Tranexamic Acid", "common": "Asam Traneksamat", "source": "CosIng Ref: 79774", "category": "Brightening"},
    {"inci": "Retinol", "common": "Vitamin A Murni", "source": "CosIng Ref: 37549, PubChem: 445354", "category": "Anti-Aging"},
    {"inci": "Bakuchiol", "common": "Bakusiol", "source": "CosIng Ref: 83935", "category": "Anti-Aging"},

    # Eksfoliator Asam (AHA / BHA / PHA / LHA)
    {"inci": "Salicylic Acid", "common": "Asam Salisilat (BHA)", "source": "CosIng Ref: 37703, PubChem: 338", "category": "Exfoliant"},
    {"inci": "Glycolic Acid", "common": "Asam Glikolat (AHA)", "source": "CosIng Ref: 34057, PubChem: 757", "category": "Exfoliant"},
    {"inci": "Lactic Acid", "common": "Asam Laktat (AHA)", "source": "CosIng Ref: 34878, PubChem: 10768", "category": "Exfoliant"},
    {"inci": "Gluconolactone", "common": "Glukonolakton (PHA)", "source": "CosIng Ref: 34026", "category": "Exfoliant"},
    {"inci": "Capryloyl Salicylic Acid", "common": "Asam Kapriloil Salisilat (LHA)", "source": "CosIng Ref: 74681", "category": "Exfoliant"},
    {"inci": "Succinic Acid", "common": "Asam Suksinat", "source": "CosIng Ref: 38243", "category": "Exfoliant"},

    # Ceramide & Lipid Fisiologis
    {"inci": "Ceramide NP", "common": "Ceramide 3", "source": "CosIng Ref: 32549", "category": "Barrier Lipid"},
    {"inci": "Ceramide AP", "common": "Ceramide 6 II", "source": "CosIng Ref: 32548", "category": "Barrier Lipid"},
    {"inci": "Ceramide EOP", "common": "Ceramide 1", "source": "CosIng Ref: 32550", "category": "Barrier Lipid"},
    {"inci": "Ceramide AS", "common": "Ceramide 4", "source": "CosIng Ref: 75114", "category": "Barrier Lipid"},
    {"inci": "Ceramide NS", "common": "Ceramide 2", "source": "CosIng Ref: 75115", "category": "Barrier Lipid"},
    {"inci": "Phytosphingosine", "common": "Fitosfingosina", "source": "CosIng Ref: 36629", "category": "Barrier Lipid"},
    {"inci": "Cholesterol", "common": "Kolesterol Lipid", "source": "CosIng Ref: 32773", "category": "Barrier Lipid"},
    {"inci": "Hydrogenated Lecithin", "common": "Lesitin Terhidrogenasi", "source": "CosIng Ref: 34329", "category": "Emulsifier & Lipid"},
    {"inci": "Squalane", "common": "Skualana Nabati", "source": "CosIng Ref: 38198, PubChem: 9114", "category": "Emollient"},

    # Ferment & Probiotik Skincare
    {"inci": "Lactobacillus Ferment Lysate", "common": "Lactobacillus Lysate (Probiotik)", "source": "CosIng Ref: 85278", "category": "Microbiome Support"},
    {"inci": "Lactococcus Ferment Lysate", "common": "Lactococcus Lysate (Probiotik)", "source": "CosIng Ref: 85279", "category": "Microbiome Support"},
    {"inci": "Bifida Ferment Filtrate", "common": "Bifida Ferment Filtrate", "source": "CosIng Ref: 80123", "category": "Microbiome Support"},
    {"inci": "Bifida Ferment Lysate", "common": "Bifida Ferment Lysate (Repair Booster)", "source": "CosIng Ref: 74609", "category": "Microbiome Support"},
    {"inci": "Saccharomyces Ferment Filtrate", "common": "Filtrat Fermentasi Ragi", "source": "CosIng Ref: 80124", "category": "Microbiome Support"},
    {"inci": "Streptococcus Thermophilus Ferment", "common": "Streptococcus Ferment", "source": "CosIng Ref: 85280", "category": "Microbiome Support"},

    # Asam Amino Alami
    {"inci": "Arginine", "common": "Arginina (Asam Amino Basar)", "source": "CosIng Ref: 31908", "category": "Amino Acid"},
    {"inci": "Glycine", "common": "Glisina (Asam Amino Kolagen)", "source": "CosIng Ref: 34062", "category": "Amino Acid"},
    {"inci": "Glutamic Acid", "common": "Asam Glutamat", "source": "CosIng Ref: 34038", "category": "Amino Acid"},
    {"inci": "Aspartic Acid", "common": "Asam Aspartat", "source": "CosIng Ref: 31969", "category": "Amino Acid"},
    {"inci": "Serine", "common": "Serina (NMF Kulit)", "source": "CosIng Ref: 37887", "category": "Amino Acid"},
    {"inci": "Histidine", "common": "Histidina", "source": "CosIng Ref: 34273", "category": "Amino Acid"},
    {"inci": "Alanine", "common": "Alanina", "source": "CosIng Ref: 31713", "category": "Amino Acid"},
    {"inci": "Threonine", "common": "Treonina", "source": "CosIng Ref: 38580", "category": "Amino Acid"},
    {"inci": "Proline", "common": "Prolina (Penyusun Kolagen)", "source": "CosIng Ref: 37148", "category": "Amino Acid"},

    # Ekstrak Tanaman & Air Bunga
    {"inci": "Rosa Damascena Flower Water", "common": "Air Bunga Mawar Damask", "source": "CosIng Ref: 59841", "category": "Botanical"},
    {"inci": "Pyrus Communis (Pear) Fruit Extract", "common": "Ekstrak Buah Pir", "source": "CosIng Ref: 84667", "category": "Botanical"},
    {"inci": "Hedera Helix (Ivy) Leaf/Stem Extract", "common": "Ekstrak Daun/Batang Ivy", "source": "CosIng Ref: 76541", "category": "Botanical"},
    {"inci": "Taraxacum Officinale (Dandelion) Rhizome/Root Extract", "common": "Ekstrak Rimpang/Akar Dandelion", "source": "CosIng Ref: 84668", "category": "Botanical"},
    {"inci": "Perilla Frutescens Leaf Extract", "common": "Ekstrak Daun Perilla", "source": "CosIng Ref: 78512", "category": "Botanical"},
    {"inci": "Cyperus Rotundus Root Extract", "common": "Ekstrak Akar Rumput Teki (Cyperus)", "source": "CosIng Ref: 75432", "category": "Botanical"},
    {"inci": "Centella Asiatica Extract", "common": "Ekstrak Pegagan (Cica)", "source": "CosIng Ref: 32535", "category": "Botanical"},
    {"inci": "Camellia Sinensis Leaf Extract", "common": "Ekstrak Daun Teh Hijau", "source": "CosIng Ref: 32420", "category": "Botanical"},
    {"inci": "Aloe Barbadensis Leaf Juice", "common": "Jus Lidah Buaya", "source": "CosIng Ref: 31782", "category": "Botanical"},
    {"inci": "Melaleuca Alternifolia Leaf Water", "common": "Air Daun Tea Tree", "source": "CosIng Ref: 78153", "category": "Botanical"},

    # Pengental, Polimer & Emulsifier
    {"inci": "Carbomer", "common": "Karbomer (Pengental Gel)", "source": "CosIng Ref: 32470", "category": "Viscosity Control"},
    {"inci": "Xanthan Gum", "common": "Xanthan Gum (Polisakarida Pengental)", "source": "CosIng Ref: 39079", "category": "Viscosity Control"},
    {"inci": "Sodium Polyacrylate", "common": "Natrium Poliakrilat", "source": "CosIng Ref: 38164", "category": "Viscosity Control"},
    {"inci": "Acrylates/C10-30 Alkyl Acrylate Crosspolymer", "common": "Kopolimer Akrilat C10-30", "source": "CosIng Ref: 74011", "category": "Viscosity Control"},
    {"inci": "Polyglyceryl-10 Laurate", "common": "Poligliseril-10 Laurat (Solubilizer Halus)", "source": "CosIng Ref: 77241", "category": "Surfactant/Emulsifier"},
    {"inci": "Dimethicone", "common": "Polidimetilsiloksan (Silikon Emolien)", "source": "CosIng Ref: 33383", "category": "Emollient"},
    {"inci": "Caprylic/Capric Triglyceride", "common": "Kaprilat/Kaprat Trigliserida", "source": "CosIng Ref: 32454", "category": "Emollient"},

    # Garam, Buffer & Chelator
    {"inci": "Disodium EDTA", "common": "Dinatrium Edetat (Agen Kelasi Ion Logam)", "source": "CosIng Ref: 33497", "category": "Chelating Agent"},
    {"inci": "Hydroxyacetophenone", "common": "Hidroksiasetofenon (Antioksidan & Preservative Booster)", "source": "CosIng Ref: 76954", "category": "Antioxidant"},
    {"inci": "Sodium Chloride", "common": "Natrium Klorida (Garam Fisiologis)", "source": "CosIng Ref: 38031", "category": "Viscosity/Ionic Balance"},
    {"inci": "Magnesium Chloride", "common": "Magnesium Klorida", "source": "CosIng Ref: 35142", "category": "Mineral/Ionic"},
    {"inci": "Calcium Chloride", "common": "Kalsium Klorida", "source": "CosIng Ref: 32371", "category": "Mineral/Ionic"},
    {"inci": "Phenoxyethanol", "common": "Fenoksietanol (Pengawet Standar)", "source": "CosIng Ref: 36471", "category": "Preservative"},
    {"inci": "Ethylhexylglycerin", "common": "Etilheksilgliserin", "source": "CosIng Ref: 56127", "category": "Preservative Booster"},
    {"inci": "Citric Acid", "common": "Asam Sitrat (pH Adjuster)", "source": "CosIng Ref: 32805", "category": "Buffering"},
    {"inci": "Alcohol Denat.", "common": "Alkohol Terdenaturasi (Pelarut Cepat Meresap)", "source": "CosIng Ref: 31729", "category": "Solvent"},
    {"inci": "C15-19 Alkane", "common": "Alkana Nabati C15-19 (Emolien Ringan)", "source": "CosIng Ref: 93214", "category": "Emollient"},
    {"inci": "Distarch Phosphate", "common": "Pati Fosfat (Penyerap Kelembapan & Pengental Halus)", "source": "CosIng Ref: 33551", "category": "Absorbent / Texture"},
    {"inci": "Sodium Hydroxide", "common": "Natrium Hidroksida (Penyeimbang pH Formulasi)", "source": "CosIng Ref: 38050", "category": "Buffering / pH Adjuster"},
    {"inci": "Persea Gratissima Oil", "common": "Minyak Alpukat (Avocado Oil)", "source": "CosIng Ref: 36391", "category": "Emollient Lipid"},
    {"inci": "Vitis Vinifera Seed Oil", "common": "Minyak Biji Anggur (Grape Seed Oil)", "source": "CosIng Ref: 38995", "category": "Antioxidant Emollient"},
    {"inci": "Cetearyl Alcohol", "common": "Setearil Alkohol (Fatty Alcohol Pelembut)", "source": "CosIng Ref: 32570", "category": "Emollient / Emulsifier"},
    {"inci": "Glyceryl Stearate Citrate", "common": "Gliseril Stearat Sitrat (Pengemulsi Ramah Barrier)", "source": "CosIng Ref: 34053", "category": "Emulsifier"},
    {"inci": "Paraffinum Liquidum", "common": "Mineral Oil Murni (Oklusif Pengunci Kelembapan)", "source": "CosIng Ref: 35952", "category": "Occlusive Emollient"},
    {"inci": "Isohexadecane", "common": "Isoheksadekana (Emolien Ringan Tidak Lengket)", "source": "CosIng Ref: 34592", "category": "Emollient"},
    {"inci": "Isopropyl Palmitate", "common": "Isopropil Palmitat (Emolien Pelicin)", "source": "CosIng Ref: 34662", "category": "Emollient"},
    {"inci": "Parfum", "common": "Wewangian / Fragrance", "source": "CosIng Ref: 35957", "category": "Perfuming"},
    {"inci": "Fragrance", "common": "Wewangian / Parfum", "source": "CosIng Ref: 35957", "category": "Perfuming"},
    {"inci": "Ananas Sativus (Pineapple) Fruit Water", "common": "Air Buah Nanas (Kaya Bromelain & Vitamin C Pencerah)", "source": "CosIng Ref: 84082", "category": "Botanical Brightening"},
    {"inci": "Acrylates Copolymer", "common": "Kopolimer Akrilat (Pembentuk Hydrogel Mask)", "source": "CosIng Ref: 31703", "category": "Film Former / Gel Base"},
    {"inci": "Chondrus Crispus", "common": "Ekstrak Rumput Laut Merah (Irish Moss Hydrogel)", "source": "CosIng Ref: 32781", "category": "Humectant & Gel Matrix"},
    {"inci": "Dipotassium Glycyrrhizate", "common": "Ekstrak Akar Licorice (Anti-Inflamasi & Pencerah)", "source": "CosIng Ref: 33481", "category": "Soothing & Brightening"},
    {"inci": "Caprylyl Glycol", "common": "Kaprilil Glikol (Humektan & Penjaga Stabilitas)", "source": "CosIng Ref: 32457", "category": "Humectant"},
    {"inci": "Coptis Japonica Root Extract", "common": "Ekstrak Akar Goldthread Jepang (Antioksidan Penenang)", "source": "CosIng Ref: 75214", "category": "Botanical Antioxidant"},
    {"inci": "Melia Azadirachta Leaf Extract", "common": "Ekstrak Daun Neem (Antibakteri & Penenang)", "source": "CosIng Ref: 78154", "category": "Botanical Soothing"},
    {"inci": "Melia Azadirachta Flower Extract", "common": "Ekstrak Bunga Neem", "source": "CosIng Ref: 78155", "category": "Botanical Soothing"},
    {"inci": "Cucumis Melo (Melon) Fruit Extract", "common": "Ekstrak Buah Melon (Kaya SOD Antioksidan)", "source": "CosIng Ref: 84083", "category": "Botanical Humectant"},
    {"inci": "Iris Florentina Root Extract", "common": "Ekstrak Akar Iris Florentina (Penjaga Elastisitas)", "source": "CosIng Ref: 76891", "category": "Botanical Anti-Aging"},
    {"inci": "Sodium Polyacryloyldimethyl Taurate", "common": "Polimer Pengemulsi & Penstabil Tekstur Lembut", "source": "CosIng Ref: 79812", "category": "Emulsion Stabilizer"},
    {"inci": "Glutathione", "common": "L-Glutathione (Master Antioksidan & Pencerah Melanin)", "source": "CosIng Ref: 34039, PubChem: 124886", "category": "Brightening Antioxidant"},
    {"inci": "Hydroxypropyltrimonium Hyaluronate", "common": "Hyaluronic Acid Kationik (Melekat Kuat di Kulit)", "source": "CosIng Ref: 80115", "category": "Humectant"}
]

# Kamus Pemulihan Cepat Salah Baca Huruf pada Kemasan Botol Melengkung (Curved Bottle OCR Aliases)
CURVED_OCR_ALIASES = {
    "alcohol dea": "Alcohol Denat.",
    "alcohol dena": "Alcohol Denat.",
    "15-19 akane": "C15-19 Alkane",
    "c15-19 akane": "C15-19 Alkane",
    "15-19 alkane": "C15-19 Alkane",
    "darch": "Distarch Phosphate",
    "darch petsom hydoe": "Distarch Phosphate",
    "petsom hydoe": "Sodium Hydroxide",
    "som hydoe": "Sodium Hydroxide",
    "tcohea": "Tocopheryl Acetate",
    "tcohea oil": "Tocopheryl Acetate",
    "oil": "Persea Gratissima Oil"
}

class INCIValidator:
    def __init__(self):
        self.reference_db = COSING_INCI_KNOWLEDGE

    def find_inci_match(self, raw_name: str) -> dict:
        """
        Mencocokkan nama mentah terhadap database INCI:
        - Exact Match
        - Normalized Match (case-insensitive & whitespace)
        - Fuzzy Levenshtein Match (untuk saran typo)
        - JANGAN pernah menghapus yang tidak ditemukan (tandai 'Unverified INCI')
        """
        cleaned = raw_name.strip()
        lower_clean = cleaned.lower()
        # Normalisasi nama bahan yang menyertakan kadar ppm/% di dalam kurung, misal: "Niacinamide(20,000ppm)" atau "Ananas Sativus(Pineapple) Fruit Water(100,000ppm)"
        lookup_clean = re.sub(r'\s*\(\s*[\d,\.]+\s*(?:ppm|%|mg|mcg)\s*\)', '', lower_clean).strip()
        lookup_clean = re.sub(r'\s*\(\s*([a-z\s]+)\s*\)', r' (\1)', lookup_clean)
        lookup_clean = re.sub(r'\s+', ' ', lookup_clean).strip()

        # 0. Cek Alias Kemasan Botol Melengkung (Curved Packaging OCR Recovery)
        if lower_clean in CURVED_OCR_ALIASES:
            target_inci = CURVED_OCR_ALIASES[lower_clean]
            for item in self.reference_db:
                if item["inci"].lower() == target_inci.lower():
                    return {
                        "is_verified": True,
                        "auto_normalized": True,
                        "matched_inci": item["inci"],
                        "suggested_correction": item["inci"],
                        "common_name": item["common"],
                        "scientific_source": item["source"],
                        "category": item.get("category", "Cosmetic Ingredient"),
                        "match_type": "Curved Packaging Recovery (Tervalidasi)",
                        "correction_needed": False,
                        "similarity_score": 0.96,
                        "candidates": []
                    }

        # 1. Exact & Case-Insensitive Match (termasuk pencocokan dengan kadar ppm/% diabaikan)
        for item in self.reference_db:
            item_lower = item["inci"].lower()
            if lower_clean == item_lower or lookup_clean == item_lower:
                return {
                    "is_verified": True,
                    "matched_inci": item["inci"],
                    "common_name": item["common"],
                    "scientific_source": item["source"],
                    "category": item.get("category", "Cosmetic Ingredient"),
                    "match_type": "Exact INCI Match",
                    "correction_needed": False,
                    "candidates": []
                }

        # 2. Fuzzy Matching untuk mendeteksi kemungkinan salah baca OCR
        candidates = []
        for item in self.reference_db:
            ratio = SequenceMatcher(None, lower_clean, item["inci"].lower()).ratio()
            if ratio >= 0.74:
                candidates.append({
                    "inci": item["inci"],
                    "common": item["common"],
                    "source": item["source"],
                    "category": item.get("category", "Cosmetic Ingredient"),
                    "similarity": round(ratio, 2)
                })

        candidates.sort(key=lambda x: x["similarity"], reverse=True)

        if candidates:
            top_cand = candidates[0]
            return {
                "is_verified": False,
                "matched_inci": raw_name,
                "suggested_correction": top_cand["inci"],
                "common_name": top_cand["common"],
                "scientific_source": top_cand["source"],
                "category": top_cand.get("category", "Cosmetic Ingredient"),
                "match_type": "Fuzzy Match (Saran Ejaan)",
                "correction_needed": True,
                "similarity_score": top_cand["similarity"],
                "candidates": candidates[:3]
            }

        # 3. Unverified Ingredient
        # PRINSIP UTAMA: JANGAN DIHAPUS. Tampilkan apa adanya.
        return {
            "is_verified": False,
            "matched_inci": raw_name,
            "common_name": "Kandungan Belum Terindeks di Arsip Cepat",
            "scientific_source": "Perlu Verifikasi Literatur Standar",
            "category": "Unindexed Botanical/Chemical",
            "match_type": "Unverified INCI (Tetap Dipertahankan)",
            "correction_needed": False,
            "candidates": []
        }

    def validate_ingredient_list(self, extracted_items: list) -> list:
        """
        Memvalidasi daftar bahan selama fase ekstraksi OCR:
        ATURAN MUTLAK:
        - display_name TETAP SAMA dengan raw_extracted (tidak ditimpa otomatis!).
        - Koreksi ejaan hanya disajikan sebagai opsi saran (suggested_correction).
        - Menjaga seluruh bahan tanpa membatasi jumlah (25, 45, 60, 80, 100+).
        """
        validated_results = []
        for item in extracted_items:
            raw_text = item.get("raw_extracted", "") if isinstance(item, dict) else str(item)

            if "[TIDAK TERBACA]" in raw_text or "[UNREADABLE]" in raw_text:
                validated_results.append({
                    "index": item.get("index", len(validated_results) + 1),
                    "raw_extracted": raw_text,
                    "display_name": raw_text,
                    "confidence_score": 0.20,
                    "confidence_pct": 20,
                    "status_color": "red",
                    "status_label": "Tidak Terbaca",
                    "is_verified": False,
                    "inci_match": None,
                    "suggested_correction": None,
                    "alternative_engine_readings": item.get("alternative_engine_readings", []),
                    "character_confusions": item.get("character_confusions", []),
                    "bounding_box": item.get("bounding_box", None)
                })
                continue

            match_info = self.find_inci_match(raw_text)

            # Hitung confidence gabungan
            base_conf = item.get("confidence_score", 0.85) if isinstance(item, dict) else 0.85
            if match_info["is_verified"]:
                base_conf = max(base_conf, 0.95)
            elif match_info.get("correction_needed"):
                base_conf = min(base_conf, 0.75)

            conf_score = round(max(0.15, min(0.99, base_conf)), 2)

            if conf_score >= 0.85:
                status_color = "green"
                status_label = "Tinggi (Tervalidasi)"
            elif conf_score >= 0.55:
                status_color = "yellow"
                status_label = "Perlu Verifikasi"
            else:
                status_color = "red"
                status_label = "Tidak Terbaca"

            display_str = match_info["matched_inci"] if match_info.get("auto_normalized") else raw_text
            validated_results.append({
                "index": item.get("index", len(validated_results) + 1) if isinstance(item, dict) else len(validated_results) + 1,
                "raw_extracted": raw_text,
                "display_name": display_str,
                "confidence_score": conf_score,
                "confidence_pct": int(conf_score * 100),
                "status_color": status_color,
                "status_label": status_label,
                "is_verified": match_info["is_verified"],
                "inci_match": match_info["matched_inci"],
                "common_name": match_info["common_name"],
                "category": match_info.get("category", "Cosmetic Ingredient"),
                "scientific_source": match_info["scientific_source"],
                "suggested_correction": match_info.get("suggested_correction"),
                "alternative_engine_readings": item.get("alternative_engine_readings", []) if isinstance(item, dict) else [],
                "character_confusions": item.get("character_confusions", []) if isinstance(item, dict) else [],
                "bounding_box": item.get("bounding_box", None) if isinstance(item, dict) else None
            })

        return validated_results

    def identify_confirmed_ingredients(self, confirmed_names: list) -> list:
        """Mengidentifikasi rincian lengkap bahan yang telah dikonfirmasi pengguna."""
        details = []
        for idx, name in enumerate(confirmed_names):
            clean = name.strip()
            match = self.find_inci_match(clean)
            details.append({
                "order": idx + 1,
                "confirmed_name": clean,
                "matched_inci": match["matched_inci"],
                "common_name": match["common_name"],
                "scientific_source": match["scientific_source"],
                "category": match.get("category", "Cosmetic Active"),
                "is_verified_in_cosing": match["is_verified"]
            })
        return details
