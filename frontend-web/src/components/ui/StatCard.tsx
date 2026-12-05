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
        'clinical-card flex flex-col justify-between p-4 text-left transition-colors',
        onClick && 'cursor-pointer hover:border-sage/60',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 text-xs font-medium text-ink-muted">
        <span>{label}</span>
        {icon && <span className="text-sage">{icon}</span>}
      </div>
      <div className="mt-2 font-mono text-2xl font-bold tracking-tight text-ink">{value}</div>
      {sublabel && <div className="mt-1 text-xs text-ink-muted">{sublabel}</div>}
    </Tag>
  );
};
