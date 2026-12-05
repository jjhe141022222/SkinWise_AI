import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useAppState } from '@/store/useAppState';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useAppState();
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2">
      {toasts.map((t) => {
        const Icon =
          t.variant === 'success'
            ? CheckCircle2
            : t.variant === 'warning'
            ? AlertTriangle
            : t.variant === 'error'
            ? AlertCircle
            : Info;

        return (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start gap-2.5 rounded-clinical border border-border bg-surface px-3.5 py-2.5 text-xs text-ink shadow-elevated"
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
            <span className="flex-1 font-medium">{t.title}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-ink-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
