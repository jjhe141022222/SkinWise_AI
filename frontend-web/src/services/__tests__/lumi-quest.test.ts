import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CompanionMascot } from '@/components/brand/CompanionMascot';
import {
  compareProductsGrounded,
  evaluateRoutineReadOnly,
  LUMO_MYTH_BUSTERS,
  LUMO_QUIZ_QUESTIONS,
} from '@/features/lumo-lab/lumoLabHelpers';
import { DEMO_PRODUCTS } from '@/mocks/products';
import { DEMO_ROUTINE_STEPS } from '@/mocks/routines';
import { LUMI_FEATURE_GUIDES, getFeatureGuideByRoute } from '@/data/lumiFeatureGuides';
import { LUMI_INTRO_SCENES } from '@/data/lumiIntroScenes';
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

  it('keeps sidebar navigation consolidated with Lumo Lab included', () => {
    expect(NAV_ITEMS).toHaveLength(9);
    expect(NAV_ITEMS.some((item) => item.path === '/lumo-lab')).toBe(true);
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

  it('defines all 9 interactive game-style Lumi intro scenes with 6 highlighted features', () => {
    expect(LUMI_INTRO_SCENES).toHaveLength(9);
    expect(LUMI_INTRO_SCENES[0].dialogue).toContain('Hiii! Welcome to SkinWise AI!');
    expect(LUMI_INTRO_SCENES[8].isFinal).toBe(true);
    expect(LUMI_INTRO_SCENES[8].dialogue).toContain("Let's discover your skin's story together!");

    const highlighted = LUMI_INTRO_SCENES.filter((s) => Boolean(s.highlightPath)).map(
      (s) => s.highlightPath,
    );
    expect(highlighted).toEqual([
      '/skin-profile',
      '/product-scanner',
      '/ingredient-intelligence',
      '/smart-recommendations',
      '/skincare-routine',
      '/lumi-assistant',
    ]);
  });

  it('renders both Lumi and Lumo mascots with distinct identities via CompanionMascot', () => {
    const lumiHtml = renderToStaticMarkup(
      React.createElement(CompanionMascot, { companion: 'lumi', mood: 'welcome' }),
    );
    const lumoHtml = renderToStaticMarkup(
      React.createElement(CompanionMascot, { companion: 'lumo', mood: 'thinking' }),
    );
    expect(lumiHtml).toContain('aria-label="Lumi skincare mascot (welcome)"');
    expect(lumoHtml).toContain('aria-label="Lumo skincare companion (thinking)"');
    expect(lumoHtml).not.toContain('FFB6E1');
  });

  it("supports Lumo's Lab grounded product comparison, routine evaluation, quiz, and myth buster", () => {
    const comp = compareProductsGrounded(DEMO_PRODUCTS[0], DEMO_PRODUCTS[1]);
    expect(comp.notes.length).toBeGreaterThan(0);
    expect(comp.sharedIngredients.length + comp.onlyInA.length).toBe(
      new Set(DEMO_PRODUCTS[0].inciList.map((i) => i.trim().toLowerCase()).filter(Boolean)).size,
    );

    const evalFindings = evaluateRoutineReadOnly(DEMO_ROUTINE_STEPS);
    expect(evalFindings.some((f) => f.period === 'AM')).toBe(true);
    expect(evalFindings.some((f) => f.period === 'PM')).toBe(true);

    expect(LUMO_QUIZ_QUESTIONS).toHaveLength(5);
    expect(LUMO_MYTH_BUSTERS.length).toBeGreaterThanOrEqual(5);
  });
});
