import React from 'react';
import { cn } from '@/lib/cn';

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}> = ({ label, value, sublabel, icon, onClick, className }) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'clinical-card flex flex-col justify-between p-5 text-left transition-all',
        onClick && 'cursor-pointer hover:-translate-y-0.5 hover:border-[var(--sw-border-accent)] hover:shadow-elevated',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--sw-text-accent)]">
        <span>{label}</span>
        {icon && (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--sw-surface-elevated)] text-[var(--sw-text-accent)]">
            {icon}
          </span>
        )}
      </div>
      <div className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-[var(--sw-text-primary)]">{value}</div>
      {sublabel && <div className="mt-1.5 text-xs text-[var(--sw-text-muted)]">{sublabel}</div>}
    </Tag>
  );
};
