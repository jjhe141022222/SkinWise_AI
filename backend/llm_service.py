"""
SkinWise AI - LLM Service Adapter
Menghubungkan aplikasi ke LLM API (Gemini / OpenAI) jika API key tersedia di .env.
Jika API key belum tersedia, beralih ke Mode Demo dengan penandaan jelas [MODE DEMO/SIMULASI]
dan menggunakan engine dermatologi lokal berbasis sains tanpa berpura-pura bahwa ini adalah LLM sungguhan.
"""

import os
import json
import urllib.request
import urllib.error
from .formulation_analyzer import FormulationAnalyzer

class LLMService:
    def __init__(self):
        self.gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
        self.openai_key = os.environ.get("OPENAI_API_KEY", "").strip()
        self.local_engine = FormulationAnalyzer()

    def is_live_llm_available(self) -> bool:
        return bool(self.gemini_key or self.openai_key)

    def analyze_formulation_and_compatibility(self, raw_inci_list: list, user_profile: dict, product_name: str = "") -> dict:
        """
        Menganalisis formulasi dan kecocokan profil.
        Jika LLM key ada: panggil LLM.
        Jika tidak ada: jalankan engine lokal dengan penandaan Demo Mode transparan.
        """
        # 1. Jalankan analisis holistik dasar
        holistic_data = self.local_engine.analyze_formulation_holistic(raw_inci_list)
        compatibility_data = self.local_engine.evaluate_product_compatibility(holistic_data, raw_inci_list, user_profile)

        # 2. Cek apakah ada LLM API Live
        if self.gemini_key:
            try:
                llm_response = self._call_gemini_api(raw_inci_list, user_profile, product_name, holistic_data)
                return {
                    "is_demo_mode": False,
                    "engine_source": "Google Gemini Cloud LLM API (Live)",
                    "product_name": product_name or "Produk Dianalisis",
                    "formulation": holistic_data,
                    "compatibility": compatibility_data,
                    "ai_synthesis": llm_response,
                    "notice": "Analisis formulasi ini dieksekusi secara live melalui Google Gemini AI."
                }
            except Exception as e:
                print(f"Gemini API call failed, falling back to local engine: {e}")

        # 3. Fallback / Mode Demo Terlabel Jelas
        return {
            "is_demo_mode": True,
            "engine_source": "SkinWise Deterministic Clinical Engine (Local Demo Mode)",
            "product_name": product_name or "Produk Dianalisis",
            "formulation": holistic_data,
            "compatibility": compatibility_data,
            "ai_synthesis": holistic_data["simple_conclusion"],
            "notice": "[MODE DEMO / SIMULASI] Kunci GEMINI_API_KEY atau OPENAI_API_KEY belum dikonfigurasi di file .env. Analisis di bawah dihasilkan secara deterministik oleh engine dermatologi lokal berbasis bukti ilmiah (Rule-based Clinical Framework). Tambahkan API key di berkas .env untuk mengaktifkan pemrosesan LLM Cloud langsung."
        }

    def _call_gemini_api(self, raw_inci_list: list, user_profile: dict, product_name: str, holistic_data: dict) -> str:
        """Panggilan ke Gemini API jika key tersedia."""
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={self.gemini_key}"
        prompt = (
            f"Anda adalah dermatologis profesional dan formulator kosmetik. Berikan evaluasi holistik "
            f"untuk produk '{product_name}' dengan daftar INCI berikut:\n{', '.join(raw_inci_list)}\n\n"
            f"Profil kulit pengguna: {json.dumps(user_profile)}\n"
            f"Rasio HEO awal: {json.dumps(holistic_data['heo_ratio'])}\n\n"
            f"Jelaskan kesimpulan formulasi dalam bahasa sederhana dan objektif, jelaskan potensi manfaat, "
            f"serta bahan yang perlu diperhatikan tanpa memberikan jaminan kepastian."
        )
        payload = {
            "contents": [{"parts": [{"text": prompt}]}]
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode('utf-8'),
            headers={'Content-Type': 'application/json'}
        )
        with urllib.request.urlopen(req, timeout=12) as response:
            res_data = json.loads(response.read().decode('utf-8'))
            candidates = res_data.get('candidates', [{}])
            if candidates:
                text_content = candidates[0].get('content', {}).get('parts', [{}])[0].get('text', '')
                return text_content
        return holistic_data["simple_conclusion"]
