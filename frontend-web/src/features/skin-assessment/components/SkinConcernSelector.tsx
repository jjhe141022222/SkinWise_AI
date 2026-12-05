import React from 'react';

const CONCERNS = [
  'Acne and breakouts',
  'Blackheads and whiteheads',
  'Excessive oiliness',
  'Dryness and dehydration',
  'Uneven skin tone',
  'Dark spots and hyperpigmentation',
  'Redness',
  'Visible pores',
  'Rough texture',
  'Fine lines',
  'Dullness',
  'Skin sensitivity',
];

export const SkinConcernSelector: React.FC<{
  selected: string[];
  onToggle: (concern: string) => void;
}> = ({ selected, onToggle }) => (
  <div className="space-y-3">
    <p className="text-xs text-ink-muted">
      Pilih keluhan tampilan kulit Anda (pilihan ini merupakan laporan pengguna, bukan diagnosis medis):
    </p>
    <div className="flex flex-wrap gap-2">
      {CONCERNS.map((c) => {
        const active = selected.includes(c);
        return (
          <button
            key={c}
            type="button"
            onClick={() => onToggle(c)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              active
                ? 'border-forest bg-forest text-white'
                : 'border-border bg-surface text-ink hover:bg-beige/50'
            }`}
          >
            {c}
          </button>
        );
      })}
    </div>
  </div>
);
