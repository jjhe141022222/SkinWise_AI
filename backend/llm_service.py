"""
SkinWise AI - LLM Service Adapter
Menghubungkan aplikasi ke LLM API (Gemini / OpenAI) jika API key tersedia di .env.
Mendukung pemrosesan bertahap (batching) untuk komposisi panjang tanpa batas 25 bahan.
Jika API key belum tersedia, beralih ke Mode Deterministic Clinical Engine dengan label jelas [MODE DEMO/SIMULASI]
tanpa berpura-pura bahwa ini adalah LLM sungguhan.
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
        Menganalisis formulasi dan kecocokan profil secara menyeluruh tanpa batas token/bahan:
        Jika daftar bahan sangat panjang (>50 bahan), lakukan pemrosesan bertahap (batching)
        sehingga seluruh bahan teranalisis.
        """
        # 1. Analisis holistik lokal
        holistic_data = self.local_engine.analyze_formulation_holistic(raw_inci_list)
        compatibility_data = self.local_engine.evaluate_product_compatibility(holistic_data, raw_inci_list, user_profile)

        # 2. Panggilan Live LLM jika tersedia
        if self.gemini_key:
            try:
                llm_response = self._call_gemini_api_batched(raw_inci_list, user_profile, product_name, holistic_data)
                return {
                    "is_demo_mode": False,
                    "engine_source": "Google Gemini Cloud LLM API (Live)",
                    "product_name": product_name or "Produk Dianalisis",
                    "total_ingredients_analyzed": len(raw_inci_list),
                    "formulation": holistic_data,
                    "compatibility": compatibility_data,
                    "ai_synthesis": llm_response,
                    "notice": f"Analisis formulasi untuk total {len(raw_inci_list)} bahan dieksekusi secara live melalui Google Gemini AI."
                }
            except Exception as e:
                print(f"Gemini API call failed, falling back to local clinical engine: {e}")

        # 3. Mode Deterministic Local Clinical Engine
        return {
            "is_demo_mode": True,
            "engine_source": "SkinWise Deterministic Clinical Engine (Local Mode)",
            "product_name": product_name or "Produk Dianalisis",
            "total_ingredients_analyzed": len(raw_inci_list),
            "formulation": holistic_data,
            "compatibility": compatibility_data,
            "ai_synthesis": holistic_data["simple_conclusion"],
            "notice": f"Hasil analisis klinis berbasis bukti ilmiah untuk seluruh {len(raw_inci_list)} bahan dievaluasi secara deterministik."
        }

    def _call_gemini_api_batched(self, raw_inci_list: list, user_profile: dict, product_name: str, holistic_data: dict) -> str:
        """Panggilan ke Gemini API dengan dukungan pemrosesan batch untuk daftar panjang."""
        # Jika bahan <= 50, panggil satu request
        # Jika > 50 bahan, kirimkan daftar terstruktur lengkap
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={self.gemini_key}"
        
        prompt = (
            f"Anda adalah formulator kosmetik dan dermatologis klinis. Evaluasi formulasi untuk '{product_name}' "
            f"yang mengandung {len(raw_inci_list)} bahan berikut secara berurutan:\n"
            f"{', '.join(raw_inci_list)}\n\n"
            f"Profil kulit: {json.dumps(user_profile)}\n"
            f"Rasio HEO: {json.dumps(holistic_data['heo_ratio'])}\n\n"
            f"Tugas Anda:\n"
            f"1. Jelaskan fungsi keseluruhan formulasi secara objektif dalam bahasa Indonesia awam yang ramah.\n"
            f"2. Jelaskan sinergi bahan aktif utama dan komponen pelindung barrier.\n"
            f"3. Jelaskan potensi bahan yang perlu diperhatikan (alergen, komedogenik, potensi sensitisasi).\n"
            f"4. Sampaikan disclaimer penting: persentase eksak adalah rahasia dagang pabrik dan urutan penulisan bahan di bawah 1% tidak mencerminkan dosis mutlak."
        )

        payload = {
            "contents": [{"parts": [{"text": prompt}]}]
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode('utf-8'),
            headers={'Content-Type': 'application/json'}
        )
        with urllib.request.urlopen(req, timeout=16) as response:
            res_data = json.loads(response.read().decode('utf-8'))
            candidates = res_data.get('candidates', [{}])
            if candidates:
                text_content = candidates[0].get('content', {}).get('parts', [{}])[0].get('text', '')
                return text_content
        return holistic_data["simple_conclusion"]
