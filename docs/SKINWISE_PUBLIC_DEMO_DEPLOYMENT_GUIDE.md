# SkinWise AI — Public Exhibition Demo Deployment Guide

**Date:** 2026-12-05  
**Target Stack:** Vercel Hobby (`$0`) + Render Free Web Service (`$0`, [`render.demo.yaml`](file:///Users/jhessen/AI/render.demo.yaml)) + Supabase Free PostgreSQL (`$0`)

---

## Step 1: Create Supabase Free PostgreSQL Project
1. Create a free Supabase project and copy the **Session Pooler** (port `5432`) or **Direct** PostgreSQL connection string (`postgresql://postgres:...@...:5432/postgres`).
2. Keep `AUTH_PROVIDER=local` on the backend (no Supabase Auth JWT secret required unless you intentionally switch to Supabase Auth).

## Step 2: Deploy Backend to Render Free Web Service
1. Create a Render Web Service pointing to `backend_api/` using [`render.demo.yaml`](file:///Users/jhessen/AI/render.demo.yaml) and [`backend_api/Dockerfile`](file:///Users/jhessen/AI/backend_api/Dockerfile).
2. Set `DATABASE_URL` to your Supabase connection string, `APP_ENV=production`, `PRIVATE_STORAGE_DIR=/tmp/skinwise_demo_storage`, and auto-generate `SECRET_KEY` (32+ chars).
3. Leave `FRONTEND_ORIGIN` ready to update with your Vercel URL once Step 3 completes, then verify `GET https://<render-url>/api/v1/health` returns `{"status": "ok", "database": "connected"}`.

## Step 3: Deploy Frontend to Vercel Hobby
1. Import `frontend-web/` in Vercel (`npm run build`, output `dist`, [`frontend-web/vercel.json`](file:///Users/jhessen/AI/frontend-web/vercel.json) handles SPA rewrites).
2. Set `VITE_API_BASE_URL=https://<render-url>/api/v1`.
3. Copy the assigned `https://<vercel-url>` back into Render's `FRONTEND_ORIGIN` and redeploy Render.

## Step 4: Pre-Exhibition Smoke Test
1. Open `https://<vercel-url>/` in a fresh incognito window -> verify full-screen `BrandIntroSplash` -> `Lumi` welcome -> `/overview`.
2. Register a dedicated test account, test all 6 core features, Dark/Light/System theme toggle, mobile layout, and `DELETE /api/v1/users/me` cleanup.
3. Wake the Render Free service 5 minutes before live exhibition demos so visitors do not hit a 30–60s cold start.
