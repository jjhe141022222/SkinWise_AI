import React from 'react';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { FloatingSparkles } from '@/components/brand/CuteOrnaments';

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Loading clinical data...' }) => (
  <div className="clinical-card relative flex flex-col items-center justify-center gap-3 p-10 text-sm text-[var(--sw-text-secondary)]">
    <FloatingSparkles className="opacity-75" />
    <LumiMascot size="sm" mood="thinking" />
    <div className="font-medium text-[var(--sw-text-primary)]">{label}</div>
  </div>
);
