import React from 'react';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { CuteBubbles, FloatingSparkles, TinyHearts } from '@/components/brand/CuteOrnaments';

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="clinical-card relative flex flex-col items-center justify-center overflow-hidden p-10 text-center">
    <FloatingSparkles className="pointer-events-none absolute left-6 top-4 opacity-70" />
    <CuteBubbles className="pointer-events-none absolute bottom-4 right-6 opacity-65" />
    <TinyHearts className="mb-1 opacity-85" />
    <LumiMascot size="md" mood="encouraging" className="mb-2" />
    <h3 className="text-sm font-bold text-[var(--sw-text-primary)]">{title}</h3>
    <p className="mt-1 max-w-md text-xs leading-relaxed text-[var(--sw-text-secondary)]">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
