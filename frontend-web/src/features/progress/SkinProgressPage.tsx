import React, { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppState } from '@/store/useAppState';
import {
  progressService,
  type ProgressAnalysisSummaryDto,
  type ProgressRecordDto,
} from '@/services/progress-service';
import { skinAnalysisService } from '@/services/skin-analysis-service';

export const SkinProgressPage: React.FC = () => {
  const { pushToast, authUser, authInitializing } = useAppState();
  const [records, setRecords] = useState<ProgressRecordDto[]>([]);
  const [analyses, setAnalyses] = useState<ProgressAnalysisSummaryDto[]>([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [changes, setChanges] = useState('');
  const [notes, setNotes] = useState('');
  const [compareMsg, setCompareMsg] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadProgress = async () => {
    setErrorMsg(null);
    try {
      const res = await progressService.list();
      setRecords(res.progress_records);
      setAnalyses(res.skin_analyses);
      setDisclaimer(res.disclaimer);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Sign in to view and record your skin progress timeline.'
      );
    }
  };

  useEffect(() => {
    if (authInitializing) return;
    if (!authUser) {
      setRecords([]);
      setAnalyses([]);
      setErrorMsg('Sign in to view and record your skin progress timeline.');
      return;
    }
    loadProgress();
  }, [authUser, authInitializing]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!changes.trim()) return;
    try {
      await progressService.create({
        self_reported_changes: changes.trim(),
        notes: notes.trim() || undefined,
      });
      setChanges('');
      setNotes('');
      pushToast('Skin progress entry saved.', 'success');
      await loadProgress();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Unable to save progress entry.', 'error');
    }
  };

  const handleCompareLatestTwo = async () => {
    if (analyses.length < 2) return;
    try {
      const res = await skinAnalysisService.compare(
        analyses[1].analysis_id,
        analyses[0].analysis_id
      );
      setCompareMsg(res.comparability_warnings);
    } catch (err) {
      setCompareMsg([err instanceof Error ? err.message : 'Unable to compare analyses.']);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skin Progress Tracker"
        description="Chronological skin progress timeline combining self-reported check-ins and saved facial analysis sessions."
        badge="LIVE PROGRESS TRACKER"
        breadcrumbs={[{ label: 'Intelligence & Vault' }, { label: 'Skin Progress' }]}
      />

      {errorMsg && (
        <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-4 text-xs text-[var(--sw-text-primary)]">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="clinical-card p-5 lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-ink">
              Chronological Progress Timeline ({records.length} logs · {analyses.length} facial analyses)
            </h2>
            {analyses.length >= 2 && (
              <button
                type="button"
                onClick={handleCompareLatestTwo}
                className="rounded-clinical border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-beige/60"
              >
                Compare Latest 2 Analyses
              </button>
            )}
          </div>

          {compareMsg.length > 0 && (
            <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3 text-xs text-[var(--sw-text-primary)] space-y-1">
              <div className="font-bold">Comparability Notice</div>
              {compareMsg.map((m) => (
                <div key={m}>• {m}</div>
              ))}
            </div>
          )}

          {records.length === 0 && analyses.length === 0 ? (
            <p className="text-xs text-ink-muted">
              No progress entries or facial analyses recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {records.map((entry) => (
                <div key={entry.id} className="rounded-clinical border border-border bg-surface p-3.5 text-xs">
                  <div className="font-mono font-bold text-forest">{entry.recorded_date}</div>
                  <p className="mt-1 text-ink">{entry.self_reported_changes}</p>
                  {entry.notes && <p className="mt-0.5 text-[11px] text-ink-muted">{entry.notes}</p>}
                </div>
              ))}
            </div>
          )}

          {disclaimer && <p className="text-[11px] text-ink-muted">{disclaimer}</p>}
        </section>

        <form onSubmit={handleAdd} className="clinical-card p-5 space-y-4 h-fit">
          <h2 className="text-sm font-bold text-ink">Log Skin Check-In</h2>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-ink">Self-Reported Skin Changes</span>
            <textarea
              rows={3}
              value={changes}
              onChange={(e) => setChanges(e.target.value)}
              placeholder="e.g. Reduced morning tightness, fewer T-zone clogged pores..."
              className="w-full rounded-clinical border border-border bg-surface p-2.5 text-xs"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-ink">Optional Notes (Lighting / Routine Changes)</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Week 2 on gentle barrier routine"
              className="w-full rounded-clinical border border-border bg-surface px-3 py-2 text-xs"
            />
          </label>
          <button
            type="submit"
            disabled={!changes.trim()}
            className="w-full rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5] disabled:opacity-50"
          >
            Save Progress Entry
          </button>
        </form>
      </div>
    </div>
  );
};
