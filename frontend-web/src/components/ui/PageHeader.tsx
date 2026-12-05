import React from 'react';
import { Breadcrumb, type BreadcrumbItem } from './Breadcrumb';
import { CuteBubbles, FloatingSparkles } from '@/components/brand/CuteOrnaments';

export const PageHeader: React.FC<{
  title: string;
  description: string;
  breadcrumbs?: BreadcrumbItem[];
  badge?: string;
  actions?: React.ReactNode;
}> = ({ title, description, breadcrumbs, badge, actions }) => {
  return (
    <header className="relative mb-6 overflow-hidden rounded-clinical-lg border border-[var(--sw-border)] bg-gradient-to-r from-[var(--sw-hero-from)] via-[var(--sw-hero-via)]/80 to-[var(--sw-hero-from)] px-5 py-4 shadow-clinical sm:px-6 sm:py-5">
      <FloatingSparkles className="pointer-events-none absolute right-14 top-2.5 opacity-75" />
      <CuteBubbles className="pointer-events-none absolute right-2 top-3 opacity-55" />

      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="relative z-10 mb-2">
          <Breadcrumb items={breadcrumbs} />
        </div>
      )}
      <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--sw-text-primary)] sm:text-[26px]">
              {title}
            </h1>
            {badge && (
              <span className="rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface-active)] px-3 py-0.5 text-[11px] font-semibold text-[var(--sw-text-accent)]">
                {badge}
              </span>
            )}
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--sw-text-secondary)]">{description}</p>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
};
