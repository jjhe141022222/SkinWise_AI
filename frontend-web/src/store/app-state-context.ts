import type React from 'react';
import { createContext } from 'react';
import type { ThemePreference, ResolvedTheme } from './themeUtils';
import type {
  CollectionItem,
  ProductRecord,
  ProgressEntry,
  RoutineStep,
  SkinAssessmentRecord,
  SkinProfile,
} from '@/types';

export interface ToastMessage {
  id: string;
  title: string;
  variant: 'info' | 'success' | 'warning' | 'error';
}

export interface AppStateContextValue {
  theme: ResolvedTheme;
  themePreference: ThemePreference;
  setThemePreference: (pref: ThemePreference) => void;
  toggleTheme: () => void;
  demoMode: boolean;
  profile: SkinProfile;
  updateProfile: (patch: Partial<SkinProfile>) => void;
  products: ProductRecord[];
  addCustomProduct: (product: ProductRecord) => void;
  activeFormulaProduct: ProductRecord;
  setActiveFormulaProductId: (id: string) => void;
  collection: CollectionItem[];
  addToCollection: (item: CollectionItem) => void;
  toggleArchiveCollection: (id: string) => void;
  removeFromCollection: (id: string) => void;
  routines: RoutineStep[];
  setRoutines: React.Dispatch<React.SetStateAction<RoutineStep[]>>;
  assessments: SkinAssessmentRecord[];
  addAssessment: (record: SkinAssessmentRecord) => void;
  progressEntries: ProgressEntry[];
  addProgressEntry: (entry: ProgressEntry) => void;
  toasts: ToastMessage[];
  pushToast: (title: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
}

export const AppStateContext = createContext<AppStateContextValue | null>(null);
