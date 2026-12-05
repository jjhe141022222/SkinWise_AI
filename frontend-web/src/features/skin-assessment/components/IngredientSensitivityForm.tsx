import React from 'react';
import { Check } from 'lucide-react';

const SENSITIVITIES = [
  'Synthetic Fragrance / Parfum',
  'Alcohol Denat.',
  'Essential Oils',
  'High-Strength AHA / BHA',
  'Retinoids / Retinol',
  'Sodium Lauryl Sulfate (SLS)',
];

export const IngredientSensitivityForm: React.FC<{
  selected: string[];
  reactionNote: string;
  onToggle: (s: string) => void;
  onReactionChange: (val: string) => void;
}> = ({ selected, reactionNote, onToggle, onReactionChange }) => (
  <div className="space-y-4">
    <div className="flex flex-wrap gap-2">
      {SENSITIVITIES.map((s) => {
        const active = selected.includes(s);
        return (
          <button
            key={s}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(s)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
              active ? 'sw-option-pill-active' : 'sw-option-pill'
            }`}
          >
            {active && <Check className="h-3 w-3 text-[var(--sw-text-accent)]" aria-hidden="true" />}
            <span>{s}</span>
          </button>
        );
      })}
    </div>
    <label className="block space-y-1 text-xs">
      <span className="font-semibold text-[var(--sw-text-accent)]">Catatan Reaksi Produk (Opsional)</span>
      <input
        type="text"
        value={reactionNote}
        onChange={(e) => onReactionChange(e.target.value)}
        placeholder="Mis. Perih saat memakai toner asam tinggi..."
        className="w-full rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface)] px-3 py-2 text-[var(--sw-text-primary)]"
      />
    </label>
  </div>
);
