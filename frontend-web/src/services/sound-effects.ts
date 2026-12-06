// Centralized Web Audio API sound effects controller for Ocean Jelly experience.
// Never autoplays before user interaction, prevents overlapping bursts, and respects mute state.

let sharedAudioCtx: AudioContext | null = null;
let soundEnabledFlag = false;
let sfxVolumeScale = 0.75;
let lastPlayedAt = 0;

const MIN_SOUND_GAP_MS = 75;

export function setSoundControllerEnabled(enabled: boolean): void {
  soundEnabledFlag = enabled;
}

export function isSoundControllerEnabled(): boolean {
  return soundEnabledFlag;
}

export function setSfxVolume(volume: number): void {
  sfxVolumeScale = Math.max(0, Math.min(1, volume));
}

export function getSfxVolume(): number {
  return sfxVolumeScale;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function canPlay(force = false): boolean {
  if (!force && !soundEnabledFlag) return false;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - lastPlayedAt < MIN_SOUND_GAP_MS) return false;
  lastPlayedAt = now;
  return true;
}

function playTone(
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  gainPeak = 0.035,
  type: OscillatorType = 'sine',
  delaySec = 0,
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + durationSec);
    }
    const scaledPeak = Math.max(0.0001, gainPeak * Math.max(0.05, sfxVolumeScale));
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(scaledPeak, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + durationSec + 0.02);
  } catch {
    // Graceful fallback when browser audio is blocked or unavailable
  }
}

export function playWelcomeChime(force = false): void {
  if (!canPlay(force)) return;
  // Magical Fmaj9 harp & celesta opening sparkle
  playTone(698.46, 698.46, 0.24, 0.13, 'sine', 0);      // F5
  playTone(880.0, 880.0, 0.24, 0.12, 'sine', 0.065);    // A5
  playTone(1046.5, 1046.5, 0.26, 0.12, 'triangle', 0.13); // C6
  playTone(1318.51, 1318.51, 0.30, 0.11, 'sine', 0.195); // E6
  playTone(1567.98, 1567.98, 0.38, 0.10, 'sine', 0.26);  // G6
}

export function playBubblePop(): void {
  if (!canPlay()) return;
  // Cute water-jelly bubble pop
  playTone(340, 780, 0.085, 0.13, 'sine', 0);
  playTone(680, 1180, 0.06, 0.05, 'sine', 0.02);
}

export function playSoftClick(): void {
  if (!canPlay()) return;
  // Cheerful crystal tap
  playTone(660, 520, 0.055, 0.085, 'triangle', 0);
  playTone(1320, 1040, 0.04, 0.035, 'sine', 0);
}

export function playSparkleChime(): void {
  if (!canPlay()) return;
  // Bright magical crystal sparkles
  playTone(1046.5, 1046.5, 0.16, 0.10, 'sine', 0);       // C6
  playTone(1318.51, 1318.51, 0.18, 0.095, 'sine', 0.055); // E6
  playTone(1567.98, 1567.98, 0.22, 0.09, 'sine', 0.11);  // G6
  playTone(2093.0, 2093.0, 0.26, 0.075, 'sine', 0.165);  // C7
}

export function playSuccessChime(): void {
  if (!canPlay()) return;
  // Sweet uplifting F major resolution
  playTone(698.46, 698.46, 0.16, 0.12, 'sine', 0);       // F5
  playTone(880.0, 880.0, 0.18, 0.12, 'sine', 0.07);      // A5
  playTone(1046.5, 1046.5, 0.22, 0.12, 'sine', 0.14);    // C6
  playTone(1396.91, 1396.91, 0.30, 0.13, 'triangle', 0.21); // F6
}

export function playNavWhoosh(): void {
  if (!canPlay()) return;
  // Delicate feature-transition crystal accent
  playTone(523.25, 659.25, 0.12, 0.065, 'sine', 0);
  playTone(1046.5, 1318.51, 0.14, 0.045, 'sine', 0.04);
}

export function playLumiCheer(): void {
  if (!canPlay()) return;
  // Playful Lumi companion reaction
  playTone(783.99, 880.0, 0.11, 0.11, 'sine', 0);
  playTone(1046.5, 1174.66, 0.14, 0.10, 'sine', 0.075);
  playTone(1396.91, 1567.98, 0.20, 0.095, 'triangle', 0.15);
}

export function playLiquidDrop(): void {
  if (!canPlay()) return;
  playTone(440, 920, 0.075, 0.09, 'sine', 0);
}
