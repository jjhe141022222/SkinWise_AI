import React from 'react';
import { cn } from '@/lib/cn';
import { playBubblePop, playSoftClick } from '@/services/sound-effects';

export const PrimaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className,
  children,
  onClick,
  ...rest
}) => (
  <button
    {...rest}
    onClick={(e) => {
      playBubblePop();
      onClick?.(e);
    }}
    className={cn(
      'inline-flex items-center justify-center gap-2 rounded-clinical border border-[#63D6CE] bg-gradient-to-r from-[#5369D9] via-[#4687D4] to-[#35BDB5] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:brightness-105 hover:shadow-md active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--sw-canvas)] disabled:cursor-not-allowed disabled:bg-none disabled:bg-[var(--sw-surface)] disabled:text-[var(--sw-text-muted)] disabled:border-[var(--sw-border)]',
      className
    )}
  >
    {children}
  </button>
);

export const SecondaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className,
  children,
  onClick,
  ...rest
}) => (
  <button
    {...rest}
    onClick={(e) => {
      playSoftClick();
      onClick?.(e);
    }}
    className={cn(
      'inline-flex items-center justify-center gap-2 rounded-clinical border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)]/90 px-4 py-2.5 text-xs font-semibold text-[var(--sw-text-primary)] shadow-sm backdrop-blur-sm transition-all hover:border-[#5369D9] hover:bg-[var(--sw-surface-active)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] disabled:opacity-50',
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
      ? 'border-[#FFB6E1] bg-[#FFB6E1]/25 text-[var(--sw-text-primary)]'
      : tone === 'lavender'
      ? 'border-[#D8B4F8] bg-[#D8B4F8]/25 text-[var(--sw-text-lavender)]'
      : tone === 'midnight'
      ? 'border-[#35BDB5] bg-[#5369D9] text-white'
      : 'border-[#63D6CE] bg-[#BFF7E6]/35 text-[var(--sw-text-primary)]';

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
