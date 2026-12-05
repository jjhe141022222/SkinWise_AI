import React from 'react';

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
            onClick={() => onToggle(s)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
              active
                ? 'border-forest bg-forest text-white'
                : 'border-border bg-surface text-ink hover:bg-beige/50'
            }`}
          >
            {s}
          </button>
        );
      })}
    </div>
    <label className="block space-y-1 text-xs">
      <span className="font-semibold text-ink">Catatan Reaksi Produk (Opsional)</span>
      <input
        type="text"
        value={reactionNote}
        onChange={(e) => onReactionChange(e.target.value)}
        placeholder="Mis. Perih saat memakai toner asam tinggi..."
        className="w-full rounded-clinical border border-border bg-surface px-3 py-2"
      />
    </label>
  </div>
);
