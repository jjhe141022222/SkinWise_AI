import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { LUMI_FEATURE_GUIDES } from '@/data/lumiFeatureGuides';
import type { PreferredCompanion } from '@/components/brand/CompanionMascot';
import { LumiGuideContext, type TourStatus, type WelcomeStatus } from './useLumiGuide';
import {
  playSparkleChime,
  playSuccessChime,
  playWelcomeChime,
  setSfxVolume as setSfxVolumeScale,
  setSoundControllerEnabled,
} from '@/services/sound-effects';
import {
  destroySoundtrack,
  setSoundtrackMood,
  setSoundtrackVolume,
  startSoundtrack,
  stopSoundtrack,
} from '@/services/soundtrack';

const QUEST_STORAGE_KEY = 'skinwise_lumi_quest_state';
const SPLASH_SESSION_KEY = 'skinwise_splash_seen';

interface PersistedQuestState {
  welcomeStatus: WelcomeStatus;
  tourStatus: TourStatus;
  exploredRoutes: string[];
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  showLumiGreeting: boolean;
  showDecorations: boolean;
  reduceAnimations: boolean;
  preferredCompanion: PreferredCompanion;
  dailyCheckedDate: string;
  dailyCheckedMissionIds: string[];
}

const todayIso = () => new Date().toISOString().slice(0, 10);

const DEFAULT_STATE: PersistedQuestState = {
  welcomeStatus: 'unseen',
  tourStatus: 'unseen',
  exploredRoutes: [],
  soundEnabled: false,
  musicEnabled: false,
  musicVolume: 0.55,
  sfxVolume: 0.75,
  showLumiGreeting: true,
  showDecorations: true,
  reduceAnimations: false,
  preferredCompanion: 'lumi',
  dailyCheckedDate: todayIso(),
  dailyCheckedMissionIds: [],
};

const readQuestState = (): PersistedQuestState => {
  try {
    const raw = window.localStorage.getItem(QUEST_STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedQuestState>;
    const today = todayIso();
    const sameDay = parsed.dailyCheckedDate === today;
    return {
      welcomeStatus:
        parsed.welcomeStatus === 'started' || parsed.welcomeStatus === 'skipped'
          ? parsed.welcomeStatus
          : 'unseen',
      tourStatus:
        parsed.tourStatus === 'completed' || parsed.tourStatus === 'skipped'
          ? parsed.tourStatus
          : 'unseen',
      exploredRoutes: Array.isArray(parsed.exploredRoutes)
        ? parsed.exploredRoutes.filter((r): r is string => typeof r === 'string')
        : [],
      soundEnabled: Boolean(parsed.soundEnabled),
      musicEnabled: false, // Never autoplay music across fresh page loads
      musicVolume:
        typeof parsed.musicVolume === 'number' && parsed.musicVolume >= 0 && parsed.musicVolume <= 1
          ? parsed.musicVolume
          : 0.35,
      sfxVolume:
        typeof parsed.sfxVolume === 'number' && parsed.sfxVolume >= 0 && parsed.sfxVolume <= 1
          ? parsed.sfxVolume
          : 0.6,
      showLumiGreeting: parsed.showLumiGreeting !== false,
      showDecorations: parsed.showDecorations !== false,
      reduceAnimations: Boolean(parsed.reduceAnimations),
      preferredCompanion: parsed.preferredCompanion === 'lumo' ? 'lumo' : 'lumi',
      dailyCheckedDate: today,
      dailyCheckedMissionIds:
        sameDay && Array.isArray(parsed.dailyCheckedMissionIds)
          ? parsed.dailyCheckedMissionIds.filter((x): x is string => typeof x === 'string')
          : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
};

const writeQuestState = (state: PersistedQuestState) => {
  try {
    window.localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage access errors
  }
};

const shouldShowInitialSplash = (welcomeStatus: WelcomeStatus): boolean => {
  try {
    if (welcomeStatus !== 'unseen') {
      return false;
    }
    if (window.sessionStorage.getItem(SPLASH_SESSION_KEY) === '1') {
      return false;
    }
    const path = window.location.pathname;
    return path === '/' || path === '/overview';
  } catch {
    return false;
  }
};

const markSplashSeen = () => {
  try {
    window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
  } catch {
    // Ignore storage errors
  }
};

export const LumiGuideProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [quest, setQuest] = useState<PersistedQuestState>(readQuestState);
  const [splashOpen, setSplashOpen] = useState<boolean>(() =>
    shouldShowInitialSplash(readQuestState().welcomeStatus)
  );
  const [welcomeOpen, setWelcomeOpen] = useState<boolean>(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [replayingRoute, setReplayingRoute] = useState<string | null>(null);
  const [musicError, setMusicError] = useState<string | null>(null);
  const clearMusicError = useCallback(() => setMusicError(null), []);

  const isReturningUser = quest.welcomeStatus !== 'unseen';

  useEffect(() => {
    setSoundControllerEnabled(quest.soundEnabled);
    setSfxVolumeScale(quest.sfxVolume);
  }, [quest.soundEnabled, quest.sfxVolume]);

  useEffect(() => {
    setSoundtrackVolume(quest.musicVolume);
  }, [quest.musicVolume]);

  useEffect(() => {
    if (splashOpen || welcomeOpen) {
      setSoundtrackMood('welcome');
    } else if (tourOpen) {
      setSoundtrackMood('feature');
    } else {
      setSoundtrackMood('home');
    }
  }, [splashOpen, welcomeOpen, tourOpen]);

  useEffect(() => () => destroySoundtrack(), []);

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-reduce-motion',
      quest.reduceAnimations ? 'true' : 'false'
    );
  }, [quest.reduceAnimations]);

  const updateQuest = useCallback((updater: (prev: PersistedQuestState) => PersistedQuestState) => {
    setQuest((prev) => {
      const next = updater(prev);
      writeQuestState(next);
      return next;
    });
  }, []);

  const openSplash = useCallback(() => setSplashOpen(true), []);

  const closeSplash = useCallback(
    (action: 'start' | 'skip') => {
      setSplashOpen(false);
      markSplashSeen();
      if (action === 'start') {
        setSoundControllerEnabled(true);
        if (!quest.musicEnabled) {
          void startSoundtrack(quest.musicVolume).then((res) => {
            if (!res.ok) {
              setMusicError(res.error || 'Could not start background music.');
              updateQuest((prev) => ({ ...prev, musicEnabled: false }));
            } else {
              setMusicError(null);
            }
          });
        }
        updateQuest((prev) => ({
          ...prev,
          soundEnabled: true,
          musicEnabled: true,
          welcomeStatus: prev.welcomeStatus === 'unseen' ? 'started' : prev.welcomeStatus,
        }));
      } else {
        updateQuest((prev) =>
          prev.welcomeStatus === 'unseen' ? { ...prev, welcomeStatus: 'skipped' } : prev
        );
      }
    },
    [quest.musicEnabled, quest.musicVolume, updateQuest]
  );

  const openWelcome = useCallback(() => setWelcomeOpen(true), []);

  const closeWelcome = useCallback(
    (status: 'started' | 'skipped') => {
      setWelcomeOpen(false);
      updateQuest((prev) => {
        if (prev.soundEnabled && status === 'started') playSparkleChime();
        return { ...prev, welcomeStatus: status };
      });
    },
    [updateQuest]
  );

  const openTour = useCallback((startIndex = 0) => {
    setActiveIndex(Math.max(0, Math.min(startIndex, LUMI_FEATURE_GUIDES.length - 1)));
    setTourOpen(true);
  }, []);

  const openTourForRoute = useCallback((route: string) => {
    const idx = LUMI_FEATURE_GUIDES.findIndex((g) =>
      g.matchPaths.some((p) => route === p || route.startsWith(`${p}/`))
    );
    setActiveIndex(idx >= 0 ? idx : 0);
    setTourOpen(true);
  }, []);

  const closeTour = useCallback(
    (reason: 'completed' | 'skipped' | 'closed' = 'closed') => {
      setTourOpen(false);
      if (reason === 'completed' || reason === 'skipped') {
        updateQuest((prev) => ({ ...prev, tourStatus: reason }));
      }
    },
    [updateQuest]
  );

  const markFeatureExplored = useCallback(
    (route: string) => {
      setReplayingRoute((curr) => (curr === route ? null : curr));
      updateQuest((prev) => {
        if (prev.soundEnabled) playSparkleChime();
        if (prev.exploredRoutes.includes(route)) return prev;
        return { ...prev, exploredRoutes: [...prev.exploredRoutes, route] };
      });
    },
    [updateQuest]
  );

  const replayFeatureWelcome = useCallback((route: string) => setReplayingRoute(route), []);
  const clearReplayingRoute = useCallback(() => setReplayingRoute(null), []);

  const toggleSound = useCallback(() => {
    updateQuest((prev) => {
      const nextSound = !prev.soundEnabled;
      setSoundControllerEnabled(nextSound);
      if (nextSound) playWelcomeChime(true);
      return { ...prev, soundEnabled: nextSound };
    });
  }, [updateQuest]);

  const toggleMusic = useCallback(() => {
    const nextMusic = !quest.musicEnabled;
    if (nextMusic) {
      setMusicError(null);
      updateQuest((prev) => ({ ...prev, musicEnabled: true }));
      void startSoundtrack(quest.musicVolume).then((res) => {
        if (!res.ok) {
          setMusicError(res.error || 'Could not start background music.');
          updateQuest((prev) => ({ ...prev, musicEnabled: false }));
        }
      });
    } else {
      stopSoundtrack();
      updateQuest((prev) => ({ ...prev, musicEnabled: false }));
    }
  }, [quest.musicEnabled, quest.musicVolume, updateQuest]);

  const setMusicVolume = useCallback(
    (vol: number) => {
      const clamped = Math.max(0, Math.min(1, vol));
      setSoundtrackVolume(clamped);
      updateQuest((prev) => ({ ...prev, musicVolume: clamped }));
    },
    [updateQuest]
  );

  const setSfxVolume = useCallback(
    (vol: number) => {
      const clamped = Math.max(0, Math.min(1, vol));
      setSfxVolumeScale(clamped);
      updateQuest((prev) => ({ ...prev, sfxVolume: clamped }));
    },
    [updateQuest]
  );

  const toggleLumiGreeting = useCallback(() => {
    updateQuest((prev) => ({ ...prev, showLumiGreeting: !prev.showLumiGreeting }));
  }, [updateQuest]);

  const toggleDecorations = useCallback(() => {
    updateQuest((prev) => ({ ...prev, showDecorations: !prev.showDecorations }));
  }, [updateQuest]);

  const toggleReduceAnimations = useCallback(() => {
    updateQuest((prev) => ({ ...prev, reduceAnimations: !prev.reduceAnimations }));
  }, [updateQuest]);

  const setPreferredCompanion = useCallback(
    (companion: PreferredCompanion) => {
      updateQuest((prev) => ({ ...prev, preferredCompanion: companion }));
    },
    [updateQuest]
  );

  const toggleDailyMission = useCallback(
    (id: string) => {
      updateQuest((prev) => {
        const exists = prev.dailyCheckedMissionIds.includes(id);
        if (!exists && prev.soundEnabled) playSuccessChime();
        return {
          ...prev,
          dailyCheckedDate: todayIso(),
          dailyCheckedMissionIds: exists
            ? prev.dailyCheckedMissionIds.filter((x) => x !== id)
            : [...prev.dailyCheckedMissionIds, id],
        };
      });
    },
    [updateQuest]
  );

  const resetQuest = useCallback(() => {
    updateQuest((prev) => ({
      ...DEFAULT_STATE,
      soundEnabled: prev.soundEnabled,
      showLumiGreeting: prev.showLumiGreeting,
      showDecorations: prev.showDecorations,
      reduceAnimations: prev.reduceAnimations,
    }));
    setReplayingRoute(null);
    setSplashOpen(true);
  }, [updateQuest]);

  const value = useMemo(
    () => ({
      splashOpen,
      isReturningUser,
      welcomeOpen,
      welcomeStatus: quest.welcomeStatus,
      tourOpen,
      activeIndex,
      tourStatus: quest.tourStatus,
      exploredRoutes: quest.exploredRoutes,
      soundEnabled: quest.soundEnabled,
      musicEnabled: quest.musicEnabled,
      musicVolume: quest.musicVolume,
      sfxVolume: quest.sfxVolume,
      musicError,
      clearMusicError,
      showLumiGreeting: quest.showLumiGreeting,
      showDecorations: quest.showDecorations,
      reduceAnimations: quest.reduceAnimations,
      preferredCompanion: quest.preferredCompanion,
      dailyCheckedMissionIds: quest.dailyCheckedMissionIds,
      replayingRoute,
      openSplash,
      closeSplash,
      openWelcome,
      closeWelcome,
      openTour,
      openTourForRoute,
      closeTour,
      setActiveIndex,
      markFeatureExplored,
      replayFeatureWelcome,
      clearReplayingRoute,
      toggleSound,
      toggleMusic,
      setMusicVolume,
      setSfxVolume,
      toggleLumiGreeting,
      toggleDecorations,
      toggleReduceAnimations,
      setPreferredCompanion,
      toggleDailyMission,
      resetQuest,
    }),
    [
      splashOpen,
      isReturningUser,
      welcomeOpen,
      quest.welcomeStatus,
      tourOpen,
      activeIndex,
      quest.tourStatus,
      quest.exploredRoutes,
      quest.soundEnabled,
      quest.musicEnabled,
      quest.musicVolume,
      quest.sfxVolume,
      musicError,
      clearMusicError,
      quest.showLumiGreeting,
      quest.showDecorations,
      quest.reduceAnimations,
      quest.preferredCompanion,
      quest.dailyCheckedMissionIds,
      replayingRoute,
      openSplash,
      closeSplash,
      openWelcome,
      closeWelcome,
      openTour,
      openTourForRoute,
      closeTour,
      markFeatureExplored,
      replayFeatureWelcome,
      clearReplayingRoute,
      toggleSound,
      toggleMusic,
      setMusicVolume,
      setSfxVolume,
      toggleLumiGreeting,
      toggleDecorations,
      toggleReduceAnimations,
      setPreferredCompanion,
      toggleDailyMission,
      resetQuest,
    ],
  );

  return (
    <LumiGuideContext.Provider value={value}>
      {children}
    </LumiGuideContext.Provider>
  );
};
