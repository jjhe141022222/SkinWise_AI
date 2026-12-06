// Real HTMLAudioElement music player backed by /audio/ocean-jelly-paradise.wav.
// Never autoplays before explicit user interaction, prevents duplicate instances,
// handles play() Promises, and supports smooth fade-in / fade-out.

export type SoundtrackMood = 'home' | 'welcome' | 'feature';

export const SOUNDTRACK_URL = '/audio/ocean-jelly-paradise.wav';

let audioEl: HTMLAudioElement | null = null;
let fadeTimer: number | null = null;
let musicPlaying = false;
let musicVolume = 0.55;
let currentMood: SoundtrackMood = 'home';

function clearFadeTimer(): void {
  if (fadeTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

function getOrCreateAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!audioEl) {
    audioEl = new Audio(SOUNDTRACK_URL);
    audioEl.loop = true;
    audioEl.preload = 'auto';
    audioEl.volume = 0;
  }
  return audioEl;
}

function getMoodMultiplier(): number {
  if (currentMood === 'welcome') return 1.0;
  if (currentMood === 'feature') return 0.88;
  return 0.95;
}

function fadeVolumeTo(target: number, durationMs: number, onDone?: () => void): void {
  clearFadeTimer();
  const audio = audioEl;
  if (!audio || typeof window === 'undefined') {
    onDone?.();
    return;
  }
  const start = audio.volume;
  const clampedTarget = Math.max(0, Math.min(1, target));
  const steps = Math.max(1, Math.round(durationMs / 40));
  let step = 0;

  fadeTimer = window.setInterval(() => {
    step += 1;
    const ratio = Math.min(1, step / steps);
    if (audioEl) {
      audioEl.volume = Math.max(0, Math.min(1, start + (clampedTarget - start) * ratio));
    }
    if (ratio >= 1) {
      clearFadeTimer();
      onDone?.();
    }
  }, 40);
}

export async function startSoundtrack(
  volume = musicVolume,
): Promise<{ ok: boolean; error?: string }> {
  musicVolume = Math.max(0, Math.min(1, volume));
  const audio = getOrCreateAudio();
  if (!audio) {
    return { ok: false, error: 'Browser audio playback is not available in this environment.' };
  }

  try {
    if (audio.paused) {
      audio.volume = 0.02;
      await audio.play();
    }
    musicPlaying = true;
    fadeVolumeTo(musicVolume * getMoodMultiplier(), 900);
    return { ok: true };
  } catch (err) {
    musicPlaying = false;
    const msg = err instanceof Error ? err.message : 'Audio playback was blocked or failed to load.';
    return { ok: false, error: msg };
  }
}

export function stopSoundtrack(): void {
  musicPlaying = false;
  const audio = audioEl;
  if (!audio) return;
  fadeVolumeTo(0, 400, () => {
    try {
      audio.pause();
    } catch {
      // Ignore pause errors
    }
  });
}

export function destroySoundtrack(): void {
  clearFadeTimer();
  musicPlaying = false;
  if (audioEl) {
    try {
      audioEl.pause();
      audioEl.src = '';
    } catch {
      // Ignore cleanup errors
    }
    audioEl = null;
  }
}

export function setSoundtrackVolume(volume: number): void {
  musicVolume = Math.max(0, Math.min(1, volume));
  if (audioEl && musicPlaying) {
    clearFadeTimer();
    audioEl.volume = Math.max(0, Math.min(1, musicVolume * getMoodMultiplier()));
  }
}

export function setSoundtrackMood(mood: SoundtrackMood): void {
  currentMood = mood;
  if (audioEl && musicPlaying) {
    fadeVolumeTo(musicVolume * getMoodMultiplier(), 450);
  }
}

export function isSoundtrackPlaying(): boolean {
  return musicPlaying;
}
