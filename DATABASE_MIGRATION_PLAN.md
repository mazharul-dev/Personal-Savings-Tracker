# Database Migration Plan — Uttoron 2027

**Target:** Live VPS `/www/wwwroot/uttoron.esystem.dev.cv/server/data/db.json`  
**Status:** **PENDING OWNER APPROVAL** (Do not execute without explicit approval)

## Pre-Migration Steps
1. Stop or pause writes; create a timestamped backup on the VPS:
   ```bash
   cp server/data/db.json server/data/db.pre-migration-$(date +%Y%m%d-%H%M%S).json
   ```
2. Inspect `db.json` for all `M029` entries in `members` and `monthlyRecords`.

## Migration Steps (Dry-Run Verified)
1. Reassign `members` entry where `Name === "রূপক ভাই"` and `ID === "M029"` to `ID = "M031"`.
2. Preserve `মিজান ভাই` as `ID = "M029"`.
3. Confirm with the owner whether `monthlyRecords` for `M029` (Jan 2027) applies to both `M029` and `M031`; if so, create a distinct `2027-01-M031` record rather than sharing `M029`.
4. Preserve existing `db.counters` fields (do not replace the entire `counters` object); set `db.counters.nextMemberNumber = Math.max(db.counters?.nextMemberNumber || 0, maxAllocatedNumber + 1)` (validated as `32` against all existing and historical member IDs `M001`–`M031`).
5. Preserve existing `db.revokedTokens` array (only initialize `db.revokedTokens = Array.isArray(db.revokedTokens) ? db.revokedTokens : []` if missing; never reset or overwrite existing security records).
6. Verify zero duplicate IDs in `db.members` via authorized internal database inspection and restart PM2 (`fork` mode).
