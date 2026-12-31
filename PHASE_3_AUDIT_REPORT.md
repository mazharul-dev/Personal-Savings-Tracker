# Phase 3 Audit Report — Uttoron 2027

**Audit Date:** 2026-12-30  
**Public Website:** https://uttoron.esystem.dev.cv/  
**Admin Panel:** https://uttoron.esystem.dev.cv/admin/login  

## Summary of Findings & Actions
1. **Production Data Reconciliation (P0 — Confirmed on Live VPS):**
   - Read-only inspection of `https://uttoron.esystem.dev.cv/api/public` confirmed two active members share `id: "M029"` (`রূপক ভাই` and `মিজান ভাই`), totaling 29 public entries.
   - Dry-run reconciliation plan and migration script prepared in `DATA_RECONCILIATION_REPORT.md` and `DATABASE_MIGRATION_PLAN.md`. **Production DB was not modified** pending explicit owner approval.
2. **Responsive Overflow Bug Found & Fixed via Playwright (P2):**
   - Playwright E2E testing caught horizontal overflow on `Admin@320px` (`<main>` missing `min-w-0` and header padding/labels too wide at `320px`).
   - Fixed in `src/pages/AdminDashboard.jsx`, rebuilt (`npm run build`), and re-verified across all 9 viewports (`320px`–`1920px`) with 18 screenshots saved in `qa-evidence/screenshots/`.
3. **Production Security & Sync Hardening:**
   - Added startup guard in `server/index.js` refusing `NODE_ENV=production` with the insecure default `JWT_SECRET`.
   - Added `BroadcastChannel('uttoron_public_sync')` + `visibilitychange` (>60s) lightweight public data synchronization without 10s background polling.
4. **Automated Verification:**
   - API integration & concurrency suite (`tests/api.test.mjs`): **10/10 PASS**.
   - Playwright browser E2E suite (`tests/e2e.mjs` via headless Microsoft Edge): **9/9 PASS**.
