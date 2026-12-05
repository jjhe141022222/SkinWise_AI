import React from 'react';
import { cn } from '@/lib/cn';
import type { EvidenceClassification } from '@/types';

const STYLE_MAP: Record<EvidenceClassification, string> = {
  'Strong Clinical Evidence': 'bg-forest/10 text-forest border-forest/25',
  'Moderate Clinical Evidence': 'bg-sage/10 text-sage border-sage/25',
  'Limited Clinical Evidence': 'bg-amber-50 text-amber-800 border-amber-200',
  'Preclinical Evidence': 'bg-slate-100 text-slate-700 border-slate-200',
  'Regulatory Consensus': 'bg-mint/20 text-forest border-mint/40',
  'Insufficient Evidence': 'bg-stone-100 text-stone-600 border-stone-200',
};

export const EvidenceBadge: React.FC<{ level: EvidenceClassification; className?: string }> = ({
  level,
  className,
}) => {
  return <span className={cn('clinical-badge', STYLE_MAP[level], className)}>{level}</span>;
};
