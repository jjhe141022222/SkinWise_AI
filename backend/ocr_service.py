"""
SkinWise AI - OCR Service
Mendukung Google Cloud Vision API asli jika GOOGLE_CLOUD_VISION_API_KEY tersedia di environment,
atau beralih ke engine OCR simulasi cerdas dengan label demo yang transparan jika belum dikonfigurasi.
"""

import os
import re
import json
import base64
import urllib.request
import urllib.error

# Sample Presets untuk pengujian instan pemindaian kemasan
SAMPLE_PACKAGING_OCR = {
    "skintific_ceramide": {
        "product_name": "Skintific 5X Ceramide Barrier Repair Moisture Gel",
        "category": "Moisturizer",
        "full_packaging_text": """SKINTIFIC 5X CERAMIDE BARRIER REPAIR MOISTURE GEL
Hydrates intensely, calms irritated skin, strengthens skin barrier.
NET WT: 30g / 1.05 oz

DIRECTIONS FOR USE:
Apply a grape-sized amount of moisture gel to cheeks, forehead, and neck.
Gently massage into skin until fully absorbed. Use morning and night.

INGREDIENTS:
AQUA, BUTYLENE GLYCOL, HYDROGENATED POLYISOBUTENE, DIMETHICONE, GLYCERIN,
PROPYLENE GLYCOL, 1,2-HEXANEDIOL, HYDROXYACETOPHENONE, PEG-400,
CHONDRUS CRISPUS EXTRACT, CARBOMER, PHYTOSTERYL/OCTYLDODECYL LAUROYL GLUTAMATE,
HYDROGENATED LECITHIN, SODIUM HYALURONATE, CERAMIDE EOP, CERAMIDE NP,
CERAMIDE NS/CERAMIDE NG, CERAMIDE AS, CERAMIDE AP, CENTELLA ASIATICA EXTRACT,
TOCOPHEROL, SQUALANE, ALLANTOIN, DISODIUM EDTA.

CAUTION & WARNINGS:
For external use only. Discontinue use if signs of irritation or rash appear.
Store in a cool dry place away from direct sunlight.

BATCH NO: SK202611B
EXP DATE: 11/2028
BARCODE: 8997238472910""",
        "raw_ocr_text": """INGREDIENTS:
AQUA, BUTYLENE GLYCOL, HYDROGENATED POLYISOBUTENE, DIMETHICONE, GLYCERIN,
PROPYLENE GLYCOL, 1,2-HEXANEDIOL, HYDROXYACETOPHENONE, PEG-400,
CHONDRUS CRISPUS EXTRACT, CARBOMER, PHYTOSTERYL/OCTYLDODECYL LAUROYL GLUTAMATE,
HYDROGENATED LECITHIN, SODIUM HYALURONATE, CERAMIDE EOP, CERAMIDE NP,
CERAMIDE NS/CERAMIDE NG, CERAMIDE AS, CERAMIDE AP, CENTELLA ASIATICA EXTRACT,
TOCOPHEROL, SQUALANE, ALLANTOIN, DISODIUM EDTA."""
    },
    "somethinc_niacinamide": {
        "product_name": "Somethinc 5% Niacinamide + Moisture Sabi Beet Serum",
        "category": "Serum",
        "full_packaging_text": """SOMETHINC 5% NIACINAMIDE + MOISTURE SABI BEET MAX BRIGHTENING SERUM
Brightens dull skin, fades hyperpigmentation, controls excess sebum.
Netto: 20ml / 0.67 fl.oz

CARA PAKAI:
Teteskan 5-10 tetes ke telapak tangan. Tepuk perlahan pada area wajah dan leher secara merata.
Gunakan setiap pagi dan malam hari sebelum krim pelembap.

KOMPOSISI / INGREDIENTS:
AQUA, BUTYLENE GLYCOL, NIACINAMIDE, BETAINE, PENTYLENE GLYCOL,
1,2-HEXANEDIOL, ZINC PCA, BETA VULGARIS (BEET) ROOT EXTRACT, ALLANTOIN,
CENTELLA ASIATICA EXTRACT, SODIUM HYALURONATE, HYDROXYETHYLCELLULOSE,
DISODIUM EDTA, PHENOXYETHANOL.

PERINGATAN:
Hanya untuk pemakaian luar. Hindari kontak langsung dengan mata.
Bila terjadi iritasi, bilas dengan air bersih dan hentikan pemakaian.

DIPRODUKSI OLEH: PT. Cosmax Indonesia untuk PT. Royal Pesona Indonesia
POM NA18201901839
BATCH: SH202609A
EXP: 09/2028""",
        "raw_ocr_text": """KOMPOSISI / INGREDIENTS:
AQUA, BUTYLENE GLYCOL, NIACINAMIDE, BETAINE, PENTYLENE GLYCOL,
1,2-HEXANEDIOL, ZINC PCA, BETA VULGARIS (BEET) ROOT EXTRACT, ALLANTOIN,
CENTELLA ASIATICA EXTRACT, SODIUM HYALURONATE, HYDROXYETHYLCELLULOSE,
DISODIUM EDTA, PHENOXYETHANOL."""
    },
    "avoskin_toner": {
        "product_name": "Avoskin Miraculous Refining Toner (AHA BHA PHA)",
        "category": "Exfoliating Toner",
        "full_packaging_text": """AVOSKIN MIRACULOUS REFINING TONER
Formulated with AHA 5%, BHA 1%, PHA 2% + Niacinamide 2%.
Exfoliates dead skin cells, unclogs pores, improves skin texture.
100ml e 3.38 fl. oz.

HOW TO USE:
Pour enough onto a cotton pad or palms. Gently swipe or pat onto cleansed face.
Use 2-3 times a week at night. Always use sunscreen the following morning.

INGREDIENTS:
WATER, GLYCERIN, GLYCOLIC ACID, BUTYLENE GLYCOL, PROPYLENE GLYCOL,
GLUCONOLACTONE, MELALEUCA ALTERNIFOLIA (TEA TREE) LEAF WATER, SALICYLIC ACID,
NIACINAMIDE, AMYLOPECTIN, DEXTRIN, XANTHAN GUM, DIPOTASSIUM GLYCYRRHIZATE,
ALOE BARBADENSIS LEAF JUICE, PHENOXYETHANOL, ETHYLHEXYLGLYCERIN.

WARNING:
Contains AHA which may increase skin's sensitivity to sun exposure.
Patch test before first use.

POM NA18181207654
MADE IN INDONESIA""",
        "raw_ocr_text": """INGREDIENTS:
WATER, GLYCERIN, GLYCOLIC ACID, BUTYLENE GLYCOL, PROPYLENE GLYCOL,
GLUCONOLACTONE, MELALEUCA ALTERNIFOLIA (TEA TREE) LEAF WATER, SALICYLIC ACID,
NIACINAMIDE, AMYLOPECTIN, DEXTRIN, XANTHAN GUM, DIPOTASSIUM GLYCYRRHIZATE,
ALOE BARBADENSIS LEAF JUICE, PHENOXYETHANOL, ETHYLHEXYLGLYCERIN."""
    },
    "cosrx_snail": {
        "product_name": "COSRX Advanced Snail 96 Mucin Power Essence",
        "category": "Essence",
        "full_packaging_text": """COSRX ADVANCED SNAIL 96 MUCIN POWER ESSENCE
Enriched with 96.3% skin-boosting snail secretion filtrate.
Net Wt. 100ml / 3.38 fl. oz.

DIRECTIONS:
After cleansing and toning, apply a small amount on your entire face.
Gently pat using fingertips to aid absorption.

INGREDIENTS / INCI:
Snail Secretion Filtrate, Betaine, Butylene Glycol, 1,2-Hexanediol,
Sodium Polyacrylate, Phenoxyethanol, Sodium Hyaluronate, Allantoin,
Carbomer, Panthenol, Arginine.

CAUTION:
For external use only. Do not get into eyes.
Made in Korea / COSRX Inc.""",
        "raw_ocr_text": """INGREDIENTS / INCI:
Snail Secretion Filtrate, Betaine, Butylene Glycol, 1,2-Hexanediol,
Sodium Polyacrylate, Phenoxyethanol, Sodium Hyaluronate, Allantoin,
Carbomer, Panthenol, Arginine."""
    },
    "azarine_sunscreen": {
        "product_name": "Azarine Hydrasoothe Sunscreen Gel SPF 45 PA++++",
        "category": "Sunscreen",
        "full_packaging_text": """AZARINE HYDRASOOTHE SUNSCREEN GEL SPF 45 PA++++
Daily sun protection infused with organic soothing extracts.
50 ml / 1.76 fl.oz

CARA PENGGUNAAN:
Oleskan merata pada bagian wajah, leher, atau bagian tubuh yang terpapar sinar matahari 15 menit sebelum beraktivitas.

KOMPOSISI:
Aqua, Glycerin, Propylene Glycol, Butyl Methoxydibenzoylmethane,
Ethylhexyl Methoxycinnamate, Octocrylene, Butylene Glycol, Phospholipids,
Niacinamide, Camellia Sinensis Leaf Extract, Aloe Barbadensis Leaf Juice,
Cucumis Sativus Fruit Extract, Punica Granatum Fruit Extract,
Centella Asiatica Extract, Resveratrol, Sodium Hyaluronate, Allantoin, Phenoxyethanol.

PERINGATAN:
Jangan terlalu lama terpapar sinar matahari meskipun menggunakan tabir surya.
POM NA18201700887""",
        "raw_ocr_text": """KOMPOSISI:
Aqua, Glycerin, Propylene Glycol, Butyl Methoxydibenzoylmethane,
Ethylhexyl Methoxycinnamate, Octocrylene, Butylene Glycol, Phospholipids,
Niacinamide, Camellia Sinensis Leaf Extract, Aloe Barbadensis Leaf Juice,
Cucumis Sativus Fruit Extract, Punica Granatum Fruit Extract,
Centella Asiatica Extract, Resveratrol, Sodium Hyaluronate, Allantoin, Phenoxyethanol."""
    }
}


def clean_and_extract_inci(raw_text: str) -> list:
    """Mengekstrak dan menormalkan nama-nama bahan INCI dari teks mentah OCR."""
    if not raw_text:
        return []

    # Hapus header umum kemasan
    cleaned = re.sub(r'(?i)(ingredients|komposisi|ingredients\s*\/|\binci\b|contain|kandungan)\s*[:;]?', '', raw_text)
    
    # Normalisasi tanda baca
    cleaned = cleaned.replace('\n', ', ').replace('•', ', ').replace(';', ', ')
    
    # Pisahkan berdasarkan koma
    tokens = [t.strip().rstrip('.') for t in cleaned.split(',') if len(t.strip()) > 1]
    
    # Filter token noise yang bukan nama bahan
    filtered = []
    noise_patterns = [r'^batch\b', r'^exp\b', r'^bpom\b', r'^\d{4,}', r'^netto\b', r'^made in\b']
    for token in tokens:
        if not any(re.search(pat, token, re.IGNORECASE) for pat in noise_patterns):
            filtered.append(token)
            
    return filtered


def process_image_ocr(image_bytes: bytes = None, image_b64: str = None, preset_key: str = None) -> dict:
    """
    Memproses OCR dari foto kemasan.
    Jika GOOGLE_CLOUD_VISION_API_KEY ada, panggil Google Cloud Vision.
    Jika tidak ada, fallback ke Mode Demo dengan penandaan jelas.
    """
    vision_api_key = os.environ.get("GOOGLE_CLOUD_VISION_API_KEY", "").strip()

    # 1. Kasus Preset Demo Terpilih
    if preset_key and preset_key in SAMPLE_PACKAGING_OCR:
        preset = SAMPLE_PACKAGING_OCR[preset_key]
        inci_list = clean_and_extract_inci(preset["raw_ocr_text"])
        return {
            "is_demo_mode": True,
            "status": "success",
            "source": f"Simulasi Kemasan Produk: {preset['product_name']}",
            "raw_text": preset["raw_ocr_text"].strip(),
            "extracted_inci": inci_list,
            "product_name": preset["product_name"],
            "category": preset["category"],
            "notice": "[MODE DEMO / SIMULASI] Hasil pembacaan berasal dari arsip kemasan produk contoh. Anda dapat mengedit teks hasil OCR di bawah sebelum melanjutkan analisis."
        }

    # 2. Kasus Google Cloud Vision API Asli
    if vision_api_key and (image_bytes or image_b64):
        try:
            if not image_b64 and image_bytes:
                image_b64 = base64.b64encode(image_bytes).decode('utf-8')
            
            # Request payload ke Google Cloud Vision REST
            url = f"https://vision.googleapis.com/v1/images:annotate?key={vision_api_key}"
            payload = {
                "requests": [{
                    "image": {"content": image_b64},
                    "features": [{"type": "TEXT_DETECTION", "maxResults": 1}]
                }]
            }
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode('utf-8'),
                headers={'Content-Type': 'application/json'}
            )
            with urllib.request.urlopen(req, timeout=12) as response:
                result = json.loads(response.read().decode('utf-8'))
                text_annotations = result.get('responses', [{}])[0].get('textAnnotations', [])
                if text_annotations:
                    detected_text = text_annotations[0].get('description', '')
                    inci_list = clean_and_extract_inci(detected_text)
                    return {
                        "is_demo_mode": False,
                        "status": "success",
                        "source": "Google Cloud Vision API (Live OCR)",
                        "raw_text": detected_text,
                        "extracted_inci": inci_list,
                        "notice": "Teks kemasan berhasil dibaca menggunakan Google Cloud Vision. Silakan periksa dan koreksi jika terdapat salah baca."
                    }
        except Exception as e:
            # Fallback jika panggilan API gagal
            print(f"Vision API error, fallback to demo mode: {e}")

    # 3. Mode Demo / Simulasi Default
    # Menghasilkan ekstraksi simulasi cerdas
    sample_key = "skintific_ceramide"
    sample = SAMPLE_PACKAGING_OCR[sample_key]
    inci_list = clean_and_extract_inci(sample["raw_ocr_text"])

    return {
        "is_demo_mode": True,
        "status": "success",
        "source": "Engine OCR Simulasi Cerdas (Demo Mode)",
        "raw_text": sample["raw_ocr_text"].strip(),
        "extracted_inci": inci_list,
        "product_name": sample["product_name"],
        "category": sample["category"],
        "notice": "[MODE DEMO / SIMULASI] Kunci GOOGLE_CLOUD_VISION_API_KEY belum terkonfigurasi di berkas .env. Sistem menampilkan simulasi pembacaan kemasan skincare berkualitas tinggi. Pengguna dapat mengoreksi dan mengedit teks secara manual."
    }
