import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { LumiMascot } from '@/components/brand/LumiMascot';

export const ErrorState: React.FC<{
  title?: string;
  message: string;
  onRetry?: () => void;
}> = ({ title = 'Unable to complete request', message, onRetry }) => (
  <div className="clinical-card border-[#A85F7C] bg-[var(--sw-surface-active)]/70 p-6">
    <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
      <LumiMascot size="sm" mood="warning" className="shrink-0" />
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--sw-text-accent)]" />
          <h3 className="text-sm font-bold text-[var(--sw-text-primary)]">{title}</h3>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--sw-text-secondary)]">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--sw-text-primary)] hover:bg-[var(--sw-surface-active)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        )}
      </div>
    </div>
  </div>
);
