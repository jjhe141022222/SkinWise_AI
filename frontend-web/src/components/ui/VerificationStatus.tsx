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
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Icon: CheckCircle2,
  },
  not_found: {
    label: 'Not Found',
    classes: 'bg-stone-100 text-stone-700 border-stone-200',
    Icon: HelpCircle,
  },
  mismatch: {
    label: 'Product Mismatch',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
    Icon: XCircle,
  },
  unavailable: {
    label: 'Source Unavailable',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    Icon: AlertTriangle,
  },
  pending: {
    label: 'Pending Verification',
    classes: 'bg-sky-50 text-sky-800 border-sky-200',
    Icon: Clock,
  },
  demo: {
    label: 'DEMO Fixture (Unverified)',
    classes: 'bg-beige text-forest border-border',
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
