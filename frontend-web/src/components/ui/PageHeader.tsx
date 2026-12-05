import React from 'react';
import { Breadcrumb, type BreadcrumbItem } from './Breadcrumb';

export const PageHeader: React.FC<{
  title: string;
  description: string;
  breadcrumbs?: BreadcrumbItem[];
  badge?: string;
  actions?: React.ReactNode;
}> = ({ title, description, breadcrumbs, badge, actions }) => {
  return (
    <header className="mb-6 border-b border-border pb-5">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="mb-2">
          <Breadcrumb items={breadcrumbs} />
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
            {badge && (
              <span className="rounded-md border border-sage/30 bg-mint-subtle px-2 py-0.5 text-[11px] font-semibold text-forest">
                {badge}
              </span>
            )}
          </div>
          <p className="max-w-3xl text-sm text-ink-muted">{description}</p>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
};
