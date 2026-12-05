# Frontend TypeScript & ESLint Repair Report

## 1. Daftar Error & Warning Awal
Sebelum perbaikan, hasil `npm run lint` dan `npx tsc --noEmit` di `frontend-web/` melaporkan:

### A. ESLint Warnings (2 warnings, 0 errors — gagal karena `--max-warnings 0`)
1. `src/features/routine-builder/RoutineBuilderPage.tsx:100:6`
   - `React Hook useEffect has a missing dependency: 'selectedRoutine'. Either include it or remove the dependency array` (`react-hooks/exhaustive-deps`)
2. `src/store/AppStateContext.tsx:148:17`
   - `Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components` (`react-refresh/only-export-components`)

### B. TypeScript Errors (3 errors)
1. `src/features/ingredients/IngredientIntelligencePage.tsx:15:15`
   - `TS2305: Module '"@/types"' has no exported member 'EvidenceLevel'.`
2. `src/features/ingredients/IngredientIntelligencePage.tsx:30:3`
   - `TS2322: Type 'string' is not assignable to type '"Humectant" | "Emollient" | "Occlusive" | "Active" | "Solvent" | "Surfactant" | "Preservative" | "Other"'.`
3. `src/services/api-client.ts:25:34`
   - `TS2339: Property 'env' does not exist on type 'ImportMeta'.`

---

## 2. Root Cause & Penjelasan Solusi

1. **Missing `ImportMeta.env` Vite Types (`src/services/api-client.ts`)**
   - *Root Cause*: `frontend-web/src/` belum memiliki file deklarasi `vite-env.d.ts` yang mereferensikan `vite/client`.
   - *Solusi*: Menambahkan `frontend-web/src/vite-env.d.ts` dengan `/// <reference types="vite/client" />` serta interface `ImportMetaEnv` untuk `VITE_API_BASE_URL?: string` tanpa hardcoding URL API.

2. **`EvidenceLevel` & `heoRole` Type Mismatch (`src/features/ingredients/IngredientIntelligencePage.tsx`)**
   - *Root Cause*: `src/types/index.ts` mengekspor `EvidenceClassification` (bukan `EvidenceLevel`), dan `IngredientMonograph.heoRole` bertipe union literal (`'Humectant' | 'Emollient' | 'Occlusive' | 'Active' | 'Solvent' | 'Surfactant' | 'Preservative' | 'Other'`), sedangkan backend mengembalikan string kategori plural (`Humectants`, `Antioxidants`, dll.). Selain itu `toMonograph` juga perlu melengkapi `regulatoryVsClinicalNote` dan `referenceIds`.
   - *Solusi*: Menggunakan `EvidenceClassification` dari `@/types`, memetakan `evidence_level` backend ke `EvidenceClassification`, dan menambahkan helper `mapCategoryToHeoRole(categories, primaryCategory)` yang memetakan kategori backend ke union `heoRole` dengan fallback `'Other'` hanya bila tidak cocok — tanpa `as any` atau type assertion, serta tetap mempertahankan `dto.categories` asli di modal detail.

3. **`useEffect` Missing Dependency (`src/features/routine-builder/RoutineBuilderPage.tsx`)**
   - *Root Cause*: `useEffect` di baris 95 membaca `selectedRoutine` (`setDraftSteps(selectedRoutine.steps); loadHistory(selectedRoutine.id);`) tetapi dependency array-nya hanya `[selectedRoutineId]`.
   - *Solusi*: Mengubah dependency array menjadi `[selectedRoutine]`. Karena `setDraftSteps` hanya memperbarui `draftSteps` dan `loadHistory` hanya memperbarui `historyLogs`, tidak ada infinite render loop maupun stale closure.

4. **React Fast Refresh Export Rule (`src/store/AppStateContext.tsx`)**
   - *Root Cause*: `AppStateContext.tsx` mengekspor komponen `AppStateProvider` sekaligus fungsi hook `useAppState`.
   - *Solusi*: Memisahkan `AppStateContext` + tipe ke `src/store/app-state-context.ts`, memindahkan `useAppState` ke `src/store/useAppState.ts`, menjaga `src/store/AppStateContext.tsx` hanya mengekspor komponen `AppStateProvider`, dan memperbarui seluruh 14 file pemanggil `useAppState` agar mengimpor dari `@/store/useAppState`.

---

## 3. Daftar File yang Diubah / Ditambahkan
- **Ditambahkan (3 file)**:
  - `frontend-web/src/vite-env.d.ts`
  - `frontend-web/src/store/app-state-context.ts`
  - `frontend-web/src/store/useAppState.ts`
- **Diubah (16 file)**:
  - `frontend-web/src/features/ingredients/IngredientIntelligencePage.tsx`
  - `frontend-web/src/features/routine-builder/RoutineBuilderPage.tsx`
  - `frontend-web/src/store/AppStateContext.tsx`
  - 13 file pemanggil `useAppState` lainnya (`FormulaAnalysisPage.tsx`, `AssistantPage.tsx`, `SettingsPage.tsx`, `CollectionPage.tsx`, `SkinProgressPage.tsx`, `SkinAssessmentPage.tsx`, `RecommendationsPage.tsx`, `BpomVerificationPage.tsx`, `ProductComparisonPage.tsx`, `OverviewPage.tsx`, `UniversalScannerPage.tsx`, `ToastContainer.tsx`, `Topbar.tsx`)

---

## 4. Hasil Verifikasi Aktual

| Pemeriksaan | Perintah | Hasil |
|---|---|---|
| **ESLint** | `npm run lint` (`eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0`) | **PASS** — `0` errors, `0` warnings (exit code `0`) |
| **TypeScript Check** | `npx tsc --noEmit` | **PASS** — `0` errors (exit code `0`) |
| **Vite Production Build** | `npm run build` (`tsc && vite build`) | **PASS** — `1661 modules transformed`, `✓ built in 1.62s` (`dist/assets/index-Csd8TADW.js` `354.10 kB`, `dist/assets/index-BnrVVhlb.css` `24.94 kB`) |
| **Frontend Vitest** | `npm test` (`vitest run`) | **NO TEST FILES** — `No test files found, exiting with code 1` |
| **Backend Regression (Phase 2–7)** | `/Users/jhessen/AI/backend_api/.venv/bin/python -m pytest -v` | **PASS** — `21 passed, 2 warnings in 21.59s` (exit code `0`) |

---

## 5. Masalah / Catatan yang Masih Tersisa
- Belum ada file unit/component test Vitest (`*.test.ts(x)` / `*.spec.ts(x)`) di `frontend-web/`, sehingga `npm test` keluar dengan status `No test files found`.
- Seluruh perbaikan dilakukan tanpa menonaktifkan aturan ESLint maupun menggunakan `@ts-ignore`, `@ts-nocheck`, atau `any`.
