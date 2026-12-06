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
      'inline-flex items-center justify-center gap-2 rounded-full border border-[#63D6CE] bg-gradient-to-r from-[#5369D9] via-[#487AD9] to-[#28A9A2] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(83,105,217,0.28),inset_0_1px_1px_rgba(255,255,255,0.48)] transition-all hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_12px_26px_rgba(83,105,217,0.34),0_2px_10px_rgba(99,214,206,0.28)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--sw-canvas)] disabled:cursor-not-allowed disabled:bg-none disabled:bg-[var(--sw-surface)] disabled:text-[var(--sw-text-muted)] disabled:border-[var(--sw-border)] disabled:shadow-none',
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
      'inline-flex items-center justify-center gap-2 rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface)]/90 px-5 py-2.5 text-xs font-semibold text-[var(--sw-text-primary)] shadow-[0_4px_14px_rgba(83,105,217,0.10),inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#5369D9] hover:bg-[var(--sw-surface-active)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] disabled:opacity-50',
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
      ? 'border-[#FFB6E1] bg-[#FFB6E1]/28 text-[var(--sw-text-primary)]'
      : tone === 'lavender'
      ? 'border-[#D8B4F8] bg-[#D8B4F8]/28 text-[var(--sw-text-lavender)]'
      : tone === 'midnight'
      ? 'border-[#63D6CE] bg-gradient-to-r from-[#5369D9] to-[#202A65] text-white'
      : 'border-[#63D6CE] bg-[#DDF5FF]/70 text-[#17234F] dark:bg-[#63D6CE]/20 dark:text-[#DDF5FF]';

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
