# Phase 2 Audit Report — Uttoron 2027

**Audit Date:** 2026-12-30  
**Target:** Local development (`server/index.js`, `src/`) and live production inspection (`https://uttoron.esystem.dev.cv`).

## Executive Summary
Phase 2 deep-dive auditing uncovered **4 critical/high architectural risks** in the local backend and **1 confirmed live data integrity issue** on the production VPS (`https://uttoron.esystem.dev.cv/api/public`):

1. **CONFIRMED LIVE BUG (P0 — Data Integrity):** Live inspection of `https://uttoron.esystem.dev.cv/api/public` revealed two different members sharing the exact same `Member_ID` (`"M029"` for both `রূপক ভাই` and `মিজান ভাই`), caused by the pre-fix `db.members.length + 1` ID strategy after a member deletion.
   - **Action Taken:** Implemented a persistent monotonic counter (`db.counters.nextMemberNumber`) in `server/index.js` so deleted IDs are never reused. Production `db.json` was **not** modified without approval.
2. **CONFIRMED RISK (P1 — Database Race Conditions & Partial Writes):** `writeDb` previously used non-atomic `fs.writeFileSync` without locking.
   - **Resolution:** Added atomic temp-file + `fs.renameSync` writes and a serialized `withDbLock` promise queue.
3. **CONFIRMED RISK (P0 — In-Memory JWT Revocation):** `revokedTokens` was stored only in memory, meaning logged-out JWTs became valid again after a server restart.
   - **Resolution:** Persisted `revokedTokens` (with automatic expiry pruning) in `db.json`.
4. **CONFIRMED RISK (P1 — Historical Record Loss & Empty-String Validation):** Deleting a member previously hard-deleted their `monthlyRecords`, and `unitPrice: ""` coerced `Number("")` to `0`.
   - **Resolution:** Converted deletion to soft-archive (`Status: 'Archived'`) preserving `monthlyRecords`, and explicitly rejected empty strings, decimals for quantity, and out-of-range values (`> 10,000,000`).
