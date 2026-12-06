# SkinWise AI — Full Website Performance Audit Report

**Date:** 2026-12-06  
**Scope:** Audit only (no code, design, animation, database, or deployment changes made).

---

## 1. Measured Benchmarks (Evidence)

### A. HTTP & Network Latency
| Target URL | HTTP Status | TTFB | Total Time | Payload Size |
| --- | --- | --- | --- | --- |
| `http://127.0.0.1:8000/` (SPA `index.html`) | `200` | `5.89 ms` | `6.65 ms` | `1,600 B` |
| `http://127.0.0.1:8000/api/v1/health` | `200` | `4.02 ms` | `4.33 ms` | `90 B` |
| `http://127.0.0.1:8000/api/v1/ingredients` | `200` | `10.60 ms` | `10.86 ms` | `28,414 B` (uncompressed) |
| `http://127.0.0.1:8000/api/v1/products` | `200` | `10.34 ms` | `10.60 ms` | `42,054 B` (uncompressed) |
| `http://127.0.0.1:8000/api/v1/evidence` | `200` | `5.19 ms` | `5.40 ms` | `1,173 B` |
| `https://f80cda84d41096.app.lhr.life/` (SSH tunnel) | `502` | `837.22 ms` | `837.46 ms` | `9 B` (tunnel dropped/timed out) |

### B. Frontend Production Bundle (`frontend-web/dist/assets/`)
- **Entry & Shared Chunks:** `vendor-react` (`160 KB` raw / `53.58 KB` gzip), `index` (`81 KB` raw / `22.88 KB` gzip), `index.css` (`38 KB` raw / `7.69 KB` gzip), `vendor-icons` (`26 KB` raw / `5.22 KB` gzip).
- **Route Chunks (already code-split via `React.lazy`):** `ProductScannerHubPage` (`43 KB`), `IngredientIntelligenceHubPage` (`39 KB`), `SkinProfileHubPage` (`35 KB`), `SmartRecommendationsHubPage` (`21 KB`), `OverviewPage` (`18 KB`), `SkincareRoutineHubPage` (`18 KB`), `LumiAssistantHubPage` (`12 KB`), `SettingsPage` (`8.4 KB`).
- **Static Images:** Only `assets/sample_thumb.png` (`16 KB`); Lumi/ornaments are inline SVG.

---

## 2. Root Causes of Perceived Slowness (Prioritized)

### CRITICAL
1. **Uncompressed HTTP Responses (No `GZipMiddleware` in FastAPI) + Public Tunnel Instability**
   - **Evidence:** [`backend_api/app/main.py`](file:///Users/jhessen/AI/backend_api/app/main.py) has no `GZipMiddleware`. `/api/v1/products` sends `42,054 B` uncompressed, `/api/v1/ingredients` sends `28,414 B` uncompressed, and `vendor-react` (`160 KB`) + `index.js` (`81 KB`) + `index.css` (`38 KB`) are served raw (~3x larger than gzipped) when FastAPI serves `dist/`. Meanwhile, the temporary `localhost.run` tunnel returned `502` at `837 ms` after idle timeout.
   - **Impact:** Slow initial load and slow API fetches on mobile/public networks; `502` errors when tunnel drops.

2. **Three Stacked Starlette `BaseHTTPMiddleware` Wrappers + Missing Static Cache Headers**
   - **Evidence:** [`backend_api/app/main.py`](file:///Users/jhessen/AI/backend_api/app/main.py#L40-L42) stacks `SecurityHeadersMiddleware`, `RequestSizeLimitMiddleware`, and `RateLimiterMiddleware` (all `BaseHTTPMiddleware` subclasses in [`middleware/security.py`](file:///Users/jhessen/AI/backend_api/app/middleware/security.py)), wrapping every `/assets/*.js` and API request in `anyio` memory streams. Static hashed files in `/assets/` also lack long-lived `Cache-Control: public, max-age=31536000, immutable` headers.
   - **Impact:** Adds per-request overhead and forces browsers to re-validate static JS/CSS chunks on navigation/refresh.

### HIGH
3. **Render-Blocking Google Fonts & Artificial `1100ms` Opening Delay**
   - **Evidence:** [`frontend-web/index.html`](file:///Users/jhessen/AI/frontend-web/index.html#L18-L21) loads 3 Google Font families (`Inter`, `JetBrains Mono`, `Plus Jakarta Sans`) synchronously without `media="print" onload` or local fallback priority; [`BrandIntroSplash.tsx`](file:///Users/jhessen/AI/frontend-web/src/components/lumi/BrandIntroSplash.tsx#L30-L34) holds Stage 1 for `1100 ms` (`550 ms` returning) before showing Stage 2.
   - **Impact:** Delays First Contentful Paint on slow connections and makes the initial opening feel ~1.1s slower before interactive controls appear.

4. **Unmemoized Global React Context Values Causing Full-Tree Re-Renders**
   - **Evidence:** [`LumiGuideContext.tsx`](file:///Users/jhessen/AI/frontend-web/src/components/lumi/LumiGuideContext.tsx#L268-L302) and [`AppStateContext.tsx`](file:///Users/jhessen/AI/frontend-web/src/store/AppStateContext.tsx#L28-L143) pass inline object literals (`value={{ ... }}`) and non-memoized action callbacks on every render.
   - **Impact:** Any toast, route exploration mark, or theme/profile update re-renders every consumer across `Sidebar`, `Topbar`, `AppShell`, and active pages.

5. **GPU-Heavy `backdrop-blur` & `blur-2xl` Overlays + Multiple Continuous Animations**
   - **Evidence:** [`Topbar.tsx`](file:///Users/jhessen/AI/frontend-web/src/components/layout/Topbar.tsx#L60) (`sticky ... backdrop-blur-md`), [`BrandIntroSplash.tsx`](file:///Users/jhessen/AI/frontend-web/src/components/lumi/BrandIntroSplash.tsx#L79-L100) (`blur-2xl` + `backdrop-blur-sm`), `LumiWelcomeModal.tsx`, `LumiTourModal.tsx`, and 7 `@keyframes` in [`styles/index.css`](file:///Users/jhessen/AI/frontend-web/src/styles/index.css#L119-L185).
   - **Impact:** Causes scroll/paint jank on mobile GPUs and lower-end laptops.

### MEDIUM
6. **Backend Full-Table ORM Queries & Synchronous Blocking on OCR/AI**
   - **Evidence:** [`products.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/products.py#L70) (`get_catalog_facets`) runs `query.all()` loading full `Product` ORM rows just to extract distinct brands/categories; [`scans.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/scans.py) runs synchronous OpenCV/OCR when `?sync=true`; [`orchestrator.py`](file:///Users/jhessen/AI/backend_api/app/services/ai/orchestrator.py#L124) uses synchronous `httpx.Client` (`15s` timeout) inside FastAPI sync threadpool.
   - **Impact:** Higher memory usage and threadpool contention under concurrent users.

7. **Repeated Uncached API Fetches on Hub Mounts**
   - **Evidence:** [`OverviewPage.tsx`](file:///Users/jhessen/AI/frontend-web/src/features/overview/OverviewPage.tsx#L74-L90) re-fetches `/products?limit=3` (and authenticated profile/routines/progress) on every navigation back to `/overview` with no in-memory stale-while-revalidate cache.
   - **Impact:** Extra network round-trips when switching between hubs.

### LOW
8. **Tiny Micro-Chunks (`0.24 KB` – `2.05 KB`) in Vite Output**
   - **Evidence:** 9 tiny shared chunks in `dist/assets/` (`progress-service` `244 B`, `product-service` `477 B`, `Tabs` `815 B`, `DataTable` `944 B`) trigger extra HTTP requests on cold loads.

---

## 3. Recommended Optimizations & Estimated Impact (Awaiting Approval)

| Priority | Optimization | Est. Impact | Preserves UI/Features? |
| --- | --- | --- | --- |
| **Critical** | Add `GZipMiddleware(minimum_size=500)` + `Cache-Control: public, max-age=31536000, immutable` on `/assets/` in `main.py` | **~65–75% smaller network transfers** (~`280 KB` -> ~`85 KB` initial JS/CSS, `42 KB` -> `~8 KB` JSON) | Yes (100%) |
| **Critical** | Convert `SecurityHeadersMiddleware` / `RequestSizeLimitMiddleware` / `RateLimiterMiddleware` from `BaseHTTPMiddleware` to pure ASGI middleware | **~20–40% lower backend per-request overhead** | Yes (100%) |
| **High** | Memoize `AppStateContext` & `LumiGuideContext` values (`useMemo` + `useCallback`) | Eliminates cascading full-app re-renders on toasts/navigation | Yes (100%) |
| **High** | Make Google Fonts non-render-blocking (`preload` / async swap) & replace `backdrop-blur` on sticky `Topbar` only if approved, or use `will-change: transform` cleanly | Faster FCP & smoother mobile scrolling | Yes (keeps design/colors) |
| **Medium** | Use SQL column projection + `DISTINCT` in `products.py::get_catalog_facets`, and add short TTL client cache for `/products` & `/ingredients` | Reduces DB/ORM overhead & eliminates repeat navigation fetches | Yes (100%) |
| **Infrastructure** | Use Render Free + Supabase (instead of temporary `localhost.run` SSH tunnel) for public sharing | Eliminates `502` drops and `837ms` tunnel overhead | Yes (100%) |

**Audit complete. No files were modified. Waiting for your approval before implementing any optimizations.**
