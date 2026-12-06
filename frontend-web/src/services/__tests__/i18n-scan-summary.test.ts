import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NAV_LABELS, readStoredLanguage, UI_COPY } from '@/i18n/translations';
import { buildFriendlyScanSummary } from '@/features/scanner/scanSummaryHelpers';
import { ScanResultSummary } from '@/features/scanner/ScanResultSummary';
import { DEMO_PRODUCTS } from '@/mocks/products';
import { DEMO_SKIN_PROFILE } from '@/mocks/skinProfile';
import { DEMO_ROUTINE_STEPS } from '@/mocks/routines';
import type { ProductRecord } from '@/types';

describe('Language Switcher & Friendly Scan Results', () => {
  it('defaults to Bahasa Indonesia and translates navigation labels cleanly', () => {
    expect(readStoredLanguage()).toBe('id');
    expect(NAV_LABELS.id['product-scanner']).toBe('Pemindai Produk');
    expect(NAV_LABELS.en['product-scanner']).toBe('Product Scanner');
    expect(UI_COPY.id.simpleView).toBe('Tampilan Sederhana');
    expect(UI_COPY.en.simpleView).toBe('Simple View');
  });

  it('returns insufficient info verdict when product has no ingredients', () => {
    const emptyProd: ProductRecord = {
      ...DEMO_PRODUCTS[0],
      inciList: [],
    };
    const resId = buildFriendlyScanSummary(emptyProd, DEMO_SKIN_PROFILE, DEMO_ROUTINE_STEPS, 'id');
    const resEn = buildFriendlyScanSummary(emptyProd, DEMO_SKIN_PROFILE, DEMO_ROUTINE_STEPS, 'en');
    expect(resId.verdict).toBe('insufficient');
    expect(resEn.verdict).toBe('insufficient');
  });

  it('renders ScanResultSummary in both Bahasa Indonesia and English while preserving INCI names', () => {
    const prod = DEMO_PRODUCTS[0];
    const htmlId = renderToStaticMarkup(
      React.createElement(ScanResultSummary, {
        product: prod,
        profile: DEMO_SKIN_PROFILE,
        routines: DEMO_ROUTINE_STEPS,
        language: 'id',
      }),
    );
    const htmlEn = renderToStaticMarkup(
      React.createElement(ScanResultSummary, {
        product: prod,
        profile: DEMO_SKIN_PROFILE,
        routines: DEMO_ROUTINE_STEPS,
        language: 'en',
      }),
    );

    expect(htmlId).toContain('Kesimpulan Cepat');
    expect(htmlId).toContain('Tampilan Sederhana');
    expect(htmlId).toContain('Ringkasan Produk');
    expect(htmlId).toContain('Kualitas Hasil Scan');
    expect(htmlId).toContain('tidak menyatakan suatu produk pasti aman atau berbahaya');
    expect(htmlEn).toContain('Quick Verdict');
    expect(htmlEn).toContain('Simple View');
    expect(htmlEn).toContain('Product Summary');
    expect(htmlEn).toContain('Scan Quality');
    expect(htmlEn).toContain('does not judge a product as strictly safe or unsafe');

    // Original INCI names must be preserved in both languages
    if (prod.inciList.length > 0) {
      expect(htmlId).toContain(prod.inciList[0]);
      expect(htmlEn).toContain(prod.inciList[0]);
    }
  });
});
