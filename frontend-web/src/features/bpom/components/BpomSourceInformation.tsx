import React from 'react';
import type { BpomSourceStatusDto } from '@/services/bpom-service';

export const BpomSourceInformation: React.FC<{ status: BpomSourceStatusDto | null }> = ({ status }) => (
  <div className="clinical-card p-4 text-xs space-y-2">
    <div className="font-bold text-ink">Official BPOM Source Information</div>
    <div className="text-ink-muted">
      Active Provider: <strong className="font-mono text-ink">{status?.active_provider || 'official_cekbpom_fallback'}</strong>
    </div>
    <div className="text-ink-muted">
      Satu Data BPOM API Configured:{' '}
      <strong>{status?.official_satudata_configured ? 'Yes' : 'No (Credentials Required)'}</strong>
    </div>
    <div className="text-ink-muted">
      Synchronized Official Snapshots: <strong className="font-mono">{status?.synchronized_snapshots_count ?? 0}</strong>
    </div>
  </div>
);

export const BpomSourceStatus = BpomSourceInformation;
