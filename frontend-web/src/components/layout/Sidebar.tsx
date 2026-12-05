import React from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { NAV_ITEMS } from './navigation';

export const Sidebar: React.FC<{
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}> = ({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) => {
  const workspaceItems = NAV_ITEMS.filter((i) => i.section === 'WORKSPACE');
  const vaultItems = NAV_ITEMS.filter((i) => i.section === 'INTELLIGENCE & VAULT');

  const renderGroup = (title: string, items: typeof NAV_ITEMS) => (
    <div className="mb-4">
      {!collapsed && (
        <div className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
          {title}
        </div>
      )}
      <div className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.id}
              to={item.path}
              onClick={onCloseMobile}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-clinical px-3 py-2 text-xs font-medium transition-colors',
                  isActive
                    ? 'bg-forest text-white shadow-sm'
                    : 'text-ink-muted hover:bg-beige/70 hover:text-ink',
                  collapsed && 'justify-center px-2'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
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
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-surface transition-all duration-200 lg:static lg:translate-x-0',
          collapsed ? 'w-[68px]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-3">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest text-xs font-bold text-white">
              SW
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-ink">SkinWise AI</div>
                <div className="truncate text-[10px] font-medium uppercase tracking-wider text-sage">
                  Clinical Intelligence
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden rounded-md p-1.5 text-ink-muted hover:bg-beige/70 hover:text-ink lg:inline-flex"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-ink-muted hover:bg-beige/70 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-2.5 py-4">
          {renderGroup('Workspace', workspaceItems)}
          {renderGroup('Intelligence & Vault', vaultItems)}
        </nav>

        {!collapsed && (
          <div className="border-t border-border p-3 text-[11px] text-ink-muted">
            <div className="font-semibold text-ink">Evidence Registry</div>
            <div className="mt-0.5">EU CosIng · PubChem · CIR</div>
            <div className="mt-1 font-mono text-[10px] text-sage">Phase 1 UI · Demo Mode</div>
          </div>
        )}
      </aside>
    </>
  );
};
