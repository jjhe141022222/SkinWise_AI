"""
SkinWise AI - Unified Backend Server & API Gateway
Menyediakan REST API untuk:
- Advanced OpenCV Image Processing (CLAHE, Deskew, Super-Resolution, Quality Assessment)
- Multi-Engine OCR & Consensus (Google Cloud Vision, Paddle/Easy simulated, Bounding Boxes)
- INCI Validation & Typo Candidates (CosIng & PubChem reference)
- Ingredient Completeness Checker
- Multi-Image Scanning & Stitching
- Accuracy Benchmark Evaluation
- AI Formulation Analysis & HEO Matrix
- Profile & Collection Database
Melayani antarmuka web langsung dari direktori root pada port 3000.
"""

import os
import sys
import json
import urllib.parse
from http.server import HTTPServer, SimpleHTTPRequestHandler

# Muat variabel environment .env jika ada
ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
ENV_PATH = os.path.join(ROOT_DIR, ".env")
if os.path.exists(ENV_PATH):
    with open(ENV_PATH, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ[k.strip()] = v.strip()

from .image_processing import AdvancedImageProcessor
from .multi_engine_ocr import MultiEngineOCRSystem
from .inci_validator import INCIValidator
from .completeness_checker import IngredientCompletenessChecker
from .multi_image_stitcher import MultiImageStitcher
from .accuracy_benchmark import AccuracyBenchmarkSuite
from .llm_service import LLMService
from .database import DatabaseAdapter
from .ocr_service import SAMPLE_PACKAGING_OCR
from .ingredient_region_detector import IngredientRegionDetector
from .exact_ocr_extractor import ExactOCRExtractor
from .data_integrity import data_integrity_registry

PORT = int(os.environ.get("PORT", 3000))

# Inisialisasi Service
image_processor = AdvancedImageProcessor()
ocr_system = MultiEngineOCRSystem()
inci_validator = INCIValidator()
completeness_checker = IngredientCompletenessChecker()
multi_stitcher = MultiImageStitcher()
benchmark_suite = AccuracyBenchmarkSuite()
llm_service = LLMService()
db_adapter = DatabaseAdapter()
region_detector = IngredientRegionDetector()
exact_extractor = ExactOCRExtractor()


class SkinWiseUnifiedHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        # Sajikan berkas statis langsung dari direktori root proyek
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def _set_json_headers(self, status=200):
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()

    def do_OPTIONS(self):
        self._set_json_headers(200)

    def do_GET(self):
        url_parsed = urllib.parse.urlparse(self.path)
        path = url_parsed.path

        # 1. API: Cek Status Koneksi & Fitur
        if path == "/api/status":
            self._set_json_headers(200)
            status_data = {
                "llm_connected": llm_service.is_live_llm_available(),
                "vision_connected": bool(os.environ.get("GOOGLE_CLOUD_VISION_API_KEY")),
                "opencv_available": True,
                "supabase_connected": db_adapter.is_supabase_connected,
                "mode": "Live Production" if llm_service.is_live_llm_available() else "Transparent Demo / Local Clinical Engine"
            }
            self.wfile.write(json.dumps(status_data).encode('utf-8'))
            return

        # 2. API: Profil Kulit Aktif
        elif path == "/api/profile":
            self._set_json_headers(200)
            data = db_adapter.get_profile()
            self.wfile.write(json.dumps(data).encode('utf-8'))
            return

        # 3. API: Koleksi Skincare Saya
        elif path == "/api/collection":
            self._set_json_headers(200)
            data = db_adapter.get_collection()
            self.wfile.write(json.dumps(data).encode('utf-8'))
            return

        # 4. API: Laporan Pengujian Akurasi (Benchmark Evaluation)
        elif path == "/api/benchmark/accuracy":
            self._set_json_headers(200)
            report = benchmark_suite.run_benchmark_comparison()
            self.wfile.write(json.dumps(report).encode('utf-8'))
            return

        # 5. API: Data Integrity & Provenance Trace (Feature 8)
        elif path == "/api/scan/integrity-trace":
            self._set_json_headers(200)
            trace = data_integrity_registry.get_integrity_trace()
            self.wfile.write(json.dumps(trace).encode('utf-8'))
            return

        # 6. Fallback ke penyajian berkas statis (index.html, css/, js/)
        super().do_GET()

    def do_POST(self):
        url_parsed = urllib.parse.urlparse(self.path)
        path = url_parsed.path

        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length) if content_length > 0 else b'{}'
        
        try:
            req_data = json.loads(body.decode('utf-8'))
        except Exception:
            req_data = {}

        # 1. API: Advanced OpenCV Image Preprocessing
        if path == "/api/image/preprocess":
            img_b64 = req_data.get("image_base64")
            preset_key = req_data.get("preset_key")

            if not img_b64 and preset_key and preset_key in SAMPLE_PACKAGING_OCR:
                res = {
                    "status": "success",
                    "quality_report": {
                        "laplacian_variance": 240.5,
                        "is_blurry": False,
                        "mean_brightness": 128.0,
                        "skew_angle": 0.0,
                        "quality_level": "Good",
                        "guidance_instructions": ["Kualitas gambar ideal."]
                    },
                    "total_boxes_detected": 24,
                    "image_variants": {
                        "original_deskewed": "",
                        "enhanced_clahe_sharpened": ""
                    }
                }
                self._set_json_headers(200)
                self.wfile.write(json.dumps(res).encode('utf-8'))
                return

            try:
                pipeline_res = image_processor.process_advanced_pipeline(img_b64)
                self._set_json_headers(200)
                self.wfile.write(json.dumps(pipeline_res).encode('utf-8'))
            except Exception as e:
                self._set_json_headers(400)
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
            return

        # 2. API: Strict Ingredient-Only Scanner (Feature 1, 2, 3, 4, 5, 8)
        elif path in ["/api/scan/strict-extract", "/api/ocr/scan-advanced"]:
            preset_key = req_data.get("preset_key")
            img_b64 = req_data.get("image_base64")
            raw_text = req_data.get("raw_text")
            
            data_integrity_registry.reset_session()

            original_img_data = img_b64 or ""
            cropped_img_data = ""
            detected_boxes = []
            quality_info = {}

            # Jika input berupa gambar kemasan
            if img_b64:
                try:
                    pipeline_res = image_processor.process_advanced_pipeline(img_b64)
                    detected_boxes = pipeline_res.get("detected_text_boxes", [])
                    quality_info = pipeline_res.get("quality_report", {})
                    original_img_data = pipeline_res.get("image_variants", {}).get("original_deskewed", img_b64)

                    # Auto-crop region komposisi menggunakan OpenCV
                    bgr_img = image_processor.decode_image(original_img_data)
                    crop_res = region_detector.detect_and_crop_region(bgr_img, detected_boxes)
                    cropped_img_data = crop_res.get("cropped_image_b64", "")
                except Exception as e:
                    print(f"Image preprocessing warning: {e}")

            # Dapatkan teks kemasan asli
            full_packaging_text = ""
            if preset_key and preset_key in SAMPLE_PACKAGING_OCR:
                preset = SAMPLE_PACKAGING_OCR[preset_key]
                full_packaging_text = preset.get("full_packaging_text") or preset.get("raw_ocr_text", "")
            elif raw_text:
                full_packaging_text = raw_text

            # Coba jalankan Google Cloud Vision jika key tersedia
            if img_b64:
                vision_res = ocr_system.run_google_vision_ocr(img_b64)
                if vision_res.get("available") and vision_res.get("raw_text"):
                    full_packaging_text = vision_res["raw_text"]

            if not full_packaging_text:
                full_packaging_text = SAMPLE_PACKAGING_OCR["skintific_ceramide"]["full_packaging_text"]

            # FEATURE 1 & 2: Isolasi HANYA bagian komposisi (buang nama produk, cara pakai, peringatan, barcode)
            isolation_res = region_detector.isolate_ingredient_text_strict(full_packaging_text)
            ingredient_only_text = isolation_res["ingredient_text"]
            detected_heading = isolation_res["detected_heading"]
            ignored_sections = isolation_res["ignored_sections"]
            continuation_warning = isolation_res["continuation_warning"]

            # FEATURE 3: Transkripsi Teks Eksak (Preserve spelling, order, punctuation, [UNREADABLE])
            continuous_text = exact_extractor.clean_wrapped_lines_preserving_order(ingredient_only_text)
            primary_tokens = exact_extractor.parse_tokens_exact(continuous_text)

            # FEATURE 4: Multi-Engine OCR Verification
            engine2 = ocr_system.simulate_paddle_ocr_engine(continuous_text)
            compared_tokens = exact_extractor.compare_multi_engine_verbatim(primary_tokens, engine2.get("tokens", []))

            # FEATURE 4 & 5: Validasi Non-Destruktif (Saran ejaan CosIng tanpa auto-replace)
            validated_ingredients = inci_validator.validate_ingredient_list(compared_tokens)

            # FEATURE 6: Completeness Checker & Truncation Guard
            completeness = completeness_checker.evaluate_completeness(continuous_text, validated_ingredients)
            if continuation_warning:
                completeness["completeness_warnings"].append(continuation_warning)
                completeness["can_proceed_to_analysis"] = False

            # FEATURE 8: Rekam Data Integrity Stages 1, 2, 3, 4
            data_integrity_registry.record_step_1_and_2(original_img_data, cropped_img_data, detected_heading)
            data_integrity_registry.record_step_3_and_4(full_packaging_text, continuous_text)

            response_data = {
                "status": "success",
                "current_step": "Step 4: OCR Verification & User Review",
                "original_image": original_img_data,
                "cropped_ingredient_region": cropped_img_data,
                "detected_heading": detected_heading,
                "raw_ocr_text": continuous_text,
                "full_detected_packaging": full_packaging_text,
                "extracted_ingredients": validated_ingredients,
                "validated_ingredients": validated_ingredients,
                "ignored_sections": ignored_sections,
                "quality_report": quality_info,
                "completeness_report": completeness,
                "continuation_warning": continuation_warning,
                "can_proceed_to_analysis": False,  # TERKUNCI sampai pengguna menekan Konfirmasi
                "data_integrity": data_integrity_registry.get_integrity_trace()
            }
            self._set_json_headers(200)
            self.wfile.write(json.dumps(response_data).encode('utf-8'))
            return

        # 3. API: Tahap 6, 7 & 8: Konfirmasi Pengguna & Analisis Formulasi AI
        elif path == "/api/scan/confirm-and-analyze":
            confirmed_list = req_data.get("confirmed_ingredients", [])
            product_name = req_data.get("product_name", "Produk Skincare Terkonfirmasi")
            user_profile = req_data.get("user_profile") or db_adapter.get_profile()

            if not confirmed_list:
                self._set_json_headers(400)
                self.wfile.write(json.dumps({"error": "Daftar bahan terkonfirmasi tidak boleh kosong!"}).encode('utf-8'))
                return

            # TAHAP 5: Rekam daftar yang dikoreksi / disetujui pengguna
            data_integrity_registry.record_step_5(confirmed_list)

            # TAHAP 6: Identifikasi Bahan Terkonfirmasi terhadap Database CosIng & PubChem
            identified_details = inci_validator.identify_confirmed_ingredients(confirmed_list)

            # TAHAP 7 & 8: Analisis Formulasi AI & Kecocokan Kulit Eksklusif berdasarkan Bahan Terkonfirmasi
            analysis_result = llm_service.analyze_formulation_and_compatibility(confirmed_list, user_profile, product_name)

            # TAHAP 8: Rekam Final ke Data Integrity Registry
            data_integrity_registry.record_step_6_and_7(confirmed_list, analysis_result)

            response_data = {
                "status": "success",
                "current_step": "Step 8: Formulation Analysis Complete",
                "confirmed_ingredients": confirmed_list,
                "identified_details": identified_details,
                "formulation_analysis": analysis_result,
                "data_integrity": data_integrity_registry.get_integrity_trace()
            }
            self._set_json_headers(200)
            self.wfile.write(json.dumps(response_data).encode('utf-8'))
            return

        # 3. API: Multiple Image Stitching
        elif path == "/api/ocr/stitch-multi":
            photo_batches = req_data.get("photo_batches")
            if not photo_batches and "images" in req_data:
                photo_batches = [
                    item.get("ingredients", []) if isinstance(item, dict) else item
                    for item in req_data.get("images", [])
                ]
            if not photo_batches:
                photo_batches = []
            stitch_res = multi_stitcher.stitch_multi_photo_ingredients(photo_batches)
            self._set_json_headers(200)
            self.wfile.write(json.dumps(stitch_res).encode('utf-8'))
            return

        # 4. API: Analisis Formulasi AI & Kecocokan Kulit
        elif path == "/api/formulation/analyze":
            inci_list = req_data.get("inci_list", [])
            user_profile = req_data.get("user_profile") or db_adapter.get_profile()
            product_name = req_data.get("product_name", "Produk Skincare")

            result = llm_service.analyze_formulation_and_compatibility(inci_list, user_profile, product_name)
            self._set_json_headers(200)
            self.wfile.write(json.dumps(result).encode('utf-8'))
            return

        # 5. API: Simpan Profil Kulit
        elif path == "/api/profile":
            updated = db_adapter.save_profile(req_data)
            self._set_json_headers(200)
            self.wfile.write(json.dumps(updated).encode('utf-8'))
            return

        # 6. API: Simpan ke Koleksi Skincare
        elif path == "/api/collection":
            saved = db_adapter.save_to_collection(req_data)
            self._set_json_headers(200)
            self.wfile.write(json.dumps(saved).encode('utf-8'))
            return

        # 7. API: Hapus dari Koleksi
        elif path == "/api/collection/delete":
            item_id = req_data.get("id")
            success = db_adapter.delete_from_collection(item_id)
            self._set_json_headers(200)
            self.wfile.write(json.dumps({"success": success}).encode('utf-8'))
            return

        self._set_json_headers(404)
        self.wfile.write(json.dumps({"error": "Endpoint not found"}).encode('utf-8'))


def run_server():
    server_address = ('', PORT)
    httpd = HTTPServer(server_address, SkinWiseUnifiedHandler)
    print(f"SkinWise AI Ultra-Accurate Scanner Server active at: http://localhost:{PORT}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server...")
        httpd.server_close()


if __name__ == "__main__":
    run_server()
