import React from 'react';
import { Check } from 'lucide-react';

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
    <p className="text-xs text-[var(--sw-text-secondary)]">
      Pilih keluhan tampilan kulit Anda (pilihan ini merupakan laporan pengguna, bukan diagnosis medis):
    </p>
    <div className="flex flex-wrap gap-2">
      {CONCERNS.map((c) => {
        const active = selected.includes(c);
        return (
          <button
            key={c}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(c)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
              active ? 'sw-option-pill-active' : 'sw-option-pill'
            }`}
          >
            {active && <Check className="h-3 w-3 text-[var(--sw-text-accent)]" aria-hidden="true" />}
            <span>{c}</span>
          </button>
        );
      })}
    </div>
  </div>
);
