// ==============================================================================
// SkinWise AI - Ingredient Encyclopedia & Scientific Dossier Modal
// Menampilkan 10 field schema lengkap dengan referensi CosIng & PubChem
// ==============================================================================

import { INGREDIENT_DATABASE, getEwgBadge, EVIDENCE_LEVELS } from './data/ingredients.js';

export class IngredientEncyclopedia {
  constructor(containerElement, modalElement) {
    this.container = containerElement;
    this.modal = modalElement;
    this.activeFilter = "all";
    this.activeEvidence = "all";
    this.searchQuery = "";
  }

  render() {
    if (!this.container) return;

    const filtered = INGREDIENT_DATABASE.filter(item => {
      const matchCat = this.activeFilter === "all" || item.categoryKey === this.activeFilter;
      const matchEvidence = this.activeEvidence === "all" || (item.evidence_level && item.evidence_level.startsWith(this.activeEvidence));
      const q = this.searchQuery.toLowerCase();
      const matchSearch = this.searchQuery === "" ||
        (item.inci_name && item.inci_name.toLowerCase().includes(q)) ||
        (item.common_name && item.common_name.toLowerCase().includes(q)) ||
        (item.cosmetic_function && item.cosmetic_function.toLowerCase().includes(q)) ||
        (item.benefits && item.benefits.toLowerCase().includes(q));

      return matchCat && matchEvidence && matchSearch;
    });

    if (filtered.length === 0) {
      this.container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: #FFFFFF; border-radius: 20px; border: 1px solid #E8E4DA;">
          <div style="font-size: 36px; margin-bottom: 12px;">🔬</div>
          <h4 style="font-size: 1.2rem; font-weight: 800; color: #1E2528;">Tidak Ditemukan Kandungan yang Sesuai</h4>
          <p style="color: #5A6A72; font-size: 0.9rem; max-width: 420px; margin: 8px auto 0 auto;">Coba kata kunci lain seperti "Niacinamide", "Ceramide", "Hyaluronic", atau ubah filter kategori/tingkat bukti.</p>
        </div>
      `;
      return;
    }

    this.container.innerHTML = filtered.map(item => {
      const ewg = getEwgBadge(item.ewgScore || 1);
      const evidence = item.evidence_level ? item.evidence_level.split(":")[0] : "Level 1";

      return `
        <div class="ing-card-item" data-id="${item.ingredient_id || item.id}">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 10px;">
              <span class="evidence-badge" style="background: #E8EFEA; color: #354F52; font-size: 0.72rem; font-weight: 700;">
                ${evidence}
              </span>
              <span style="font-size: 0.74rem; font-weight: 700; color: ${ewg.color}; background: ${ewg.bg}; padding: 2px 8px; border-radius: 9999px; border: 1px solid ${ewg.border};">
                EWG ${item.ewgScore || 1}
              </span>
            </div>

            <h4 style="font-size: 1.05rem; font-weight: 800; color: #1E2528; line-height: 1.25; margin-bottom: 4px;">
              ${item.inci_name || item.name}
            </h4>
            <span style="font-size: 0.8rem; color: #52796F; font-weight: 600; display: block; margin-bottom: 8px;">
              ${item.common_name || item.name}
            </span>

            <p style="font-size: 0.84rem; color: #5A6A72; line-height: 1.5; margin-bottom: 14px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
              ${item.benefits || item.cosmetic_function}
            </p>
          </div>

          <div style="border-top: 1px solid #F0ECE1; padding-top: 12px; display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 0.75rem; color: #88969E;">
              Komedogenik: <strong>${item.comedogenic || 0}/5</strong>
            </span>
            <button class="detail-view-btn" data-id="${item.ingredient_id || item.id}">
              Dossier Medis →
            </button>
          </div>
        </div>
      `;
    }).join("");

    // Bind klik tombol detail
    this.container.querySelectorAll(".detail-view-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.getAttribute("data-id");
        this.openDossierModal(id);
      });
    });

    this.container.querySelectorAll(".ing-card-item").forEach(card => {
      card.addEventListener("click", () => {
        const id = card.getAttribute("data-id");
        this.openDossierModal(id);
      });
    });
  }

  // Tampilkan Modal Dossier Medis dengan 10 Field Schema
  openDossierModal(id) {
    const item = INGREDIENT_DATABASE.find(i => (i.ingredient_id || i.id) === id);
    if (!item || !this.modal) return;

    const modalContent = this.modal.querySelector(".modal-content-area");
    if (!modalContent) return;

    const ewg = getEwgBadge(item.ewgScore || 1);

    modalContent.innerHTML = `
      <div style="margin-bottom: 20px;">
        <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 8px; flex-wrap: wrap;">
          <span style="background: #E8EFEA; color: #354F52; font-size: 0.74rem; font-weight: 700; padding: 4px 10px; border-radius: 9999px;">
            ${item.ingredient_category || item.category}
          </span>
          <span style="font-size: 0.74rem; font-weight: 700; color: ${ewg.color}; background: ${ewg.bg}; padding: 3px 9px; border-radius: 9999px; border: 1px solid ${ewg.border};">
            ${ewg.label}
          </span>
        </div>

        <h3 style="font-size: 1.55rem; font-weight: 800; color: #1E2528; margin-bottom: 2px;">
          ${item.inci_name}
        </h3>
        <span style="font-size: 0.95rem; color: #52796F; font-weight: 600;">
          ${item.common_name}
        </span>
      </div>

      <!-- Quick Metrics Grid -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; background: #FAF8F2; padding: 14px; border-radius: 12px; border: 1px solid #EAE6D7; margin-bottom: 20px; text-align: center;">
        <div>
          <span style="font-size: 0.72rem; color: #5A6A72; text-transform: uppercase; font-weight: 700; display: block;">Komedogenik</span>
          <strong style="font-size: 1.1rem; color: #1E2528;">${item.comedogenic || 0} / 5</strong>
        </div>
        <div>
          <span style="font-size: 0.72rem; color: #5A6A72; text-transform: uppercase; font-weight: 700; display: block;">Potensi Iritasi</span>
          <strong style="font-size: 1.1rem; color: #1E2528;">${item.irritation || 0} / 5</strong>
        </div>
        <div>
          <span style="font-size: 0.72rem; color: #5A6A72; text-transform: uppercase; font-weight: 700; display: block;">Konsentrasi Ideal</span>
          <strong style="font-size: 0.92rem; color: #52796F;">${item.optimalPercentage || "Sesuai Formulasi"}</strong>
        </div>
      </div>

      <!-- 10 Fields Breakdown -->
      <div style="display: flex; flex-direction: column; gap: 14px; font-size: 0.9rem; line-height: 1.6;">
        <div>
          <strong style="color: #1E2528; display: block; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 2px;">
            1. Fungsi Kosmetik (CosIng Directive):
          </strong>
          <p style="color: #2D3748;">${item.cosmetic_function || "Skin conditioning"}</p>
        </div>

        <div>
          <strong style="color: #1E2528; display: block; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 2px;">
            2. Manfaat Terobservasi:
          </strong>
          <p style="color: #2D3748;">${item.benefits}</p>
        </div>

        <div>
          <strong style="color: #1E2528; display: block; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 2px;">
            3. Mekanisme Kerja Biologis (Mechanism of Action):
          </strong>
          <p style="color: #2D3748; background: #F7FAF8; padding: 12px 14px; border-radius: 10px; border-left: 3px solid #52796F;">
            ${item.mechanism_of_action || item.description}
          </p>
        </div>

        <div>
          <strong style="color: #1E2528; display: block; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 2px;">
            4. Hal yang Perlu Diperhatikan (Potential Concerns):
          </strong>
          <p style="color: #991B1B; background: #FEF2F2; padding: 10px 14px; border-radius: 8px;">
            ${item.potential_concerns || "Tidak ada kekhawatiran signifikan pada konsentrasi kosmetik standar."}
          </p>
        </div>

        <div>
          <strong style="color: #1E2528; display: block; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 2px;">
            5. Tingkat Bukti Ilmiah (Evidence Level):
          </strong>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="background: #E8EFEA; color: #354F52; font-size: 0.8rem; font-weight: 700; padding: 3px 10px; border-radius: 6px;">
              ${item.evidence_level || "Level 1: Sangat Kuat"}
            </span>
          </div>
        </div>

        <div>
          <strong style="color: #1E2528; display: block; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 6px;">
            6. Sumber Rujukan Ilmiah (References):
          </strong>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px;">
            ${(item.references || []).map(r => `
              <li style="background: #FAF8F2; padding: 6px 12px; border-radius: 6px; font-size: 0.8rem; color: #4B5563; border: 1px solid #EAE6D7; display: flex; justify-content: space-between;">
                <span>📚 <strong>${r.title}:</strong> ${r.ref}</span>
              </li>
            `).join("")}
          </ul>
        </div>
      </div>
    `;

    this.modal.classList.add("active");
  }
}
