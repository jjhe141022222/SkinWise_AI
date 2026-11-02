// SkinWise AI - Component: AI Ingredient Scanner (Feature A)
import { API } from '../api.js';
import { SAMPLE_PRODUCTS_CATALOG } from '../data/sample_products.js';

export class IngredientScanner {
  constructor(containerId, onAnalysisRequested) {
    this.container = document.getElementById(containerId);
    this.onAnalysisRequested = onAnalysisRequested;
    this.extractedInciList = [];
    this.currentMode = "ocr"; // 'ocr' | 'manual'
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="bg-slate-900/80 backdrop-blur-xl border border-slate-700/60 rounded-2xl p-6 lg:p-8 shadow-2xl relative overflow-hidden mb-8">
        <!-- Top Glow Accent -->
        <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500"></div>

        <!-- Mode Toggle Bar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-slate-800">
          <div>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mb-2">
              📸 Fitur A: AI Ingredient Scanner
            </span>
            <h3 class="text-xl lg:text-2xl font-bold text-white tracking-tight">Pemindaian Komposisi Skincare (OCR & Analisis)</h3>
            <p class="text-slate-400 text-sm mt-1">Unggah foto bagian belakang kemasan skincare, ekstrak nama-nama INCI, koreksi teks hasil baca, atau masukkan secara manual.</p>
          </div>

          <div class="inline-flex p-1 bg-slate-800/80 rounded-xl border border-slate-700 self-start sm:self-auto">
            <button id="toggleOcrModeBtn" class="px-4 py-2 rounded-lg text-sm font-semibold transition-all ${this.currentMode === 'ocr' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}">
              📷 Pindai Foto Kemasan (OCR)
            </button>
            <button id="toggleManualModeBtn" class="px-4 py-2 rounded-lg text-sm font-semibold transition-all ${this.currentMode === 'manual' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}">
              ✍️ Input Manual Teks
            </button>
          </div>
        </div>

        <!-- Mode OCR Section -->
        <div id="ocrSection" class="${this.currentMode === 'ocr' ? 'block' : 'hidden'} space-y-6">
          <!-- Dropzone and Presets Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <!-- Upload Dropzone -->
            <div class="lg:col-span-7">
              <label for="imageUploadInput" class="group flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-2xl bg-slate-950/40 hover:bg-slate-900/40 transition-all cursor-pointer text-center relative overflow-hidden">
                <input type="file" id="imageUploadInput" accept="image/*" class="hidden">
                <div class="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-3xl mb-3 group-hover:scale-110 transition-transform shadow-inner">
                  📸
                </div>
                <h4 class="text-white font-bold text-base mb-1">Unggah Foto Bagian Belakang Kemasan</h4>
                <p class="text-slate-400 text-xs max-w-sm">Klik untuk memilih gambar atau seret berkas JPG/PNG kemasan ke sini.</p>
                <div class="mt-4 flex items-center gap-2 text-xs text-slate-500">
                  <span class="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
                  Mendukung Google Cloud Vision API & Smart OCR Engine
                </div>
              </label>
            </div>

            <!-- Preset Samples Picker -->
            <div class="lg:col-span-5 bg-slate-950/40 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <span class="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1">Tidak Memiliki Foto Kemasan?</span>
                <h4 class="text-white font-bold text-sm mb-3">Pilih Contoh Arsip Kemasan Populer:</h4>
                <div class="space-y-2">
                  ${SAMPLE_PRODUCTS_CATALOG.map(p => `
                    <button class="sample-preset-btn w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-500/15 border border-slate-800 hover:border-emerald-500/40 text-xs text-slate-200 transition-all flex items-center justify-between group" data-preset="${p.presetKey}">
                      <div>
                        <strong class="block text-white group-hover:text-emerald-300">${p.brand} - ${p.name}</strong>
                        <span class="text-slate-400 text-[11px]">${p.category}</span>
                      </div>
                      <span class="text-emerald-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity">Pindai →</span>
                    </button>
                  `).join("")}
                </div>
              </div>
            </div>
          </div>

          <!-- OCR Status / Banner Notice -->
          <div id="ocrNoticeBanner" class="hidden"></div>

          <!-- Editable OCR Results Box -->
          <div id="ocrResultBox" class="space-y-4">
            <div class="flex items-center justify-between">
              <label for="ocrEditableText" class="text-sm font-bold text-slate-200 flex items-center gap-2">
                <span>✏️</span> Teks Komposisi Hasil OCR (Dapat Dikoreksi Manual):
              </label>
              <span class="text-xs text-slate-400">Periksa ejaan sebelum analisis</span>
            </div>

            <textarea id="ocrEditableText" rows="4" class="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-4 text-slate-100 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none font-mono transition-all" placeholder="Daftar bahan yang terdeteksi akan muncul di sini. Anda dapat menambah, menghapus, atau memperbaiki kata yang salah baca..."></textarea>

            <!-- Extracted INCI Chips Preview -->
            <div id="inciChipsContainer" class="p-3 bg-slate-950/50 rounded-xl border border-slate-800 flex flex-wrap gap-1.5 items-center">
              <span class="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Bahan INCI Teridentifikasi:</span>
              <span class="text-xs text-slate-500 italic">Belum ada bahan yang dipindai</span>
            </div>
          </div>
        </div>

        <!-- Mode Manual Input Section -->
        <div id="manualSection" class="${this.currentMode === 'manual' ? 'block' : 'hidden'} space-y-4">
          <label for="manualInciText" class="text-sm font-bold text-slate-200 block">
            Salin & Tempel Daftar Komposisi (INCI Text):
          </label>
          <textarea id="manualInciText" rows="5" class="w-full bg-slate-950/80 border border-slate-700 rounded-xl p-4 text-slate-100 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all" placeholder="Contoh: Aqua, Niacinamide, Glycerin, Ceramide NP, Squalane, Centella Asiatica Extract, Sodium Hyaluronate, Salicylic Acid..."></textarea>
        </div>

        <!-- Action Submit Bar -->
        <div class="mt-6 pt-5 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-2 text-xs text-slate-400">
            <span class="text-emerald-400 text-base">🛡️</span>
            <span>Analisis holistik otomatis mengevaluasi keseimbangan HEO, barrier support, dan kecocokan kulit.</span>
          </div>

          <button id="runScannerAnalysisBtn" class="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-base shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 group">
            <span>✨</span>
            <span>Mulai Analisis Formulasi AI</span>
            <span class="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  attachEventListeners() {
    const toggleOcrBtn = document.getElementById("toggleOcrModeBtn");
    const toggleManualBtn = document.getElementById("toggleManualModeBtn");
    const ocrSection = document.getElementById("ocrSection");
    const manualSection = document.getElementById("manualSection");
    const editableText = document.getElementById("ocrEditableText");
    const manualText = document.getElementById("manualInciText");
    const fileInput = document.getElementById("imageUploadInput");
    const runBtn = document.getElementById("runScannerAnalysisBtn");

    // Mode Switching
    toggleOcrBtn?.addEventListener("click", () => {
      this.currentMode = "ocr";
      toggleOcrBtn.className = "px-4 py-2 rounded-lg text-sm font-semibold transition-all bg-emerald-500 text-white shadow-md";
      toggleManualBtn.className = "px-4 py-2 rounded-lg text-sm font-semibold transition-all text-slate-400 hover:text-white";
      ocrSection.classList.remove("hidden");
      manualSection.classList.add("hidden");
    });

    toggleManualBtn?.addEventListener("click", () => {
      this.currentMode = "manual";
      toggleManualBtn.className = "px-4 py-2 rounded-lg text-sm font-semibold transition-all bg-emerald-500 text-white shadow-md";
      toggleOcrBtn.className = "px-4 py-2 rounded-lg text-sm font-semibold transition-all text-slate-400 hover:text-white";
      manualSection.classList.remove("hidden");
      ocrSection.classList.add("hidden");
    });

    // Preset Clicks
    this.container.querySelectorAll(".sample-preset-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const presetKey = btn.getAttribute("data-preset");
        this.triggerOcrCall({ preset_key: presetKey });
      });
    });

    // File Upload
    fileInput?.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async () => {
        const base64Content = reader.result.split(',')[1];
        this.triggerOcrCall({ image_base64: base64Content });
      };
      reader.readAsDataURL(file);
    });

    // Textarea Changes -> Update Chips
    editableText?.addEventListener("input", (e) => {
      this.updateInciChips(e.target.value);
    });

    // Submit Action
    runBtn?.addEventListener("click", () => {
      const text = this.currentMode === "ocr" ? editableText.value.trim() : manualText.value.trim();
      if (!text) {
        alert("Silakan masukkan atau pindai daftar komposisi (INCI) terlebih dahulu!");
        return;
      }
      const rawInciList = text.split(/[\n,;•]+/).map(t => t.trim()).filter(t => t.length > 1);
      if (this.onAnalysisRequested) {
        this.onAnalysisRequested(rawInciList, text);
      }
    });
  }

  async triggerOcrCall(payload) {
    const noticeBanner = document.getElementById("ocrNoticeBanner");
    const editableText = document.getElementById("ocrEditableText");

    if (noticeBanner) {
      noticeBanner.className = "p-4 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs flex items-center gap-2";
      noticeBanner.innerHTML = `<span class="animate-spin text-base">⏳</span> <span>Memproses pembacaan teks kemasan via OCR...</span>`;
    }

    const res = await API.runOcrScan(payload);
    if (!res) {
      if (noticeBanner) {
        noticeBanner.className = "p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs";
        noticeBanner.textContent = "Gagal memproses gambar OCR. Silakan coba input manual.";
      }
      return;
    }

    if (editableText) {
      editableText.value = res.raw_text;
      this.updateInciChips(res.raw_text);
    }

    if (noticeBanner) {
      noticeBanner.className = res.is_demo_mode 
        ? "p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs"
        : "p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs";
      
      noticeBanner.innerHTML = `
        <div class="flex items-start gap-2">
          <span class="text-base">${res.is_demo_mode ? 'ℹ️' : '✅'}</span>
          <div>
            <strong>${res.source}</strong>: ${res.notice}
          </div>
        </div>
      `;
    }
  }

  updateInciChips(rawText) {
    const container = document.getElementById("inciChipsContainer");
    if (!container) return;

    const tokens = rawText.split(/[\n,;•]+/).map(t => t.trim()).filter(t => t.length > 1);
    this.extractedInciList = tokens;

    if (tokens.length === 0) {
      container.innerHTML = `<span class="text-xs text-slate-500 italic">Belum ada bahan yang dipindai</span>`;
      return;
    }

    container.innerHTML = `
      <span class="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Bahan INCI (${tokens.length}):</span>
      ${tokens.slice(0, 15).map(t => `
        <span class="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-800 border border-slate-700 text-slate-200">${t}</span>
      `).join("")}
      ${tokens.length > 15 ? `<span class="text-[11px] text-slate-400 font-semibold">+${tokens.length - 15} bahan lainnya</span>` : ''}
    `;
  }
}
