import React from 'react';
import { cn } from '@/lib/cn';
import type { EvidenceClassification } from '@/types';

const STYLE_MAP: Record<EvidenceClassification, string> = {
  'Strong Clinical Evidence': 'bg-[var(--sw-surface-active)] text-[var(--sw-text-primary)] border-[#5369D9]',
  'Moderate Clinical Evidence': 'bg-[var(--sw-surface-elevated)] text-[var(--sw-text-accent)] border-[var(--sw-border-accent)]',
  'Limited Clinical Evidence': 'bg-[var(--sw-surface-elevated)] text-[var(--sw-text-lavender)] border-[var(--sw-border-accent)]',
  'Preclinical Evidence': 'bg-[var(--sw-surface)] text-[var(--sw-text-secondary)] border-[var(--sw-border)]',
  'Regulatory Consensus': 'bg-[var(--sw-surface-active)] text-[var(--sw-text-accent)] border-[var(--sw-border-accent)]',
  'Insufficient Evidence': 'bg-[var(--sw-surface)] text-[var(--sw-text-muted)] border-[var(--sw-border)]',
};

export const EvidenceBadge: React.FC<{ level: EvidenceClassification; className?: string }> = ({
  level,
  className,
}) => {
  return <span className={cn('clinical-badge', STYLE_MAP[level], className)}>{level}</span>;
};
