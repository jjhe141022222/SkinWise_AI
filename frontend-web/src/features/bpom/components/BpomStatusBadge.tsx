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
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Icon: CheckCircle2,
  },
  VERIFIED_BUT_EXPIRED: {
    label: 'Terdaftar tetapi kedaluwarsa',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    Icon: Clock,
  },
  NOT_FOUND: {
    label: 'Tidak ditemukan pada sumber yang diperiksa',
    classes: 'bg-stone-100 text-stone-700 border-stone-200',
    Icon: HelpCircle,
  },
  POSSIBLE_MATCH: {
    label: 'Kemungkinan cocok — perlu konfirmasi',
    classes: 'bg-sky-50 text-sky-800 border-sky-200',
    Icon: Search,
  },
  UNVERIFIED: {
    label: 'Belum terverifikasi',
    classes: 'bg-beige text-ink border-border',
    Icon: ShieldAlert,
  },
  SOURCE_UNAVAILABLE: {
    label: 'Sumber BPOM tidak tersedia',
    classes: 'bg-amber-50 text-amber-900 border-amber-200',
    Icon: AlertTriangle,
  },
  SOURCE_DATA_STALE: {
    label: 'Data sumber sudah lama',
    classes: 'bg-amber-50 text-amber-900 border-amber-200',
    Icon: Clock,
  },
  MANUAL_REVIEW_REQUIRED: {
    label: 'Perlu pemeriksaan manual',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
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
