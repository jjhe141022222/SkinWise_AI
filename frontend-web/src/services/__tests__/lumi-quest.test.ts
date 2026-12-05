import { describe, expect, it } from 'vitest';
import { LUMI_FEATURE_GUIDES, getFeatureGuideByRoute } from '@/data/lumiFeatureGuides';
import { NAV_ITEMS } from '@/components/layout/navigation';
import {
  computeLumiAchievements,
  getDailyBeautyInspiration,
  getTimeAwareGreeting,
} from '@/components/lumi/lumiDelight';
import { getSkinProfileLumiGuidance } from '@/features/hubs/skinProfileGuidance';

describe("Lumi's Beauty Quest consolidated 6-feature guides", () => {
  it('covers all 6 core feature hubs with unique mission numbers 1..6', () => {
    expect(LUMI_FEATURE_GUIDES).toHaveLength(6);
    expect(LUMI_FEATURE_GUIDES.map((g) => g.missionNumber)).toEqual([1, 2, 3, 4, 5, 6]);

    const navPaths = new Set(NAV_ITEMS.map((item) => item.path));
    for (const guide of LUMI_FEATURE_GUIDES) {
      expect(navPaths.has(guide.route)).toBe(true);
      expect(guide.subfeatures.length).toBeGreaterThan(0);
      expect(guide.contextualGreeting.trim().length).toBeGreaterThan(20);
      expect(guide.whatItDoes.trim().length).toBeGreaterThan(10);
      expect(guide.whyNeeded.trim().length).toBeGreaterThan(10);
      expect(guide.howToUse.length).toBeGreaterThan(0);
      expect(guide.workflowExample.trim().length).toBeGreaterThan(10);
      expect(guide.honestNote.trim().length).toBeGreaterThan(10);
    }
  });

  it('resolves both consolidated hub routes and legacy routes', () => {
    expect(getFeatureGuideByRoute('/skin-profile')?.title).toBe('Skin Profile');
    expect(getFeatureGuideByRoute('/skin-assessment')?.title).toBe('Skin Profile');
    expect(getFeatureGuideByRoute('/bpom')?.title).toBe('Product Scanner');
    expect(getFeatureGuideByRoute('/formula-analysis')?.title).toBe('Ingredient Intelligence');
    expect(getFeatureGuideByRoute('/catalog')?.title).toBe('Smart Recommendations');
    expect(getFeatureGuideByRoute('/routine-builder')?.title).toBe('Skincare Routine');
    expect(getFeatureGuideByRoute('/assistant')?.title).toBe('Lumi AI Assistant');
    expect(getFeatureGuideByRoute('/overview')).toBeUndefined();
  });

  it('keeps sidebar navigation consolidated to 8 items', () => {
    expect(NAV_ITEMS).toHaveLength(8);
  });

  it('derives time-aware greetings, inspiration, and real-activity achievements', () => {
    expect(getTimeAwareGreeting(8).headline).toContain('Pagi');
    expect(getTimeAwareGreeting(21).headline).toContain('Malam');
    expect(getDailyBeautyInspiration(3).length).toBeGreaterThan(10);

    const none = computeLumiAchievements([]);
    expect(none.every((a) => !a.unlocked)).toBe(true);

    const partial = computeLumiAchievements(['/product-scanner']);
    expect(partial.find((a) => a.id === 'label-detective')?.unlocked).toBe(true);
    expect(partial.find((a) => a.id === 'quest-master')?.unlocked).toBe(false);
  });

  it('provides contextual Lumi guidance for all Skin Profile sections', () => {
    const a = getSkinProfileLumiGuidance('assessment');
    const b = getSkinProfileLumiGuidance('analysis');
    const c = getSkinProfileLumiGuidance('progress');
    expect(a.pose).toBe('explaining');
    expect(b.pose).toBe('thinking');
    expect(c.pose).toBe('encouraging');
    expect(a.nextTab).toBe('analysis');
    expect(b.nextTab).toBe('progress');
    expect(c.nextTab).toBe('assessment');
  });
});
