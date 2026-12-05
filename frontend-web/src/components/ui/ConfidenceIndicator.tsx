import React from 'react';
import { cn } from '@/lib/cn';

export const ConfidenceIndicator: React.FC<{
  label: string;
  value: number;
  className?: string;
}> = ({ label, value, className }) => {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const barColor =
    pct >= 85 ? 'bg-forest' : pct >= 65 ? 'bg-sage' : 'bg-amber-500';

  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-ink-muted">{label}</span>
        <span className="font-mono font-semibold text-ink">{pct}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/60">
        <div className={cn('h-full rounded-full transition-all', barColor)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};
