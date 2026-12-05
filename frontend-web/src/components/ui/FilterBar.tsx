import React from 'react';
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
          onClick={() => onSelect(opt.value)}
          className={cn(
            'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
            active
              ? 'border-forest bg-forest text-white'
              : 'border-border bg-surface text-ink-muted hover:border-sage/50 hover:text-ink'
          )}
        >
          {opt.label}
        </button>
      );
    })}
  </div>
);
