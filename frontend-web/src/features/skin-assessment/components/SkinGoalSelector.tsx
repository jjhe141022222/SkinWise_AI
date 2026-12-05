import React from 'react';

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
          onClick={() => onToggle(g)}
          className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
            active
              ? 'border-forest bg-forest text-white'
              : 'border-border bg-surface text-ink hover:bg-beige/50'
          }`}
        >
          {g}
        </button>
      );
    })}
  </div>
);
