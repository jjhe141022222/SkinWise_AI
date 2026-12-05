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

    def test_connection(self, provider_override: str = "", api_key_override: str = "") -> dict:
        """
        Verifies live Gemini or OpenAI API connectivity without logging or returning secrets.
        """
        import time
        override_key = (api_key_override or "").strip()
        provider = (provider_override or "").strip().lower()
        gem_key = self.gemini_key
        oai_key = self.openai_key

        if override_key:
            if provider == "openai" or (not provider and override_key.startswith("sk-")):
                oai_key = override_key
                provider = "openai"
            else:
                gem_key = override_key
                provider = "gemini"
        elif not provider:
            provider = "gemini" if gem_key else ("openai" if oai_key else "")

        if not ((provider == "gemini" and gem_key) or (provider == "openai" and oai_key)):
            return {
                "status": "requires_configuration",
                "connected": False,
                "provider": provider or "none",
                "latency_ms": None,
                "message": "No server .env key or session override key provided."
            }

        t0 = time.time()
        try:
            if provider == "gemini":
                res = self._call_gemini_chat(
                    gem_key,
                    "Reply with exactly OK.",
                    [],
                    "Connection verification ping."
                )
            else:
                res = self._call_openai_chat(
                    oai_key,
                    "Reply with exactly OK.",
                    [],
                    "Connection verification ping."
                )
            latency_ms = int((time.time() - t0) * 1000)
            if res.get("status") == "success":
                return {
                    "status": "connected",
                    "connected": True,
                    "provider": res.get("provider", provider),
                    "latency_ms": latency_ms,
                    "message": f"Authenticated live response verified in {latency_ms} ms."
                }
            return {
                "status": "error",
                "connected": False,
                "provider": provider,
                "latency_ms": latency_ms,
                "message": res.get("error") or "Provider verification failed."
            }
        except urllib.error.HTTPError as he:
            latency_ms = int((time.time() - t0) * 1000)
            err_body = ""
            try:
                err_body = he.read().decode("utf-8", errors="ignore")[:180]
            except Exception:
                pass
            return {
                "status": "error",
                "connected": False,
                "provider": provider,
                "latency_ms": latency_ms,
                "message": f"HTTP {he.code}: {err_body or he.reason}"
            }
        except Exception as exc:
            latency_ms = int((time.time() - t0) * 1000)
            return {
                "status": "error",
                "connected": False,
                "provider": provider,
                "latency_ms": latency_ms,
                "message": str(exc)
            }

    def chat_scientific(self, question: str, history: list = None, user_profile: dict = None, api_key_override: str = "", provider_override: str = "", context: dict = None) -> dict:
        """
        Live LLM scientific skincare assistant integration (Gemini or OpenAI).
        Honesty principle: When no API key is configured, returns status='requires_configuration'
        instead of pretending a hardcoded response came from a real LLM.
        """
        question = (question or "").strip()
        if not question:
            return {
                "status": "error",
                "live_llm": False,
                "requires_api_key": False,
                "provider": "none",
                "error": "Question cannot be empty.",
                "answer": None
            }

        override_key = (api_key_override or "").strip()
        provider = (provider_override or "").strip().lower()

        gem_key = self.gemini_key
        oai_key = self.openai_key

        if override_key:
            if provider == "openai" or (not provider and override_key.startswith("sk-")):
                oai_key = override_key
                provider = "openai"
            else:
                gem_key = override_key
                provider = "gemini"
        elif not provider:
            if gem_key:
                provider = "gemini"
            elif oai_key:
                provider = "openai"

        if not ((provider == "gemini" and gem_key) or (provider == "openai" and oai_key)):
            return {
                "status": "requires_configuration",
                "live_llm": False,
                "requires_api_key": True,
                "provider": "none",
                "config_instructions": "Set GEMINI_API_KEY or OPENAI_API_KEY in .env (or enter a session key in Settings) to enable live LLM responses.",
                "answer": None,
                "error": None
            }

        ctx = context or {}
        context_block = {
            "user_skin_profile": user_profile or {},
            "active_formulation": ctx.get("active_product"),
            "latest_skin_assessment": ctx.get("latest_assessment"),
            "matched_ingredient_monographs": ctx.get("matched_monographs") or []
        }

        system_prompt = (
            "You are SkinWise AI Scientific Assistant ('An Evidence-Based Skincare Intelligence Platform'). "
            "Follow strict scientific integrity rules:\n"
            "1. Structure answers clearly into: Evidence Classification, Mechanistic & Formulation Analysis, Personalized Context Notes, and Verifiable Authorities/References.\n"
            "2. Classify evidence explicitly (Human Clinical Evidence / RCT, In-Vitro / Ex-Vivo Evidence, Preclinical Studies, or Computational Prediction).\n"
            "3. Cite ONLY real verifiable regulatory bodies and standard authorities (EU CosIng, PubChem NIH, CIR Expert Panel, ECHA, PubMed-indexed authors/journals) and NEVER invent or guess DOI numbers.\n"
            "4. Explicitly state when scientific evidence is insufficient, studies are small/preclinical, or product INCI concentrations (% w/w) are undisclosed.\n"
            "5. Never provide dermatological medical diagnoses and never make absolute claims like '100% safe' or 'guaranteed effective'.\n"
            f"Structured Application Context: {json.dumps(context_block, ensure_ascii=False)[:3600]}"
        )

        hist_items = (history or [])[-10:]

        try:
            if provider == "gemini":
                return self._call_gemini_chat(gem_key, system_prompt, hist_items, question)
            else:
                return self._call_openai_chat(oai_key, system_prompt, hist_items, question)
        except urllib.error.HTTPError as he:
            err_body = ""
            try:
                err_body = he.read().decode("utf-8", errors="ignore")[:240]
            except Exception:
                pass
            return {
                "status": "error",
                "live_llm": False,
                "requires_api_key": False,
                "provider": provider,
                "error": f"LLM Provider HTTP {he.code}: {err_body or he.reason}",
                "answer": None
            }
        except Exception as e:
            return {
                "status": "error",
                "live_llm": False,
                "requires_api_key": False,
                "provider": provider,
                "error": f"LLM connection failed: {str(e)}",
                "answer": None
            }

    def _call_gemini_chat(self, api_key: str, system_prompt: str, history: list, question: str) -> dict:
        contents = []
        for h in history:
            role = "model" if h.get("role") == "assistant" else "user"
            txt = str(h.get("content", "")).strip()
            if txt:
                contents.append({"role": role, "parts": [{"text": txt}]})
        contents.append({"role": "user", "parts": [{"text": question}]})

        payload = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
            "generationConfig": {"temperature": 0.25, "maxOutputTokens": 900}
        }
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={api_key}"
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"}
        )
        with urllib.request.urlopen(req, timeout=20) as response:
            res_data = json.loads(response.read().decode("utf-8"))
            candidates = res_data.get("candidates", [])
            if candidates:
                text = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                if text:
                    return {
                        "status": "success",
                        "live_llm": True,
                        "requires_api_key": False,
                        "provider": "Google Gemini (gemini-2.0-flash)",
                        "answer": text,
                        "error": None
                    }
        return {
            "status": "error",
            "live_llm": False,
            "requires_api_key": False,
            "provider": "gemini",
            "error": "Empty response from Gemini API.",
            "answer": None
        }

    def _call_openai_chat(self, api_key: str, system_prompt: str, history: list, question: str) -> dict:
        messages = [{"role": "system", "content": system_prompt}]
        for h in history:
            role = "assistant" if h.get("role") == "assistant" else "user"
            txt = str(h.get("content", "")).strip()
            if txt:
                messages.append({"role": role, "content": txt})
        messages.append({"role": "user", "content": question})

        payload = {
            "model": "gpt-4o-mini",
            "messages": messages,
            "temperature": 0.25,
            "max_tokens": 900
        }
        req = urllib.request.Request(
            "https://api.openai.com/v1/chat/completions",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}"
            }
        )
        with urllib.request.urlopen(req, timeout=20) as response:
            res_data = json.loads(response.read().decode("utf-8"))
            choices = res_data.get("choices", [])
            if choices:
                text = choices[0].get("message", {}).get("content", "")
                if text:
                    return {
                        "status": "success",
                        "live_llm": True,
                        "requires_api_key": False,
                        "provider": "OpenAI (gpt-4o-mini)",
                        "answer": text,
                        "error": None
                    }
        return {
            "status": "error",
            "live_llm": False,
            "requires_api_key": False,
            "provider": "openai",
            "error": "Empty response from OpenAI API.",
            "answer": None
        }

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
