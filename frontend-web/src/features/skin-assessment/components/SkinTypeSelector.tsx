import React from 'react';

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
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange({ selected_skin_type: opt.value })}
          className={`rounded-clinical border p-3.5 text-left transition-colors ${
            selected === opt.value
              ? 'border-forest bg-mint-subtle'
              : 'border-border bg-surface hover:bg-beige/40'
          }`}
        >
          <div className="text-xs font-bold text-ink">{opt.label}</div>
          <div className="mt-1 text-[11px] text-ink-muted">{opt.desc}</div>
        </button>
      ))}
    </div>

    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
      <label className="space-y-1">
        <span className="font-semibold text-ink">Minyak Siang Hari</span>
        <select
          value={oiliness}
          onChange={(e) => onChange({ oiliness: e.target.value })}
          className="w-full rounded-clinical border border-border bg-surface px-3 py-2"
        >
          <option value="Low">Rendah (Low)</option>
          <option value="Balanced">Seimbang (Balanced)</option>
          <option value="High">Tinggi (High)</option>
          <option value="Uncertain">Belum Yakin</option>
        </select>
      </label>
      <label className="space-y-1">
        <span className="font-semibold text-ink">Rasa Kering / Tertarik</span>
        <select
          value={dryness}
          onChange={(e) => onChange({ dryness_tightness: e.target.value })}
          className="w-full rounded-clinical border border-border bg-surface px-3 py-2"
        >
          <option value="None">Tidak ada (None)</option>
          <option value="Mild">Ringan (Mild)</option>
          <option value="Frequent">Sering (Frequent)</option>
          <option value="Uncertain">Belum Yakin</option>
        </select>
      </label>
      <label className="space-y-1">
        <span className="font-semibold text-ink">Sensitivitas Dilaporkan</span>
        <select
          value={sensitivity}
          onChange={(e) => onChange({ reported_sensitivity: e.target.value })}
          className="w-full rounded-clinical border border-border bg-surface px-3 py-2"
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
