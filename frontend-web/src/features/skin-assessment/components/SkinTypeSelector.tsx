import React from 'react';
import { Check } from 'lucide-react';

const OPTIONS = [
  { value: 'Normal', label: 'Normal', desc: 'Seimbang, tidak terlalu berminyak atau kering.' },
  { value: 'Dry', label: 'Kering (Dry)', desc: 'Sering terasa kencang, kasar, atau mengelupas.' },
  { value: 'Oily', label: 'Berminyak (Oily)', desc: 'Kilap berlebih di seluruh wajah beberapa jam setelah cuci muka.' },
  { value: 'Combination', label: 'Kombinasi', desc: 'T-zone berminyak, area pipi normal atau kering.' },
  { value: 'Sensitive', label: 'Sensitif', desc: 'Mudah perih, memerah, atau bereaksi terhadap produk.' },
  { value: 'Uncertain', label: 'Belum Yakin', desc: 'Sistem memperkirakan kecenderungan dari jawaban kebiasaan.' },
];

export const SkinTypeSelector: React.FC<{
  selected: string;
  oiliness: string;
  dryness: string;
  sensitivity: string;
  onChange: (patch: { selected_skin_type?: string; oiliness?: string; dryness_tightness?: string; reported_sensitivity?: string }) => void;
}> = ({ selected, oiliness, dryness, sensitivity, onChange }) => (
  <div className="space-y-4">
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Pilih tipe kulit">
      {OPTIONS.map((opt) => {
        const active = selected === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange({ selected_skin_type: opt.value })}
            className={`p-3.5 text-left ${active ? 'sw-option-card-active' : 'sw-option-card'}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className={`text-xs font-bold ${active ? 'text-white' : 'text-[var(--sw-text-primary)]'}`}>
                {opt.label}
              </div>
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  active
                    ? 'border-[#63D6CE] bg-[#63D6CE] text-[#14214A]'
                    : 'border-[var(--sw-border-accent)] bg-[var(--sw-canvas)]/60'
                }`}
                aria-hidden="true"
              >
                {active && <Check className="h-3 w-3 stroke-[3]" />}
              </span>
            </div>
            <div className={`mt-1 text-[11px] leading-relaxed ${active ? 'text-[var(--sw-text-primary)]' : 'text-[var(--sw-text-secondary)]'}`}>
              {opt.desc}
            </div>
          </button>
        );
      })}
    </div>

    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
      <label className="space-y-1">
        <span className="font-semibold text-[var(--sw-text-accent)]">Minyak Siang Hari</span>
        <select
          value={oiliness}
          onChange={(e) => onChange({ oiliness: e.target.value })}
          className="w-full rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface)] px-3 py-2 text-[var(--sw-text-primary)]"
        >
          <option value="Low">Rendah (Low)</option>
          <option value="Balanced">Seimbang (Balanced)</option>
          <option value="High">Tinggi (High)</option>
          <option value="Uncertain">Belum Yakin</option>
        </select>
      </label>
      <label className="space-y-1">
        <span className="font-semibold text-[var(--sw-text-accent)]">Rasa Kering / Tertarik</span>
        <select
          value={dryness}
          onChange={(e) => onChange({ dryness_tightness: e.target.value })}
          className="w-full rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface)] px-3 py-2 text-[var(--sw-text-primary)]"
        >
          <option value="None">Tidak ada (None)</option>
          <option value="Mild">Ringan (Mild)</option>
          <option value="Frequent">Sering (Frequent)</option>
          <option value="Uncertain">Belum Yakin</option>
        </select>
      </label>
      <label className="space-y-1">
        <span className="font-semibold text-[var(--sw-text-accent)]">Sensitivitas Dilaporkan</span>
        <select
          value={sensitivity}
          onChange={(e) => onChange({ reported_sensitivity: e.target.value })}
          className="w-full rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface)] px-3 py-2 text-[var(--sw-text-primary)]"
        >
          <option value="Low">Rendah (Low)</option>
          <option value="Moderate">Sedang (Moderate)</option>
          <option value="High">Tinggi (High)</option>
          <option value="Uncertain">Belum Yakin</option>
        </select>
      </label>
    </div>
  </div>
);
