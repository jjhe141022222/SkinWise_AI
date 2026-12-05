import React from 'react';
import type { BpomCandidateDto } from '@/services/bpom-service';

export const BpomCandidateList: React.FC<{
  candidates: BpomCandidateDto[];
  onConfirm: (registrationNumber: string) => void;
}> = ({ candidates, onConfirm }) => (
  <div className="space-y-2">
    <div className="text-xs font-bold text-ink">
      Candidate Matches (Confirmation Required — Not Automatically Verified):
    </div>
    {candidates.map((cand) => (
      <div
        key={cand.registration_number}
        className="flex flex-wrap items-center justify-between gap-3 rounded-clinical border border-border bg-surface p-3 text-xs"
      >
        <div>
          <div className="font-mono font-bold text-forest">{cand.registration_number}</div>
          <div className="font-semibold text-ink">{cand.product_name}</div>
          <div className="text-ink-muted">
            {cand.brand || '—'} · Identity match: {Math.round(cand.identity_match_score * 100)}%
          </div>
        </div>
        <button
          type="button"
          onClick={() => onConfirm(cand.registration_number)}
          className="rounded-clinical bg-[#A85F7C] px-3 py-1.5 font-semibold text-white hover:bg-[#D58AA6]"
        >
          Confirm Identity
        </button>
      </div>
    ))}
  </div>
);
