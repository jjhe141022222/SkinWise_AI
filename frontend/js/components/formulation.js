// SkinWise AI - Component: AI Formulation Analysis (Feature C)
// Fitur Pembeda Utama: Menganalisis keseluruhan formulasi, keseimbangan HEO,
// barrier support, exfoliating load, dan batasan sains konsentrasi.

export class FormulationAnalysisView {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.heoChartInstance = null;
  }

  render(analysisData, productName = "Produk Skincare") {
    if (!this.container) return;

    const f = analysisData.formulation;
    const isDemo = analysisData.is_demo_mode;

    this.container.innerHTML = `
      <div class="bg-slate-900/90 backdrop-blur-xl border border-slate-700/60 rounded-3xl p-6 lg:p-8 shadow-2xl space-y-8 animate-fade-in">
        
        <!-- Header & Demo Mode Banner -->
        <div>
          ${isDemo ? `
            <div class="mb-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-2.5">
              <span class="text-base">⚠️</span>
              <div>
                <strong>[MODE DEMO / SIMULASI]</strong> ${analysisData.notice || "Analisis dihasilkan menggunakan engine dermatologi lokal berbasis aturan saintifik (Rule-based Clinical Framework)."}
              </div>
            </div>
          ` : `
            <div class="mb-4 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs flex items-center gap-2.5">
              <span class="text-base">✨</span>
              <div>
                <strong>[LIVE AI ENGINE]</strong> ${analysisData.notice || "Analisis formulasi dieksekusi menggunakan cloud LLM AI."}
              </div>
            </div>
          `}

          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-500/10 border border-teal-500/30 text-teal-400 mb-2">
                🧪 Fitur C: AI Formulation Analysis
              </span>
              <h3 class="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">${productName}</h3>
              <p class="text-slate-300 font-medium text-sm mt-1">
                Fungsi Formulasi Utama: <span class="text-emerald-400 font-bold">${f.overall_function}</span> (${f.vehicle_type})
              </p>
            </div>
          </div>
        </div>

        <!-- Plain Language AI Summary Box -->
        <div class="p-6 rounded-2xl bg-gradient-to-br from-slate-950/90 to-slate-900/80 border border-emerald-500/30 relative overflow-hidden">
          <div class="flex items-center gap-2 mb-2 text-emerald-400 font-bold text-sm uppercase tracking-wider">
            <span>✨</span> Kesimpulan Formulasi (Bahasa Sederhana Awam):
          </div>
          <p class="text-slate-100 text-base leading-relaxed">
            ${f.simple_conclusion}
          </p>
          ${analysisData.ai_synthesis && analysisData.ai_synthesis !== f.simple_conclusion ? `
            <div class="mt-4 pt-4 border-t border-slate-800 text-sm text-slate-300">
              <strong class="text-emerald-300 block mb-1">Sintesis Tambahan AI:</strong>
              ${analysisData.ai_synthesis}
            </div>
          ` : ''}
        </div>

        <!-- Core Formulation Metrics Grid (HEO Balance + Barrier + Exfoliant) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <!-- HEO Framework Doughnut Chart -->
          <div class="lg:col-span-5 bg-slate-950/60 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <h4 class="text-white font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                  <span>💧</span> Rasio HEO (Hydration Matrix)
                </h4>
                <span class="text-xs text-slate-400">Humektan : Emolien : Oklusif</span>
              </div>
              <div class="relative w-48 h-48 mx-auto my-2">
                <canvas id="heoChartCanvas"></canvas>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-2 text-center pt-4 border-t border-slate-800 text-xs">
              <div class="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                <span class="text-cyan-400 font-bold block text-sm">${f.heo_ratio.humectants.pct}%</span>
                <span class="text-slate-400 text-[11px]">Humektan (${f.heo_ratio.humectants.count})</span>
              </div>
              <div class="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <span class="text-emerald-400 font-bold text-sm">${f.heo_ratio.emollients.pct}%</span>
                <span class="text-slate-400 text-[11px]">Emolien (${f.heo_ratio.emollients.count})</span>
              </div>
              <div class="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                <span class="text-purple-400 font-bold text-sm">${f.heo_ratio.occlusives.pct}%</span>
                <span class="text-slate-400 text-[11px]">Oklusif (${f.heo_ratio.occlusives.count})</span>
              </div>
            </div>
          </div>

          <!-- Barrier Support & Exfoliating Agents -->
          <div class="lg:col-span-7 flex flex-col justify-between space-y-5">
            <!-- Skin Barrier Support -->
            <div class="p-5 bg-slate-950/60 border border-slate-800 rounded-2xl">
              <div class="flex items-center justify-between mb-2">
                <h4 class="text-white font-bold text-sm flex items-center gap-2">
                  <span>🛡️</span> Dukungan Skin Barrier: 
                  <span class="text-emerald-400 font-extrabold uppercase">${f.barrier_support.rating}</span>
                </h4>
                <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  ${f.barrier_support.count} Bahan Penguat
                </span>
              </div>
              <p class="text-slate-400 text-xs mb-3">Kandungan yang merekonstruksi membran lipid interseluler dan menahan penguapan air (TEWL):</p>
              <div class="flex flex-wrap gap-1.5">
                ${f.barrier_support.items.length > 0 ? f.barrier_support.items.map(b => `
                  <span class="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-200">${b}</span>
                `).join("") : `<span class="text-xs text-slate-500 italic">Tidak terdeteksi lipid barrier mayor</span>`}
              </div>
            </div>

            <!-- Exfoliating Agents Load -->
            <div class="p-5 bg-slate-950/60 border border-slate-800 rounded-2xl">
              <div class="flex items-center justify-between mb-2">
                <h4 class="text-white font-bold text-sm flex items-center gap-2">
                  <span>✨</span> Agen Eksfoliasi (Keratolytic Agents)
                </h4>
                <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold ${f.exfoliating_agents.has_exfoliants ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30' : 'bg-slate-800 text-slate-400'}">
                  ${f.exfoliating_agents.has_exfoliants ? `${f.exfoliating_agents.count} Agen Aktif` : 'Bebas Eksfoliator Kuat'}
                </span>
              </div>
              <p class="text-slate-400 text-xs mb-3">Bahan yang mengangkat sel tanduk mati pada permukaan epidermis:</p>
              <div class="flex flex-wrap gap-1.5">
                ${f.exfoliating_agents.items.length > 0 ? f.exfoliating_agents.items.map(ex => `
                  <span class="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-200">${ex}</span>
                `).join("") : `<span class="text-xs text-slate-400">Formula non-eksfoliasi (aman untuk hidrasi harian reguler)</span>`}
              </div>
            </div>
          </div>
        </div>

        <!-- Sinergi Formulasi & Peringatan Risiko Iritasi -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Synergies Detected -->
          <div class="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30">
            <h4 class="text-emerald-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2 mb-3">
              <span>⭐</span> Sinergi Formulasi Aktif Terdeteksi
            </h4>
            ${f.synergies.length > 0 ? `
              <div class="space-y-3">
                ${f.synergies.map(s => `
                  <div class="p-3 rounded-xl bg-slate-900/60 border border-emerald-500/20">
                    <strong class="text-white text-sm block">${s.name}</strong>
                    <p class="text-slate-300 text-xs mt-1">${s.effect}</p>
                  </div>
                `).join("")}
              </div>
            ` : `<p class="text-slate-400 text-xs italic">Formulasi ini mengandalkan aksi bahan tunggal tanpa sinergi multi-aktif kompleks.</p>`}
          </div>

          <!-- Potential Irritation Risk Combinations -->
          <div class="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30">
            <h4 class="text-rose-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2 mb-3">
              <span>⚠️</span> Potensi Kombinasi Penambah Risiko Iritasi
            </h4>
            ${f.cautions.length > 0 || f.sensitizers.length > 0 ? `
              <div class="space-y-3">
                ${f.cautions.map(c => `
                  <div class="p-3 rounded-xl bg-slate-900/60 border border-rose-500/20">
                    <strong class="text-rose-300 text-sm block">${c.name}</strong>
                    <p class="text-slate-300 text-xs mt-1">${c.effect}</p>
                  </div>
                `).join("")}
                ${f.sensitizers.map(s => `
                  <div class="p-2.5 rounded-xl bg-slate-900/60 border border-rose-500/20 text-rose-200 text-xs">
                    • ${s}
                  </div>
                `).join("")}
              </div>
            ` : `
              <div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-xs flex items-center gap-2">
                <span>🛡️</span> Formulasi bersih! Tidak ditemukan kombinasi asam ganda berisiko atau zat aditif pengiritasi mayor.
              </div>
            `}
          </div>
        </div>

        <!-- Mandatory Limitations Disclaimer Banner -->
        <div class="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-slate-400 text-xs leading-relaxed flex items-start gap-3">
          <span class="text-slate-500 text-lg">⚖️</span>
          <div>
            <strong class="text-slate-300 block mb-0.5">Keterbatasan Analisis Sains Formulasi:</strong>
            ${f.limitations_disclaimer}
          </div>
        </div>

      </div>
    `;

    this.renderHeoChart(f.heo_ratio);
  }

  renderHeoChart(heo) {
    const canvas = document.getElementById("heoChartCanvas");
    if (!canvas || typeof Chart === "undefined") return;

    if (this.heoChartInstance) {
      this.heoChartInstance.destroy();
    }

    this.heoChartInstance = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Humektan', 'Emolien', 'Oklusif'],
        datasets: [{
          data: [heo.humectants.pct, heo.emollients.pct, heo.occlusives.pct],
          backgroundColor: ['#06b6d4', '#10b981', '#a855f7'],
          borderWidth: 2,
          borderColor: '#0f172a'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => ` ${context.label}: ${context.raw}%`
            }
          }
        },
        cutout: '72%'
      }
    });
  }
}
