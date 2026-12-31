# Bug Tracker — Uttoron 2027

| Bug ID | Module | Severity | Summary | Status |
| :--- | :--- | :--- | :--- | :--- |
| **BUG-A1** | `src/pages/AdminDashboard.jsx` (Overview) | **P1 — High** | Dashboard `totalCollected` only summed `Active` members while backend `monthlyTotals` summed all `Paid` records (causing chart vs. KPI mismatch if a paid member was deactivated/archived). | **FIXED & VERIFIED** |
| **BUG-A2** | `server/index.js` (`POST /api/admin/settings`) | **P2 — Medium** | `defaultUnitPrice` and `activeMonth` lacked numeric/range validation and `withDbLock` protection. | **FIXED & VERIFIED** |
| **BUG-A3** | `server/index.js` (`POST /api/admin/accounts`) | **P2 — Medium** | Admin account writes were not wrapped in `withDbLock`, risking concurrent write races. | **FIXED & VERIFIED** |
| **BUG-PRIV-01** | `server/index.js` (`GET /api/public`) | **P0 — Critical** | Pre-fix `/api/public` exposed internal member `id` and `amount` in `payments`. Fixed in development; **BLOCKED** on live VPS until deployment. | **FIXED (Dev) / BLOCKED (Prod)** |
| **BUG-DATA-01** | Live VPS `server/data/db.json` | **P0 — Critical** | Duplicate `M029` (`রূপক ভাই` & `মিজান ভাই`) on live VPS from legacy `length + 1` ID generation. | **BLOCKED (Needs Admin Approval)** |

## Bug Details

### BUG-A1 — Dashboard Overview vs. Chart Savings Calculation Mismatch
- **Reproduction Steps:** Mark a member `Paid` for Month 1, then set member status to `Inactive` or `Archived`. Compare Dashboard `totalCollected` KPI with the Month 1 point in `monthlyTotals`.
- **Root Cause:** `AdminDashboard.jsx` filtered `paidMembers` from `activeMembers` only, whereas `server/index.js` summed all `monthlyRecords` with `Status === 'Paid'`.
- **Modified Files:** `src/pages/AdminDashboard.jsx`
- **Implemented Solution:** Computed `totalCollected` directly from `(adminData.payments || []).filter((p) => p.Status === 'Paid')`.
- **Before / After Evidence:** Before: KPI excluded inactive/archived historical payments; After: KPI and 12-month chart use the same authoritative `payments` source.
- **Test Result:** `npm run build` (`15.40s`), `tests/e2e.mjs` (`10/10 PASS`).

### BUG-A2 & BUG-A3 — Settings Validation & Concurrent Write Locking
- **Reproduction Steps:** Send `POST /api/admin/settings` with `{ defaultUnitPrice: -500 }` or `{ activeMonth: 15 }`, or issue concurrent `settings`/`accounts` writes.
- **Root Cause:** Missing server-side bounds validation and missing `withDbLock` wrapper on those two endpoints.
- **Modified Files:** `server/index.js`, `tests/api.test.mjs`
- **Implemented Solution:** Added range validation (`defaultUnitPrice` `0..10000000`, `activeMonth` `1..12`) and wrapped both endpoints in `await withDbLock(...)`.
- **Test Result:** `tests/api.test.mjs` (`13/13 PASS`, explicitly asserting HTTP `400` on invalid `defaultUnitPrice` and `activeMonth`).
