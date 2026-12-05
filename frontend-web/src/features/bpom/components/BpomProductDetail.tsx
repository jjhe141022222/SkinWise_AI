import React from 'react';
import type { BpomCandidateDto } from '@/services/bpom-service';

export const BpomProductDetail: React.FC<{ record: BpomCandidateDto }> = ({ record }) => (
  <div className="rounded-clinical border border-border bg-beige/40 p-4 text-xs space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="font-mono font-bold text-forest">{record.registration_number}</span>
      <span className="rounded border border-border bg-surface px-2 py-0.5 font-semibold">
        {record.category_code} · {record.registration_status}
      </span>
    </div>
    <div className="text-sm font-bold text-ink">{record.product_name}</div>
    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-ink-muted">
      <div>Brand: <strong className="text-ink">{record.brand || '—'}</strong></div>
      <div>Registrant / Manufacturer: <strong className="text-ink">{record.manufacturer_name || record.applicant_name || '—'}</strong></div>
      <div>Source: <strong className="text-ink">{record.official_source}</strong></div>
    </div>
  </div>
);
