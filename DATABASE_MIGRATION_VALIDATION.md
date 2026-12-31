# Database Migration Validation — Uttoron 2027 (v4.3.0)

**Status:** **BLOCKED — Awaiting Explicit Administrator Confirmation & Approval**

## 1. Live Production Conflict (`https://uttoron.esystem.dev.cv/`)
- `M029`: **মিজান ভাই** (`2500`, `Paid`, Jan 2027) — Preserve `M029`.
- `M029`: **রূপক ভাই** (`2500`, `Paid`, Jan 2027) — Proposed reassignment to `M031` (verified unallocated).

## 2. Idempotent Migration & Safety Rules
1. Create timestamped VPS backup (`cp server/data/db.json server/data/db.pre-migration-$(date +%Y%m%d-%H%M%S).json`) during a write-freeze / PM2 stop.
2. Do **not** blindly duplicate or invent `2027-01-M031`; inspect live `monthlyRecords` for `M029` and obtain explicit administrator confirmation of Jan 2027 payment ownership.
3. Preserve all existing `db.counters` fields and set `db.counters.nextMemberNumber = 32` (assuming `M031` is highest allocated ID).
4. Preserve existing `db.revokedTokens` and all unrelated member/payment records.
5. Verify financial totals and zero duplicate IDs before restarting PM2.
