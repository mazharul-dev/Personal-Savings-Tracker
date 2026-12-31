# Final Changelog — Uttoron 2027 (Phase 3)

## [3.0.0 — Phase 3 QA & Hardening] — 2026-12-30
### Fixed
- Fixed `Admin@320px` horizontal overflow in `src/pages/AdminDashboard.jsx` (`min-w-0` on `<main>`, compact mobile header).
- Added production `JWT_SECRET` startup guard in `server/index.js`.
- Persisted `counters.nextMemberNumber` and `revokedTokens` in `db.json` with atomic temp-file writes and `withDbLock`.
- Converted member deletion to soft-archive (`Status: 'Archived'`) to preserve historical payment records.
- Added `allowDuplicate` flag and whitespace normalization for legitimate identical member names.

### Added
- `BroadcastChannel('uttoron_public_sync')` + `visibilitychange` (>60s) lightweight public data synchronization.
- Playwright browser E2E and 9-viewport responsive test suite (`tests/e2e.mjs`, `9/9 PASS`).
- 18 responsive screenshots in `qa-evidence/screenshots/` and 12 Phase 3 QA/deployment reports.
