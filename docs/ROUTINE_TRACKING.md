# Routine Daily Tracking & Consistency Architecture

## 1. Data Model
- `routine_daily_logs`: Tracks per-user, per-routine, per-date (`scheduled_date`) completion summary and timezone context (`timezone_name`, UTC timestamps).
- `routine_step_logs`: Tracks individual `RoutineItem` step status (`pending`, `completed`, `skipped`), server-side UTC `completed_at`, and optional `user_notes`.

## 2. Guarantees
- Historical logs are preserved when routines are edited, deactivated, or updated (`routine_version` increments without rewriting past `routine_step_logs`).
- Completion history is strictly derived from persisted `routine_step_logs` — never fabricated.
- Today's checklist (`/api/v1/routines/today`) resolves active AM/PM routines for the user's requested date (defaulting to UTC date or user-configured timezone date) and returns per-step completion states, daily completion percentage, and weekly consistency summary.
