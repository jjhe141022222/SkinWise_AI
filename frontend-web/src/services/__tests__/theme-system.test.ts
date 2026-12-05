import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  persistThemePreference,
  readStoredThemePreference,
  resolveTheme,
} from '@/store/themeUtils';

describe('SkinWise AI theme system', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('resolves dark, light, and system preferences accurately', () => {
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });

  it('persists and reads theme preference from localStorage', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
      },
    });

    expect(readStoredThemePreference()).toBe('system');
    persistThemePreference('light');
    expect(store.get(THEME_STORAGE_KEY)).toBe('light');
    expect(readStoredThemePreference()).toBe('light');
    persistThemePreference('dark');
    expect(readStoredThemePreference()).toBe('dark');
  });

  it('applies data-theme and dark class cleanly to documentElement', () => {
    const attrs = new Map<string, string>();
    const classes = new Set<string>();
    vi.stubGlobal('document', {
      documentElement: {
        setAttribute: (k: string, v: string) => attrs.set(k, v),
        classList: {
          toggle: (cls: string, force: boolean) => {
            if (force) classes.add(cls);
            else classes.delete(cls);
          },
        },
      },
    });

    applyThemeToDocument('dark');
    expect(attrs.get('data-theme')).toBe('dark');
    expect(classes.has('dark')).toBe(true);

    applyThemeToDocument('light');
    expect(attrs.get('data-theme')).toBe('light');
    expect(classes.has('dark')).toBe(false);
  });
});
