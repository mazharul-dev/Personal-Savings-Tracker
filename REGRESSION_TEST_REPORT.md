# Regression Test Report — Uttoron 2027 (Phase 2)

**Command:** `node --test tests/api.test.mjs`  
**Result:** **15 / 15 PASS** (`duration_ms: 7079.9732`, `fail: 0`, `skipped: 0`)

| Test ID | Description | Status |
| :--- | :--- | :--- |
| `#1`–`#10` | Public API privacy (`id`/`amount` stripped), auth protection, login/rate-limit, permanent IDs, concurrency, duplicate rules, payment edge cases, backup hash stripping, persistent logout, JSON 404 | **PASS** |
| `#11` | Isolated DB backup restoration test (booted on port `5097`; verified auth, `>=35` members, `M008` `17500` `Paid`) | **PASS** |
| `#12` | Distribution settings & QTY summary validation | **PASS** |
| `#13` | Auto-trigger & settings validation (`defaultUnitPrice: -500` -> `400`, `activeMonth: 15` -> `400`) | **PASS** |
| `#14` | **New (BUG-A1):** Archived member historical `Paid` savings (`5000`) remain in `monthlyTotals` and `payments` ledger | **PASS** |
| `#15` | **New (BUG-A2/A3):** Concurrent `POST /api/admin/settings` & `POST /api/admin/accounts` serialized safely by `withDbLock` | **PASS** |
