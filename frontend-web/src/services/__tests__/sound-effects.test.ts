import { describe, expect, it } from 'vitest';
import {
  isSoundControllerEnabled,
  playBubblePop,
  playLiquidDrop,
  playLumiCheer,
  playNavWhoosh,
  playSoftClick,
  playSparkleChime,
  playSuccessChime,
  playWelcomeChime,
  setSfxVolume,
  setSoundControllerEnabled,
} from '@/services/sound-effects';
import {
  isSoundtrackPlaying,
  setSoundtrackMood,
  setSoundtrackVolume,
  startSoundtrack,
  stopSoundtrack,
} from '@/services/soundtrack';

describe('Ocean Jelly SoundController & Fantasy Soundtrack', () => {
  it('defaults to muted and safely toggles SFX and Soundtrack without throwing in headless environments', () => {
    expect(isSoundControllerEnabled()).toBe(false);
    expect(isSoundtrackPlaying()).toBe(false);

    setSoundControllerEnabled(true);
    setSfxVolume(0.5);
    expect(isSoundControllerEnabled()).toBe(true);

    expect(() => {
      playWelcomeChime();
      playBubblePop();
      playSoftClick();
      playSparkleChime();
      playSuccessChime();
      playNavWhoosh();
      playLumiCheer();
      playLiquidDrop();
      startSoundtrack(0.35);
      setSoundtrackMood('welcome');
      setSoundtrackVolume(0.4);
      stopSoundtrack();
    }).not.toThrow();

    setSoundControllerEnabled(false);
    expect(isSoundControllerEnabled()).toBe(false);
    expect(isSoundtrackPlaying()).toBe(false);
  });
});
