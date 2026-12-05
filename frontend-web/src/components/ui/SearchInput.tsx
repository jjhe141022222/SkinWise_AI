import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export const SearchInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}> = ({ value, onChange, placeholder = 'Search...', className, ariaLabel }) => (
  <div className={cn('relative flex items-center', className)}>
    <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
    <input
      type="text"
      value={value}
      aria-label={ariaLabel || placeholder}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-clinical border border-border bg-surface py-2 pl-9 pr-8 text-sm text-ink placeholder:text-ink-muted/70 focus:border-forest focus:outline-none"
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange('')}
        aria-label="Clear search"
        className="absolute right-2 rounded p-1 text-ink-muted hover:bg-beige/60 hover:text-ink"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    )}
  </div>
);
