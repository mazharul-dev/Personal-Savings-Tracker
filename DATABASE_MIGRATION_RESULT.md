# Database Migration Result — Uttoron 2027

**Status:** **BLOCKED (Awaiting Explicit Owner Approval)**

## Confirmed Pre-Fix Live State (Observed on Pre-Fix `GET https://uttoron.esystem.dev.cv/api/public`)
- `M029`: `রূপক ভাই` (`2500`, `Paid`)
- `M029`: `মিজান ভাই` (`2500`, `Paid`)
- `M031`: Available (not allocated).

## Approved Migration Action Ready to Execute
1. Backup VPS `server/data/db.json`.
2. Reassign `রূপক ভাই` (`M029`) to `M031`; keep `মিজান ভাই` as `M029`.
3. Confirm `monthlyRecords` ownership for `M029` (Jan 2027) with owner.
4. Preserve existing `db.counters` fields and set `db.counters.nextMemberNumber = 32` (after validating against all existing and historical IDs); preserve existing `db.revokedTokens`.
5. Restart `pm2 restart uttoron-2027` and verify ID uniqueness via authorized internal DB/admin validation (not `/api/public`, which intentionally strips `id` and `amount` in the updated build).
