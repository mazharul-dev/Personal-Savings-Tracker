# Fix Report — Uttoron 2027

## Applied Fixes (Current Audit)
1. **Savings Calculation Consistency (`BUG-A1`):**
   - **File:** `src/pages/AdminDashboard.jsx`
   - **Fix:** Updated `totalCollected` to sum all `Paid` records in `adminData.payments`, matching backend `monthlyTotals` so historical payments from deactivated/archived members remain reconciled with the 12-month chart.
2. **Settings Input Validation & Locking (`BUG-A2`):**
   - **File:** `server/index.js` (`POST /api/admin/settings`)
   - **Fix:** Added validation for `defaultUnitPrice` (`0` to `10,000,000`) and `activeMonth` (integer `1` to `12`), returning HTTP `400` on invalid input, and wrapped the read-modify-write cycle in `await withDbLock(...)`.
3. **Admin Accounts Locking (`BUG-A3`):**
   - **File:** `server/index.js` (`POST /api/admin/accounts`)
   - **Fix:** Wrapped account creation/updates in `await withDbLock(...)` to prevent concurrent write races.
4. **Regression Tests Added:**
   - **File:** `tests/api.test.mjs` (Test #13 expanded to assert HTTP `400` on negative `defaultUnitPrice` and out-of-range `activeMonth`).

## Verification After Final Edit
- `npm run build`: **PASS** (`15.40s`)
- `node --test tests/api.test.mjs`: **13/13 PASS** (`4010.93 ms`)
- `node tests/e2e.mjs`: **10/10 PASS** (`0` console errors, `0` 5xx errors, `0` horizontal overflows)
