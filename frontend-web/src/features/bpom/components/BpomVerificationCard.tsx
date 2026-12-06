import React from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import type { BpomVerificationDto } from '@/services/bpom-service';
import { BpomStatusBadge } from './BpomStatusBadge';
import { BpomProductDetail } from './BpomProductDetail';
import { BpomCandidateList } from './BpomCandidateList';

export const BpomVerificationCard: React.FC<{
  result: BpomVerificationDto;
  onConfirmCandidate: (nie: string) => void;
  onRetry: () => void;
}> = ({ result, onConfirmCandidate, onRetry }) => (
  <div className="clinical-card p-5 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
      <BpomStatusBadge status={result.verification_status} />
      <div className="flex items-center gap-3 text-xs text-ink-muted">
        <span className="font-mono">Checked: {new Date(result.retrieved_at).toLocaleString()}</span>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Retry</span>
        </button>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
      <div>
        <span className="text-ink-muted">Provider:</span>{' '}
        <strong className="font-mono text-ink">{result.provider_name}</strong>
      </div>
      <div>
        <span className="text-ink-muted">Matching Method:</span>{' '}
        <strong className="text-ink">{result.matching_method}</strong>
      </div>
      <div>
        <span className="text-ink-muted">NIE / Identity Score:</span>{' '}
        <strong className="font-mono text-ink">
          {Math.round((result.scores.nie_match_score ?? 0) * 100)}% /{' '}
          {Math.round((result.scores.identity_match_score ?? 0) * 100)}%
        </strong>
      </div>
    </div>

    {result.error_note && (
      <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3 text-xs text-[var(--sw-text-primary)] space-y-2">
        <div>{result.error_note}</div>
        {result.verification_status === 'SOURCE_UNAVAILABLE' && (
          <div className="text-[11px] text-[var(--sw-text-secondary)]">
            Verifikasi otomatis belum tersedia karena API resmi Satu Data BPOM atau snapshot dataset resmi belum aktif.{' '}
            <a
              href="https://cekbpom.pom.go.id/produk-kosmetika/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--sw-text-accent)] underline"
            >
              Periksa langsung di Cek BPOM Kosmetika →
            </a>
          </div>
        )}
      </div>
    )}

    {result.matched_record && <BpomProductDetail record={result.matched_record} />}

    {result.verification_status === 'POSSIBLE_MATCH' && result.candidates.length > 0 && (
      <BpomCandidateList candidates={result.candidates} onConfirm={onConfirmCandidate} />
    )}

    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
      <span className="text-ink-muted">{result.disclaimer}</span>
      <a
        href="https://cekbpom.pom.go.id/produk-kosmetika/"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
      >
        <span>Official Cek BPOM Kosmetika</span>
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </div>
  </div>
);
