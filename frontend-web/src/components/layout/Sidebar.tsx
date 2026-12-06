import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { SkinWiseLogo } from '@/components/brand/SkinWiseLogo';
import { NAV_ITEMS, type NavItem } from './navigation';
import { useAppState } from '@/store/useAppState';
import { NAV_LABELS } from '@/i18n/translations';

export const Sidebar: React.FC<{
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}> = ({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) => {
  const { pathname } = useLocation();
  const { theme, language } = useAppState();
  const isLight = theme === 'light';
  const navLabels = NAV_LABELS[language];
  const overviewItem = NAV_ITEMS.filter((i) => i.id === 'overview');
  const coreItems = NAV_ITEMS.filter((i) => i.section === 'CORE');
  const settingsItem = NAV_ITEMS.filter((i) => i.id === 'settings');

  const isItemActive = (item: NavItem) =>
    item.matchPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const renderGroup = (title: string | null, items: NavItem[]) => (
    <div className="mb-5">
      {!collapsed && title && (
        <div
          className={`mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] ${
            isLight ? 'text-[#4263D8]' : 'text-[#63D6CE]'
          }`}
        >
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
              title={collapsed ? navLabels[item.id] || item.label : undefined}
              className={cn(
                'group flex items-center justify-between gap-2.5 rounded-clinical px-3 py-2.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5369D9]',
                active
                  ? isLight
                    ? 'bg-gradient-to-r from-[#5369D9] to-[#4263D8] font-semibold text-white shadow-sm ring-1 ring-[#48CFC7]/60'
                    : 'bg-[#303E91] font-semibold text-white shadow-sm ring-1 ring-[#63D6CE]/70'
                  : isLight
                  ? 'text-[#35416B] hover:bg-[#E9EAFF] hover:text-[#17234F]'
                  : 'text-[#CBE8F5] hover:bg-[#303E91]/60 hover:text-white',
                collapsed && 'justify-center px-2'
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-transform group-hover:scale-110',
                    active
                      ? isLight
                        ? 'text-[#BFF7E6]'
                        : 'text-[#63D6CE]'
                      : isLight
                      ? 'text-[#5369D9] group-hover:text-[#4263D8]'
                      : 'text-[#A5A9F5] group-hover:text-[#63D6CE]'
                  )}
                />
                {!collapsed && <span className="truncate">{navLabels[item.id] || item.label}</span>}
              </div>
              {!collapsed && active && (
                <span className="h-2 w-2 shrink-0 rounded-full bg-gradient-to-tr from-[#63D6CE] to-[#D8B4F8]" aria-hidden="true" />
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
          className="fixed inset-0 z-40 bg-[#17234F]/55 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r transition-all duration-200 lg:static lg:translate-x-0',
          isLight
            ? 'border-[#CFE4F7] bg-gradient-to-b from-[#FFFFFF] via-[#F8FBFF] to-[#EAF7FF] text-[#17234F] shadow-[4px_0_24px_rgba(83,105,217,0.08)]'
            : 'border-[#63D6CE]/25 bg-gradient-to-b from-[#202A65] via-[#1C275E] to-[#17234F] text-white shadow-lg',
          collapsed ? 'w-[72px]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div
          className={`flex h-16 items-center justify-between border-b px-3.5 ${
            isLight ? 'border-[#CFE4F7]' : 'border-[#63D6CE]/20'
          }`}
        >
          <SkinWiseLogo variant={isLight ? 'light' : 'dark'} collapsed={collapsed} />

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`hidden rounded-lg p-1.5 lg:inline-flex ${
              isLight
                ? 'text-[#35416B] hover:bg-[#E9EAFF] hover:text-[#17234F]'
                : 'text-[#A5A9F5] hover:bg-[#303E91]/70 hover:text-white'
            }`}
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
          {renderGroup(language === 'id' ? 'Fitur Utama' : 'Core Features', coreItems)}
          {renderGroup(language === 'id' ? 'Preferensi' : 'Preferences', settingsItem)}
        </nav>

        {!collapsed && (
          <div className="m-3 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface)] p-3 text-[11px] text-[var(--sw-text-secondary)]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--sw-text-primary)]">Science Registry</span>
              <span className="h-2 w-2 rounded-full bg-[#63D6CE]" />
            </div>
            <div className="mt-0.5 text-[var(--sw-text-muted)]">EU CosIng · PubChem · CIR</div>
          </div>
        )}
      </aside>
    </>
  );
};
