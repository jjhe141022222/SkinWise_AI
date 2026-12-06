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
    <div className="mb-2 flex items-center justify-between text-xs text-[var(--sw-text-secondary)]">
      <span className="font-semibold text-[var(--sw-text-primary)]">Langkah {currentStep} dari {STEPS.length}</span>
      <span className="font-mono text-[var(--sw-text-accent)]">{Math.round((currentStep / STEPS.length) * 100)}%</span>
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
            className={`px-2 py-1.5 text-[11px] font-semibold ${
              active
                ? 'sw-option-pill-active'
                : done
                ? 'rounded-md border border-[var(--sw-border-accent)] bg-[var(--sw-surface-active)] text-[var(--sw-text-accent)] hover:border-[#5369D9] hover:text-[var(--sw-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]'
                : 'sw-option-pill text-[var(--sw-text-secondary)]'
            }`}
          >
            {stepNum}. {label}
          </button>
        );
      })}
    </div>
  </div>
);
