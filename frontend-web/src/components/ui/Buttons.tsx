import React from 'react';
import { cn } from '@/lib/cn';

export const PrimaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className,
  children,
  ...rest
}) => (
  <button
    {...rest}
    className={cn(
      'inline-flex items-center justify-center gap-2 rounded-clinical border border-[#A85F7C] bg-[#79445F] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:border-[#D58AA6] hover:bg-[#A85F7C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#211923] disabled:cursor-not-allowed disabled:bg-[var(--sw-surface)] disabled:text-[var(--sw-text-muted)] disabled:border-[var(--sw-border)]',
      className
    )}
  >
    {children}
  </button>
);

export const SecondaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className,
  children,
  ...rest
}) => (
  <button
    {...rest}
    className={cn(
      'inline-flex items-center justify-center gap-2 rounded-clinical border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-4 py-2.5 text-xs font-semibold text-[var(--sw-text-primary)] shadow-sm transition-colors hover:border-[#D58AA6] hover:bg-[var(--sw-surface-active)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] disabled:opacity-50',
      className
    )}
  >
    {children}
  </button>
);

export const PremiumCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => (
  <div className={cn('premium-card p-5', className)}>{children}</div>
);

export const StatusBadge: React.FC<{
  tone?: 'powder' | 'blush' | 'lavender' | 'midnight';
  children: React.ReactNode;
  className?: string;
}> = ({ tone = 'powder', children, className }) => {
  const styles =
    tone === 'blush'
      ? 'border-[var(--sw-border-accent)] bg-[var(--sw-surface-active)] text-[var(--sw-text-accent)]'
      : tone === 'lavender'
      ? 'border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-lavender)]'
      : tone === 'midnight'
      ? 'border-[#A85F7C] bg-[#A85F7C] text-white'
      : 'border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-secondary)]';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
        styles,
        className
      )}
    >
      {children}
    </span>
  );
};
