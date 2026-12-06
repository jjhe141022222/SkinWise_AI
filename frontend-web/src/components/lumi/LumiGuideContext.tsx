import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { LUMI_FEATURE_GUIDES } from '@/data/lumiFeatureGuides';
import { LumiGuideContext, type TourStatus, type WelcomeStatus } from './useLumiGuide';

const QUEST_STORAGE_KEY = 'skinwise_lumi_quest_state';
const SPLASH_SESSION_KEY = 'skinwise_splash_seen';

interface PersistedQuestState {
  welcomeStatus: WelcomeStatus;
  tourStatus: TourStatus;
  exploredRoutes: string[];
  soundEnabled: boolean;
  showLumiGreeting: boolean;
  showDecorations: boolean;
  reduceAnimations: boolean;
  dailyCheckedDate: string;
  dailyCheckedMissionIds: string[];
}

const todayIso = () => new Date().toISOString().slice(0, 10);

const DEFAULT_STATE: PersistedQuestState = {
  welcomeStatus: 'unseen',
  tourStatus: 'unseen',
  exploredRoutes: [],
  soundEnabled: false,
  showLumiGreeting: true,
  showDecorations: true,
  reduceAnimations: false,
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
      showLumiGreeting: parsed.showLumiGreeting !== false,
      showDecorations: parsed.showDecorations !== false,
      reduceAnimations: Boolean(parsed.reduceAnimations),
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

const shouldShowInitialSplash = (): boolean => {
  try {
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

const playSoftChime = () => {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.24);
  } catch {
    // Ignore audio errors
  }
};

export const LumiGuideProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [quest, setQuest] = useState<PersistedQuestState>(readQuestState);
  const [splashOpen, setSplashOpen] = useState<boolean>(shouldShowInitialSplash);
  const [welcomeOpen, setWelcomeOpen] = useState<boolean>(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [replayingRoute, setReplayingRoute] = useState<string | null>(null);

  const isReturningUser = quest.welcomeStatus !== 'unseen';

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
      const wasUnseen = quest.welcomeStatus === 'unseen';
      if (action === 'start') {
        updateQuest((prev) => {
          if (prev.soundEnabled) playSoftChime();
          return prev.welcomeStatus === 'unseen' ? { ...prev, welcomeStatus: 'started' } : prev;
        });
        if (wasUnseen) {
          setActiveIndex(0);
          setTourOpen(true);
        }
      } else {
        updateQuest((prev) =>
          prev.welcomeStatus === 'unseen' ? { ...prev, welcomeStatus: 'skipped' } : prev
        );
      }
    },
    [quest.welcomeStatus, updateQuest]
  );

  const openWelcome = useCallback(() => setWelcomeOpen(true), []);

  const closeWelcome = useCallback(
    (status: 'started' | 'skipped') => {
      setWelcomeOpen(false);
      updateQuest((prev) => {
        if (prev.soundEnabled && status === 'started') playSoftChime();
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
        if (prev.soundEnabled) playSoftChime();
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
      if (nextSound) playSoftChime();
      return { ...prev, soundEnabled: nextSound };
    });
  }, [updateQuest]);

  const toggleLumiGreeting = useCallback(() => {
    updateQuest((prev) => ({ ...prev, showLumiGreeting: !prev.showLumiGreeting }));
  }, [updateQuest]);

  const toggleDecorations = useCallback(() => {
    updateQuest((prev) => ({ ...prev, showDecorations: !prev.showDecorations }));
  }, [updateQuest]);

  const toggleReduceAnimations = useCallback(() => {
    updateQuest((prev) => ({ ...prev, reduceAnimations: !prev.reduceAnimations }));
  }, [updateQuest]);

  const toggleDailyMission = useCallback(
    (id: string) => {
      updateQuest((prev) => {
        const exists = prev.dailyCheckedMissionIds.includes(id);
        if (!exists && prev.soundEnabled) playSoftChime();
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
      showLumiGreeting: quest.showLumiGreeting,
      showDecorations: quest.showDecorations,
      reduceAnimations: quest.reduceAnimations,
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
      toggleLumiGreeting,
      toggleDecorations,
      toggleReduceAnimations,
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
      quest.showLumiGreeting,
      quest.showDecorations,
      quest.reduceAnimations,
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
      toggleLumiGreeting,
      toggleDecorations,
      toggleReduceAnimations,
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
