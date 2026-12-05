import React from 'react';
import type { BpomVerificationDto } from '@/services/bpom-service';
import { BpomStatusBadge } from './BpomStatusBadge';

export const BpomVerificationHistory: React.FC<{
  items: BpomVerificationDto[];
  onSelect: (item: BpomVerificationDto) => void;
}> = ({ items, onSelect }) => (
  <div className="clinical-card p-5 space-y-3">
    <h2 className="text-sm font-bold text-ink">Verification Audit History</h2>
    {items.length === 0 ? (
      <p className="text-xs text-ink-muted">No verification attempts recorded in this session yet.</p>
    ) : (
      <div className="space-y-2">
        {items.map((item) => (
          <button
            key={item.verification_id}
            type="button"
            onClick={() => onSelect(item)}
            className="flex w-full items-center justify-between gap-2 rounded-clinical border border-border bg-surface p-3 text-left text-xs hover:bg-beige/40"
          >
            <div>
              <div className="font-mono font-bold text-ink">
                {item.registration_number || 'Name/Brand Search'} ({item.category_code})
              </div>
              <div className="text-ink-muted">
                {new Date(item.retrieved_at).toLocaleString()}
              </div>
            </div>
            <BpomStatusBadge status={item.verification_status} />
          </button>
        ))}
      </div>
    )}
  </div>
);
