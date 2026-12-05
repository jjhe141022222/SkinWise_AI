import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export const Breadcrumb: React.FC<{ items: BreadcrumbItem[] }> = ({ items }) => (
  <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-ink-muted">
    {items.map((item, idx) => (
      <React.Fragment key={`${item.label}-${idx}`}>
        {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-ink-muted/60" />}
        {item.to ? (
          <Link to={item.to} className="hover:text-forest transition-colors">
            {item.label}
          </Link>
        ) : (
          <span className="font-medium text-ink">{item.label}</span>
        )}
      </React.Fragment>
    ))}
  </nav>
);
