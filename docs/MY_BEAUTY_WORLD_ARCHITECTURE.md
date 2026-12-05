# SkinWise AI — My Beauty World: Architecture Audit & Implementation Plan

**Tagline:** *"Create your look. Build your world. Enjoy your journey."*  
**Constraint:** Extension of the existing 6 core features (`Skin Profile`, `Product Scanner`, `Ingredient Intelligence`, `Smart Recommendations`, `Skincare Routine`, `Lumi AI Assistant`) — no 7th primary sidebar navigation item.

---

## 1. Read-Only Repository Audit Findings

### 1.1 Existing User Profile, Auth & Database Schema (`backend_api/`)
- **Authentication & Ownership:** [`app/core/dependencies.py`](file:///Users/jhessen/AI/backend_api/app/core/dependencies.py) provides `get_current_user` (Bearer JWT + `User.is_active` check). All user-owned tables scope by `user_id == current_user.id`.
- **Existing Tables ([`app/models/tables.py`](file:///Users/jhessen/AI/backend_api/app/models/tables.py)):**
  - `User`, `UserProfile`, `SkinAssessment`, `SkinProfile`, `SkinProgressRecord`, `SkinAnalysis`, `SkinAnalysisFinding`
  - `Product`, `ProductIngredient`, `Ingredient`, `UserCollection` (owned products), `SkincareRoutine`, `RoutineDailyLog`, `RoutineStepLog`
  - **Existing XP / Avatar / Room Tables:** None in database. (Frontend currently has lightweight UI-only `lumiDelight.ts` stickers in `localStorage`.)
- **Alembic:** `backend_api/alembic/versions/` currently contains no migration scripts; local/test DBs initialize via `Base.metadata.create_all`.

### 1.2 Available 3D Assets & Frontend Dependencies (`frontend-web/`)
- **Installed Packages ([`frontend-web/package.json`](file:///Users/jhessen/AI/frontend-web/package.json)):** `react` (`18.3.1`), `react-dom`, `react-router-dom`, `lucide-react`.
- **3D Libraries:** None installed (`three`, `@react-three/fiber`, `@react-three/drei` are absent).
- **3D Model Assets (`.glb` / `.gltf` / `.fbx` / `.obj`):** **0 files found** in the repository.
- **Missing Asset Assessment:** Because no external rigged `.glb`/`.gltf` character or furniture models exist in the repository, a production-safe MVP should:
  1. Use either a lazy-loaded procedural Three.js / React Three Fiber 3D stage (if installed) **with a crisp SVG/CSS layered fallback**, OR a modular layered interactive Avatar & Beauty Room MVP, while **honestly documenting** that custom rigged `.glb`/`.gltf` character & furniture assets need to be imported for full mesh-level 3D fashion/hair swaps.

### 1.3 Reusable UI Components
- `PageHeader`, `Tabs`, `Modal`, `Buttons` (`PrimaryButton`, `SecondaryButton`, `StatusBadge`), `LumiMascot`, `LumiSpeechBubble`, `CuteOrnaments`, `SkinProfileHubPage`, `OverviewPage`, `SettingsPage`.
- `SkinWiseLogo` remains separate from both `LumiMascot` and the user's personal avatar.

---

## 2. Incremental Implementation Plan

### Stage 1 — Database & Backend Reward / Avatar / Room Engine (`backend_api/`)
- **New SQLAlchemy Models (`app/models/tables.py` + Alembic migration):**
  - `UserAvatar` (`user_id` unique FK, `appearance_json`, `fashion_json`, `expression`, `pose`)
  - `BeautyRoom` (`user_id` unique FK, `theme_id`, `color_variant`, `layout_json`)
  - `UserExperience` (`user_id` unique FK, `total_xp`, `level`, `title`)
  - `RewardTransaction` (`user_id` FK, `action_type`, `idempotency_key` unique per user, `xp_awarded`, `metadata_json`, `created_at`)
  - `UserAchievement` (`user_id` FK, `achievement_key`, unique `(user_id, achievement_key)`, `unlocked_at`)
  - `UserCollectionItem` (`user_id` FK, `item_key`, `category`, `equipped`, unique `(user_id, item_key)`)
- **APIs (`/api/v1/beauty-world/...`, all authenticated + strict `user_id` ownership):**
  - `GET /avatar`, `PUT /avatar`, `GET /avatar/options`
  - `GET /room`, `PUT /room`, `POST /room/reset`
  - `GET /experience`, `GET /rewards/history`, `POST /rewards/claim` (backend-validated XP rules, daily caps, idempotency; **zero XP** for purchases, excessive usage, or photo uploads)
  - `GET /achievements`, `GET /collection`, `POST /collection/equip`

### Stage 2 — Phase A & B Frontend: Avatar Creator & My Beauty Room (`frontend-web/`)
- Access via **User Profile / Overview Card / Skin Profile** (`/beauty-world` route, no 7th primary sidebar item).
- Modular `AvatarRenderer` (lazy-loaded 3D/2.5D interactive preview + static SVG fallback + `prefers-reduced-motion` support + randomize/save/reset).
- `BeautyRoomView` (Vanity Corner, Skincare Shelf bound to real `UserCollection` records, Wardrobe, Achievement Wall, Decoration Zone with theme/layout preview & save).
- Dark Mode, Light Mode, and System Default theme tokens in `index.css`.

### Stage 3 — Phase D, E & F: Achievements, 6-Feature Integration & First-Login Flow
- Connect `Skin Profile`, `Product Scanner`, `Ingredient Intelligence`, `Smart Recommendations`, `Skincare Routine`, and `Lumi AI Assistant` to backend XP/achievement claims and avatar reactions.
- Optional first-login My Beauty World onboarding (skippable & replayable from Settings).

### Stage 4 — Testing & Documentation
- Backend unit + IDOR + duplicate-reward prevention tests (`pytest`).
- Frontend unit tests (`vitest`), `npm run lint`, `npx tsc --noEmit`, `npm run build`.
- Deliver `AVATAR_CREATOR_REPORT.md`, `BEAUTY_ROOM_REPORT.md`, `REWARD_ENGINE_REPORT.md`, `SIX_FEATURE_INTEGRATION_REPORT.md`, and `MY_BEAUTY_WORLD_TEST_REPORT.md`.
