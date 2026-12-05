import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const ErrorState: React.FC<{
  title: string;
  message: string;
  onRetry?: () => void;
}> = ({ title, message, onRetry }) => (
  <div className="clinical-card border-rose-200 bg-rose-50/40 p-6">
    <div className="flex items-start gap-3">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <p className="mt-1 text-xs text-ink-muted">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-beige/60"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  </div>
);
