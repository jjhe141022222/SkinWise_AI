export type ThemePreference = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'skinwise_theme_preference';

export function readStoredThemePreference(): ThemePreference {
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (val === 'dark' || val === 'light' || val === 'system') {
      return val;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'system';
}

export function persistThemePreference(pref: ThemePreference): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    // Ignore storage access errors
  }
}

export function getSystemPrefersDark(): boolean {
  try {
    return Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  } catch {
    return true;
  }
}

export function resolveTheme(pref: ThemePreference, systemPrefersDark: boolean): ResolvedTheme {
  if (pref === 'dark' || pref === 'light') return pref;
  return systemPrefersDark ? 'dark' : 'light';
}

export function applyThemeToDocument(resolved: ResolvedTheme): void {
  try {
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.classList.toggle('dark', resolved === 'dark');
  } catch {
    // Ignore SSR/node test environment
  }
}
