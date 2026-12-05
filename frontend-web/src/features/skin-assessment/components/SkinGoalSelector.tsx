import React from 'react';
import { Check } from 'lucide-react';

const GOALS = [
  'Maintain healthy skin',
  'Improve hydration',
  'Manage excess oil',
  'Reduce the appearance of blemishes',
  'Improve skin texture',
  'Improve the appearance of uneven skin tone',
  'Support skin barrier care',
  'Maintain a consistent skincare routine',
];

export const SkinGoalSelector: React.FC<{
  selected: string[];
  onToggle: (goal: string) => void;
}> = ({ selected, onToggle }) => (
  <div className="flex flex-wrap gap-2">
    {GOALS.map((g) => {
      const active = selected.includes(g);
      return (
        <button
          key={g}
          type="button"
          aria-pressed={active}
          onClick={() => onToggle(g)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
            active ? 'sw-option-pill-active' : 'sw-option-pill'
          }`}
        >
          {active && <Check className="h-3 w-3 text-[var(--sw-text-accent)]" aria-hidden="true" />}
          <span>{g}</span>
        </button>
      );
    })}
  </div>
);
