import React from 'react';
import { FlaskConical } from 'lucide-react';
import { cn } from '@/lib/cn';

export const DemoBanner: React.FC<{
  title?: string;
  description: string;
  className?: string;
}> = ({
  title = 'DEMO MODE — PHASE 1 UI FOUNDATION',
  description,
  className,
}) => (
  <div
    className={cn(
      'flex items-start gap-3 rounded-clinical border border-sage/30 bg-beige/70 px-4 py-3 text-xs text-ink',
      className
    )}
  >
    <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
    <div>
      <span className="mr-2 inline-block rounded bg-forest px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
        DEMO
      </span>
      <span className="font-semibold text-forest">{title}: </span>
      <span className="text-ink-muted">{description}</span>
    </div>
  </div>
);
