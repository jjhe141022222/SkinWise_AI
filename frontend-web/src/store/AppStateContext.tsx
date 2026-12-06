import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEMO_ASSESSMENTS,
  DEMO_COLLECTION,
  DEMO_PROGRESS_ENTRIES,
  DEMO_SKIN_PROFILE,
} from '@/mocks/skinProfile';
import { DEMO_PRODUCTS } from '@/mocks/products';
import { DEMO_ROUTINE_STEPS } from '@/mocks/routines';
import type {
  CollectionItem,
  ProductRecord,
  ProgressEntry,
  RoutineStep,
  SkinAssessmentRecord,
  SkinProfile,
} from '@/types';
import { AppStateContext, type ToastMessage } from './app-state-context';
import {
  applyThemeToDocument,
  getSystemPrefersDark,
  persistThemePreference,
  readStoredThemePreference,
  resolveTheme,
  type ThemePreference,
} from './themeUtils';

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(readStoredThemePreference);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(getSystemPrefersDark);
  const theme = resolveTheme(themePreference, systemPrefersDark);
  const [demoMode] = useState(true);
  const [profile, setProfile] = useState<SkinProfile>(DEMO_SKIN_PROFILE);
  const [products, setProducts] = useState<ProductRecord[]>(DEMO_PRODUCTS);
  const [activeFormulaProductId, setActiveFormulaProductId] = useState<string>(DEMO_PRODUCTS[0].id);
  const [collection, setCollection] = useState<CollectionItem[]>(DEMO_COLLECTION);
  const [routines, setRoutines] = useState<RoutineStep[]>(DEMO_ROUTINE_STEPS);
  const [assessments, setAssessments] = useState<SkinAssessmentRecord[]>(DEMO_ASSESSMENTS);
  const [progressEntries, setProgressEntries] = useState<ProgressEntry[]>(DEMO_PROGRESS_ENTRIES);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const setThemePreference = useCallback((pref: ThemePreference) => {
    setThemePreferenceState(pref);
    persistThemePreference(pref);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemePreferenceState((prev) => {
      const next: ThemePreference = prev === 'dark' ? 'light' : prev === 'light' ? 'system' : 'dark';
      persistThemePreference(next);
      return next;
    });
  }, []);

  const updateProfile = useCallback((patch: Partial<SkinProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const addCustomProduct = useCallback((product: ProductRecord) => {
    setProducts((prev) => [product, ...prev.filter((p) => p.id !== product.id)]);
    setActiveFormulaProductId(product.id);
  }, []);

  const addToCollection = useCallback((item: CollectionItem) => {
    setCollection((prev) => [item, ...prev.filter((c) => c.id !== item.id)]);
  }, []);

  const toggleArchiveCollection = useCallback((id: string) => {
    setCollection((prev) =>
      prev.map((c) => (c.id === id ? { ...c, archived: !c.archived } : c))
    );
  }, []);

  const removeFromCollection = useCallback((id: string) => {
    setCollection((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const addAssessment = useCallback((record: SkinAssessmentRecord) => {
    setAssessments((prev) => [record, ...prev]);
  }, []);

  const addProgressEntry = useCallback((entry: ProgressEntry) => {
    setProgressEntries((prev) => [...prev, entry]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((title: string, variant: ToastMessage['variant'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, variant }]);
    setTimeout(() => {
      dismissToast(id);
    }, 3600);
  }, [dismissToast]);

  const activeFormulaProduct = useMemo(
    () => products.find((p) => p.id === activeFormulaProductId) || products[0],
    [products, activeFormulaProductId],
  );

  const contextValue = useMemo(
    () => ({
      theme,
      themePreference,
      setThemePreference,
      toggleTheme,
      demoMode,
      profile,
      updateProfile,
      products,
      addCustomProduct,
      activeFormulaProduct,
      setActiveFormulaProductId,
      collection,
      addToCollection,
      toggleArchiveCollection,
      removeFromCollection,
      routines,
      setRoutines,
      assessments,
      addAssessment,
      progressEntries,
      addProgressEntry,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      theme,
      themePreference,
      setThemePreference,
      toggleTheme,
      demoMode,
      profile,
      updateProfile,
      products,
      addCustomProduct,
      activeFormulaProduct,
      collection,
      addToCollection,
      toggleArchiveCollection,
      removeFromCollection,
      routines,
      assessments,
      addAssessment,
      progressEntries,
      addProgressEntry,
      toasts,
      pushToast,
      dismissToast,
    ],
  );

  return (
    <AppStateContext.Provider value={contextValue}>
      {children}
    </AppStateContext.Provider>
  );
};
