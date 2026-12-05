import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { SkinWiseLogo } from '@/components/brand/SkinWiseLogo';
import { NAV_ITEMS, type NavItem } from './navigation';

export const Sidebar: React.FC<{
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}> = ({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) => {
  const { pathname } = useLocation();
  const overviewItem = NAV_ITEMS.filter((i) => i.id === 'overview');
  const coreItems = NAV_ITEMS.filter((i) => i.section === 'CORE');
  const settingsItem = NAV_ITEMS.filter((i) => i.id === 'settings');

  const isItemActive = (item: NavItem) =>
    item.matchPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const renderGroup = (title: string | null, items: NavItem[]) => (
    <div className="mb-5">
      {!collapsed && title && (
        <div className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--sw-text-accent)]">
          {title}
        </div>
      )}
      <div className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item);
          return (
            <NavLink
              key={item.id}
              to={item.path}
              onClick={onCloseMobile}
              title={collapsed ? item.label : undefined}
              className={cn(
                'group flex items-center justify-between gap-2.5 rounded-clinical px-3 py-2.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]',
                active
                  ? 'bg-[var(--sw-surface-active)] font-semibold text-[var(--sw-text-primary)] shadow-sm ring-1 ring-[var(--sw-border-accent)]'
                  : 'text-[var(--sw-text-secondary)] hover:bg-[var(--sw-surface)] hover:text-[var(--sw-text-primary)]',
                collapsed && 'justify-center px-2'
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-colors',
                    active ? 'text-[var(--sw-text-accent)]' : 'text-[var(--sw-text-muted)] group-hover:text-[var(--sw-text-accent)]'
                  )}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </div>
              {!collapsed && active && (
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#E9B7C7]" aria-hidden="true" />
              )}
            </NavLink>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[var(--sw-canvas)]/75 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[var(--sw-border)] bg-[var(--sw-canvas)] text-[var(--sw-text-primary)] transition-all duration-200 lg:static lg:translate-x-0',
          collapsed ? 'w-[72px]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--sw-border)] px-3.5">
          <SkinWiseLogo variant="dark" collapsed={collapsed} />

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden rounded-lg p-1.5 text-[var(--sw-text-muted)] hover:bg-[var(--sw-surface)] hover:text-[var(--sw-text-primary)] lg:inline-flex"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[var(--sw-text-muted)] hover:bg-[var(--sw-surface)] hover:text-[var(--sw-text-primary)] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-5">
          {renderGroup(null, overviewItem)}
          {renderGroup('Core Features', coreItems)}
          {renderGroup('Preferences', settingsItem)}
        </nav>

        {!collapsed && (
          <div className="m-3 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface)] p-3 text-[11px] text-[var(--sw-text-secondary)]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--sw-text-primary)]">Science Registry</span>
              <span className="h-2 w-2 rounded-full bg-[#E9B7C7]" />
            </div>
            <div className="mt-0.5 text-[var(--sw-text-muted)]">EU CosIng · PubChem · CIR</div>
          </div>
        )}
      </aside>
    </>
  );
};
