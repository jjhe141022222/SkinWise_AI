# SkinWise AI — Performance Optimization Report (Phase E)

**Date:** 2026-12-05

---

## 1. Optimizations Implemented

1. **Route-Level Code Splitting ([`App.tsx`](file:///Users/jhessen/AI/frontend-web/src/App.tsx)):**
   - Converted all 8 hub/page imports (`OverviewPage`, `SettingsPage`, `SkinProfileHubPage`, `ProductScannerHubPage`, `IngredientIntelligenceHubPage`, `SmartRecommendationsHubPage`, `SkincareRoutineHubPage`, `LumiAssistantHubPage`) to `React.lazy(...)` wrapped in `<Suspense fallback={<LoadingState label="Memuat halaman SkinWise AI..." />}>`.
2. **Vendor Chunk Splitting ([`vite.config.ts`](file:///Users/jhessen/AI/frontend-web/vite.config.ts)):**
   - Configured `build.rollupOptions.output.manualChunks` with `vendor-react` (`react`, `react-dom`, `react-router-dom`) and `vendor-icons` (`lucide-react`).
3. **Database Column Projection ([`assistant.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/assistant.py#L55-L64)):**
   - Replaced `db.query(Ingredient).all()` full ORM hydration with a 4-column tuple projection (`inci_name`, `common_name`, `ingredient_category`, `benefits`).
4. **SQLite WAL Concurrency ([`session.py`](file:///Users/jhessen/AI/backend_api/app/db/session.py#L19-L28)):**
   - Enabled `PRAGMA journal_mode=WAL` and `PRAGMA synchronous=NORMAL` for file-backed SQLite connections.
5. **OCR Secondary Fallback Promotion ([`ocr_orchestrator.py`](file:///Users/jhessen/AI/backend_api/app/services/ocr/ocr_orchestrator.py#L54-L60)):**
   - Fixed fallback handling so when primary OCR returns 0 lines and `EasyOcrProvider` succeeds, `p_res` is promoted to `e_res` instead of discarding extracted text.

---

## 2. Measured Before / After Results (Verified)

| Metric | Before | After |
| --- | --- | --- |
| App Entry JS Bundle | `474.85 kB` (`127.37 kB` gzip) monolithic | `82.83 kB` (`22.83 kB` gzip) app shell |
| Vendor Chunks (Cacheable) | Bundled into single `474.85 kB` file | `vendor-react` `164.20 kB` (`53.58 kB` gzip), `vendor-icons` `26.80 kB` (`5.22 kB` gzip) |
| Lazy Route Chunks | None (all eager) | `OverviewPage` `18.57 kB`, `SkinProfileHubPage` `35.98 kB`, `ProductScannerHubPage` `44.32 kB`, `IngredientIntelligenceHubPage` `40.06 kB`, `SmartRecommendationsHubPage` `21.24 kB`, `SkincareRoutineHubPage` `18.39 kB`, `LumiAssistantHubPage` `12.23 kB`, `SettingsPage` `8.60 kB` |
| CSS Bundle | `39.23 kB` (`7.69 kB` gzip) | `39.23 kB` (`7.69 kB` gzip) |
| Vite Production Build Time | `1.75s` | `1.76s` |
