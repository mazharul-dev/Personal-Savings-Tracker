# Final Release Notes — Uttoron 2027 (v4.0.0)

- **Cross-Device Sync:** Added `online` network-reconnect and `visibilitychange` (>30s) sync alongside `BroadcastChannel` without background polling.
- **Database & Auth Hardening:** Atomic `writeDb`, serialized `withDbLock`, persistent `counters.nextMemberNumber`, persistent `revokedTokens`, and production `JWT_SECRET` startup guard.
- **UI/UX:** Logo-synced 5-color palette, Bengali numerals (`০–৯`), responsive `320px`–`1920px` layouts with `0` horizontal overflow, custom delete confirmation modal, and dynamic 12-month admin infographic.
- **Handover Package:** Clean source-code archive `uttoron-2027-handover.zip`
  - **Version:** `v4.0.0`
  - **Created:** `2026-12-30 18:33:48 +06:00`
  - **File Size:** `247,679` bytes (`64` entries; excludes `.env`, `node_modules/`, `dist/`, `server/data/`, `qa-evidence/`, `.git/`)
  - **SHA-256:** `8624F8C901B7041EB7BEC3AB7BCFD79BBC1A8466A0ACA3C32BE7BE11D1F124FA`
  - **Includes:** `/api/public` privacy enforcement (`server/index.js`, `src/pages/PublicHome.jsx`), `11/11` API/privacy/restore tests (`tests/api.test.mjs`), `9/9` E2E tests (`tests/e2e.mjs`), and all updated handover documentation.
