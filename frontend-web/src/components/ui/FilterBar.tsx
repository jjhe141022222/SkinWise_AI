import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface FilterOption {
  value: string;
  label: string;
}

export const FilterBar: React.FC<{
  options: FilterOption[];
  selected: string;
  onSelect: (value: string) => void;
  className?: string;
}> = ({ options, selected, onSelect, className }) => (
  <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
    {options.map((opt) => {
      const active = opt.value === selected;
      return (
        <button
          key={opt.value}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(opt.value)}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium',
            active ? 'sw-option-pill-active' : 'sw-option-pill'
          )}
        >
          {active && <Check className="h-3 w-3 text-[var(--sw-text-accent)]" aria-hidden="true" />}
          <span>{opt.label}</span>
        </button>
      );
    })}
  </div>
);
