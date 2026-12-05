import React from 'react';
import { cn } from '@/lib/cn';

export interface TabOption {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export const Tabs: React.FC<{
  tabs: TabOption[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}> = ({ tabs, activeTab, onChange, className }) => (
  <div
    role="tablist"
    className={cn('flex flex-wrap gap-1 border-b border-border', className)}
  >
    {tabs.map((tab) => {
      const isActive = tab.id === activeTab;
      return (
        <button
          key={tab.id}
          role="tab"
          type="button"
          aria-selected={isActive}
          onClick={() => onChange(tab.id)}
          className={cn(
            'inline-flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors',
            isActive
              ? 'border-forest text-forest'
              : 'border-transparent text-ink-muted hover:text-ink'
          )}
        >
          {tab.icon}
          <span>{tab.label}</span>
        </button>
      );
    })}
  </div>
);
