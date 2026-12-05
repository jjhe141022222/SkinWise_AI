import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  Search,
  ShieldAlert,
} from 'lucide-react';
import type { BpomVerificationStatusCode } from '@/services/bpom-service';

const BADGE_META: Record<
  BpomVerificationStatusCode,
  { label: string; classes: string; Icon: React.FC<{ className?: string }> }
> = {
  VERIFIED: {
    label: 'Terverifikasi',
    classes: 'bg-[var(--sw-surface-active)] text-[var(--sw-text-accent)] border-[var(--sw-border-accent)]',
    Icon: CheckCircle2,
  },
  VERIFIED_BUT_EXPIRED: {
    label: 'Terdaftar tetapi kedaluwarsa',
    classes: 'bg-[var(--sw-surface-elevated)] text-[var(--sw-text-primary)] border-[#A85F7C]',
    Icon: Clock,
  },
  NOT_FOUND: {
    label: 'Tidak ditemukan pada sumber yang diperiksa',
    classes: 'bg-[var(--sw-surface)] text-[var(--sw-text-muted)] border-[var(--sw-border)]',
    Icon: HelpCircle,
  },
  POSSIBLE_MATCH: {
    label: 'Kemungkinan cocok — perlu konfirmasi',
    classes: 'bg-[var(--sw-surface-elevated)] text-[var(--sw-text-lavender)] border-[var(--sw-border-accent)]',
    Icon: Search,
  },
  UNVERIFIED: {
    label: 'Belum terverifikasi',
    classes: 'bg-[var(--sw-surface-elevated)] text-[var(--sw-text-secondary)] border-[var(--sw-border)]',
    Icon: ShieldAlert,
  },
  SOURCE_UNAVAILABLE: {
    label: 'Sumber BPOM tidak tersedia',
    classes: 'bg-[var(--sw-surface-elevated)] text-[var(--sw-text-accent)] border-[var(--sw-border-accent)]',
    Icon: AlertTriangle,
  },
  SOURCE_DATA_STALE: {
    label: 'Data sumber sudah lama',
    classes: 'bg-[var(--sw-surface-elevated)] text-[var(--sw-text-accent)] border-[var(--sw-border-accent)]',
    Icon: Clock,
  },
  MANUAL_REVIEW_REQUIRED: {
    label: 'Perlu pemeriksaan manual',
    classes: 'bg-[var(--sw-surface-active)] text-[var(--sw-text-primary)] border-[#A85F7C]',
    Icon: ShieldAlert,
  },
};

export const BpomStatusBadge: React.FC<{ status: BpomVerificationStatusCode }> = ({ status }) => {
  const { label, classes, Icon } = BADGE_META[status] || BADGE_META.UNVERIFIED;
  return (
    <span className={`clinical-badge ${classes}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
};
