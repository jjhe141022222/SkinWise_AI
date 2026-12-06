import { createContext, useContext } from 'react';
import type React from 'react';
import type { PreferredCompanion } from '@/components/brand/CompanionMascot';

export type WelcomeStatus = 'unseen' | 'started' | 'skipped';
export type TourStatus = 'unseen' | 'completed' | 'skipped';

export interface LumiGuideContextValue {
  splashOpen: boolean;
  isReturningUser: boolean;
  welcomeOpen: boolean;
  welcomeStatus: WelcomeStatus;
  tourOpen: boolean;
  activeIndex: number;
  tourStatus: TourStatus;
  exploredRoutes: string[];
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  musicError: string | null;
  clearMusicError: () => void;
  showLumiGreeting: boolean;
  showDecorations: boolean;
  reduceAnimations: boolean;
  preferredCompanion: PreferredCompanion;
  dailyCheckedMissionIds: string[];
  replayingRoute: string | null;
  openSplash: () => void;
  closeSplash: (action: 'start' | 'skip') => void;
  openWelcome: () => void;
  closeWelcome: (status: 'started' | 'skipped') => void;
  openTour: (startIndex?: number) => void;
  openTourForRoute: (route: string) => void;
  closeTour: (reason?: 'completed' | 'skipped' | 'closed') => void;
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  markFeatureExplored: (route: string) => void;
  replayFeatureWelcome: (route: string) => void;
  clearReplayingRoute: () => void;
  toggleSound: () => void;
  toggleMusic: () => void;
  setMusicVolume: (vol: number) => void;
  setSfxVolume: (vol: number) => void;
  toggleLumiGreeting: () => void;
  toggleDecorations: () => void;
  toggleReduceAnimations: () => void;
  setPreferredCompanion: (companion: PreferredCompanion) => void;
  toggleDailyMission: (id: string) => void;
  resetQuest: () => void;
}

export const LumiGuideContext = createContext<LumiGuideContextValue | null>(null);

export const useLumiGuide = (): LumiGuideContextValue => {
  const ctx = useContext(LumiGuideContext);
  if (!ctx) {
    throw new Error('useLumiGuide must be used inside LumiGuideProvider');
  }
  return ctx;
};
