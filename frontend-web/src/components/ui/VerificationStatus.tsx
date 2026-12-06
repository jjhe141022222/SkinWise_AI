import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, FlaskConical, HelpCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { VerificationState } from '@/types';

const CONFIG: Record<
  VerificationState,
  { label: string; classes: string; Icon: React.FC<{ className?: string }> }
> = {
  verified: {
    label: 'BPOM Verified',
    classes: 'bg-[var(--sw-surface-active)] text-[var(--sw-text-accent)] border-[var(--sw-border-accent)]',
    Icon: CheckCircle2,
  },
  not_found: {
    label: 'Not Found',
    classes: 'bg-[var(--sw-surface)] text-[var(--sw-text-muted)] border-[var(--sw-border)]',
    Icon: HelpCircle,
  },
  mismatch: {
    label: 'Product Mismatch',
    classes: 'bg-[var(--sw-surface-active)] text-[var(--sw-text-primary)] border-[#5369D9]',
    Icon: XCircle,
  },
  unavailable: {
    label: 'Source Unavailable',
    classes: 'bg-[var(--sw-surface-elevated)] text-[var(--sw-text-accent)] border-[var(--sw-border-accent)]',
    Icon: AlertTriangle,
  },
  pending: {
    label: 'Pending Verification',
    classes: 'bg-[var(--sw-surface-elevated)] text-[var(--sw-text-lavender)] border-[var(--sw-border-accent)]',
    Icon: Clock,
  },
  demo: {
    label: 'DEMO Fixture (Unverified)',
    classes: 'bg-[var(--sw-surface-elevated)] text-[var(--sw-text-secondary)] border-[var(--sw-border)]',
    Icon: FlaskConical,
  },
};

export const VerificationStatus: React.FC<{ state: VerificationState; className?: string }> = ({
  state,
  className,
}) => {
  const { label, classes, Icon } = CONFIG[state];
  return (
    <span className={cn('clinical-badge', classes, className)}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
};
