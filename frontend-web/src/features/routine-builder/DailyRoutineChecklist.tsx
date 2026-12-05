import React from 'react';
import { CheckCircle2, Circle, RotateCcw, SkipForward } from 'lucide-react';
import type { TodayChecklistDto, TodayChecklistStepDto } from '@/services/routine-service';

export const DailyRoutineChecklist: React.FC<{
  checklist: TodayChecklistDto | null;
  loading: boolean;
  onLogStep: (
    step: TodayChecklistStepDto,
    status: 'pending' | 'completed' | 'skipped'
  ) => void;
}> = ({ checklist, loading, onLogStep }) => {
  if (loading) {
    return (
      <div className="clinical-card p-6 text-center text-xs text-ink-muted">
        Memuat checklist rutinitas harian Anda...
      </div>
    );
  }

  if (!checklist || checklist.summary.total_steps === 0) {
    return (
      <div className="clinical-card p-6 text-center space-y-2 text-xs">
        <div className="font-bold text-ink">Belum Ada Langkah Aktif Hari Ini</div>
        <p className="text-ink-muted">
          Buat atau aktifkan rutinitas AM/PM untuk mulai mencatat penyelesaian langkah harian Anda.
        </p>
      </div>
    );
  }

  const renderGroup = (title: string, steps: TodayChecklistStepDto[]) => (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs font-bold text-ink">
        <span>{title}</span>
        <span className="font-mono text-ink-muted">{steps.length} langkah</span>
      </div>
      {steps.length === 0 ? (
        <div className="rounded-clinical border border-border bg-beige/30 p-3 text-xs text-ink-muted">
          Tidak ada langkah terjadwal untuk periode ini.
        </div>
      ) : (
        steps.map((step) => {
          const isDone = step.completion_status === 'completed';
          const isSkipped = step.completion_status === 'skipped';
          return (
            <div
              key={step.step_id}
              className={`rounded-clinical border p-3 text-xs flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between ${
                isDone
                  ? 'border-forest/30 bg-mint-subtle/40'
                  : isSkipped
                  ? 'border-border bg-beige/40 opacity-75'
                  : 'border-border bg-surface'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  {isDone ? (
                    <CheckCircle2 className="h-4 w-4 text-forest" />
                  ) : (
                    <Circle className="h-4 w-4 text-ink-muted" />
                  )}
                  <span className="font-semibold text-ink">
                    {step.brand ? `${step.brand} — ` : ''}
                    {step.product_name}
                  </span>
                  <span className="rounded bg-beige px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                    {step.category}
                  </span>
                </div>
                <div className="mt-1 pl-6 text-[11px] text-ink-muted">
                  {step.routine_name} · {step.frequency}
                </div>
              </div>

              <div className="flex items-center gap-1.5 pl-6 sm:pl-0">
                {!isDone ? (
                  <button
                    type="button"
                    onClick={() => onLogStep(step, 'completed')}
                    className="rounded-clinical bg-forest px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-forest-deep"
                  >
                    Selesai
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onLogStep(step, 'pending')}
                    className="inline-flex items-center gap-1 rounded-clinical border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-beige/60"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Undo</span>
                  </button>
                )}
                {!isSkipped && !isDone && (
                  <button
                    type="button"
                    onClick={() => onLogStep(step, 'skipped')}
                    className="inline-flex items-center gap-1 rounded-clinical border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-muted hover:text-ink"
                  >
                    <SkipForward className="h-3 w-3" />
                    <span>Lewati</span>
                  </button>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <section className="clinical-card p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div>
          <h3 className="text-sm font-bold text-ink">
            Daily Routine Checklist ({checklist.scheduled_date})
          </h3>
          <p className="text-[11px] text-ink-muted">
            Zona waktu: {checklist.timezone_name} · Konsistensi 7 hari:{' '}
            {checklist.summary.weekly_average_completion}% ({checklist.summary.weekly_logged_days}{' '}
            hari tercatat)
          </p>
        </div>
        <div className="rounded-clinical border border-forest/25 bg-mint-subtle px-3.5 py-1.5 text-center">
          <div className="font-mono text-lg font-bold text-forest">
            {checklist.summary.completion_percentage}%
          </div>
          <div className="text-[10px] font-semibold text-forest">
            {checklist.summary.completed_steps}/{checklist.summary.total_steps} Selesai
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {renderGroup('Morning Routine (AM)', checklist.am_steps)}
        {renderGroup('Evening Routine (PM)', checklist.pm_steps)}
      </div>
    </section>
  );
};
