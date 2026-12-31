# System Audit Report — Uttoron 2027

**Audit Date:** 2026-12-31  
**Project:** Uttoron 2027 — Monthly Member Savings Ledger & Administration  
**Pre-Audit Backup:** `qa-evidence/backups/db-audit-backup-20261231-125033.json`  
**Final Verdict:** **BLOCKED — ADMINISTRATOR ACTION REQUIRED** *(Development codebase verified `PASS`; live VPS production deployment & `M029 -> M031` data reconciliation require administrator approval.)*

## 1. Modules Audited (8 Modules)
1. **Public Savings Directory (`src/pages/PublicHome.jsx`):** Header, branding, search, status filters (`All`/`Paid`/`Due`), collection overview, theme toggle, footer.
2. **Admin Authentication (`src/pages/AdminLogin.jsx`, `server/index.js`):** JWT login/logout, rate limiting, session persistence, protected routes.
3. **Admin Dashboard & Savings Ledger (`src/pages/AdminDashboard.jsx`):** Overview statistics, 12-month SVG collection chart, member directory, monthly payment recording.
4. **Database & Persistence (`server/index.js`, `server/data/db.json`):** Atomic writes, serialized locking, permanent ID counter, soft-archive deletion.
5. **API & Input Validation (`server/index.js`, `src/services/api.js`):** Public/private data separation, numeric/month/year validation, JSON 404 handling.
6. **Security & Dependencies:** `JWT_SECRET` guard, `bcryptjs`, `revokedTokens`, HTTP security headers, `npm audit`.
7. **Responsive UI/UX (`320px`–`1920px`):** Viewport layout, horizontal overflow, Bengali/English typography, dark/light themes.
8. **Build & Bundle Performance (`vite build`):** Production bundle sizes and asset structure.

## 2. Summary of Findings
- **Verified Bugs Fixed in Development:** 3 new issues (`BUG-A1` P1 calculation mismatch, `BUG-A2` P2 settings validation & locking, `BUG-A3` P2 admin accounts locking) plus 7 prior Phase 1/2 bugs and `/api/public` privacy enforcement.
- **Unresolved Production Blocker:** Live VPS (`https://uttoron.esystem.dev.cv/`) still requires owner-approved deployment of the updated build and reconciliation of duplicate `M029` (`রূপক ভাই` vs `মিজান ভাই`).
- **Untested Checks:** Mozilla Firefox Playwright, WebKit Playwright, and Lighthouse CLI (not installed in this environment).
