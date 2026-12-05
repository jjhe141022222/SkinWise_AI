import React, { useEffect, useState } from 'react';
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

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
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
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const updateProfile = (patch: Partial<SkinProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const addCustomProduct = (product: ProductRecord) => {
    setProducts((prev) => [product, ...prev.filter((p) => p.id !== product.id)]);
    setActiveFormulaProductId(product.id);
  };

  const addToCollection = (item: CollectionItem) => {
    setCollection((prev) => [item, ...prev.filter((c) => c.id !== item.id)]);
  };

  const toggleArchiveCollection = (id: string) => {
    setCollection((prev) =>
      prev.map((c) => (c.id === id ? { ...c, archived: !c.archived } : c))
    );
  };

  const removeFromCollection = (id: string) => {
    setCollection((prev) => prev.filter((c) => c.id !== id));
  };

  const addAssessment = (record: SkinAssessmentRecord) => {
    setAssessments((prev) => [record, ...prev]);
  };

  const addProgressEntry = (entry: ProgressEntry) => {
    setProgressEntries((prev) => [...prev, entry]);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (title: string, variant: ToastMessage['variant'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, variant }]);
    setTimeout(() => {
      dismissToast(id);
    }, 3600);
  };

  const activeFormulaProduct =
    products.find((p) => p.id === activeFormulaProductId) || products[0];

  return (
    <AppStateContext.Provider
      value={{
        theme,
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
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};
