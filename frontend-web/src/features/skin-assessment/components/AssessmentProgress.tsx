import React from 'react';

const STEPS = [
  'Karakteristik',
  'Keluhan',
  'Tujuan',
  'Kebiasaan',
  'Sensitivitas',
  'Konfirmasi',
];

export const AssessmentProgress: React.FC<{ currentStep: number; onJump?: (s: number) => void }> = ({
  currentStep,
  onJump,
}) => (
  <div className="clinical-card p-4">
    <div className="flex items-center justify-between text-xs text-ink-muted mb-2">
      <span className="font-semibold text-ink">Langkah {currentStep} dari {STEPS.length}</span>
      <span className="font-mono">{Math.round((currentStep / STEPS.length) * 100)}%</span>
    </div>
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {STEPS.map((label, idx) => {
        const stepNum = idx + 1;
        const active = stepNum === currentStep;
        const done = stepNum < currentStep;
        return (
          <button
            key={label}
            type="button"
            onClick={() => onJump && onJump(stepNum)}
            className={`rounded-md border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
              active
                ? 'border-forest bg-forest text-white'
                : done
                ? 'border-mint bg-mint-subtle text-forest'
                : 'border-border bg-surface text-ink-muted'
            }`}
          >
            {stepNum}. {label}
          </button>
        );
      })}
    </div>
  </div>
);
