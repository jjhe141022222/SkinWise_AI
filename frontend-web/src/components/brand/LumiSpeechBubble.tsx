import React from 'react';
import { cn } from '@/lib/cn';

export const LumiSpeechBubble: React.FC<{
  title?: string;
  children: React.ReactNode;
  tailSide?: 'left' | 'bottom' | 'none';
  className?: string;
}> = ({ title, children, tailSide = 'left', className }) => (
  <div
    className={cn(
      'sw-speech-reveal relative rounded-2xl border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-4 py-3 text-xs text-[var(--sw-text-primary)] shadow-clinical transition-all duration-200',
      className
    )}
  >
    {tailSide === 'left' && (
      <span
        aria-hidden="true"
        className="absolute -left-2 top-5 h-3.5 w-3.5 rotate-45 border-b border-l border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)]"
      />
    )}
    {tailSide === 'bottom' && (
      <span
        aria-hidden="true"
        className="absolute -bottom-2 right-7 h-3.5 w-3.5 rotate-45 border-b border-r border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)]"
      />
    )}
    {title && (
      <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--sw-text-accent)]">
        {title}
      </div>
    )}
    <div className="relative z-10 leading-relaxed text-[var(--sw-text-secondary)]">{children}</div>
  </div>
);
