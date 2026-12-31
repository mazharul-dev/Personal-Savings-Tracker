# Changelog — Uttoron 2027

## [4.1.0 — Full System Audit & Ledger Fixes] — 2026-12-31
### Fixed
- **BUG-A1:** Unified Dashboard `totalCollected` calculation in `src/pages/AdminDashboard.jsx` with backend `monthlyTotals` so all `Paid` records in `adminData.payments` remain consistent with the 12-month chart.
- **BUG-A2:** Added server-side validation for `defaultUnitPrice` (`0..10,000,000`) and `activeMonth` (`1..12`) and wrapped `POST /api/admin/settings` in `withDbLock`.
- **BUG-A3:** Wrapped `POST /api/admin/accounts` in `withDbLock` to prevent concurrent write races.

### Verified
- `npm run build` (`15.40s`, exit code `0`).
- `node --test tests/api.test.mjs` (`13/13 PASS`).
- `node tests/e2e.mjs` (`10/10 PASS`, `320px`–`1920px` zero horizontal overflow).
- `npm audit` (`0` vulnerabilities).
