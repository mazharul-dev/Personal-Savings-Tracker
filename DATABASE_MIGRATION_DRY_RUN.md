# Database Migration Dry-Run Report — Uttoron 2027

**Target:** Live VPS `/www/wwwroot/uttoron.esystem.dev.cv/server/data/db.json`  
**Status:** **BLOCKED — Awaiting Explicit Administrator Confirmation & Approval**

## 1. Confirmed Live Conflict (Read-Only `/api/public` Inspection)
- `M029`: **মিজান ভাই** (`2500`, `Paid`, Jan 2027) — Original member `#29`.
- `M029`: **রূপক ভাই** (`2500`, `Paid`, Jan 2027) — Collided due to legacy `length + 1` ID generation.
- `M031`: Unallocated (highest existing ID is `M030` `সাইফুল ভাই`).

## 2. Dry-Run Migration Plan (No Production Records Modified)
1. **Mandatory Pre-Migration Backup:** `cp server/data/db.json server/data/db.pre-migration-$(date +%Y%m%d-%H%M%S).json`
2. **Member ID Reassignment:**
   - Preserve `M029` for **মিজান ভাই**.
   - Reassign **রূপক ভাই** to `M031`.
3. **January 2027 Payment Ownership (Ambiguous — Confirmation Required):**
   - Do **not** assume both members have independent payments or blindly duplicate `2027-01-M029`.
   - Administrator must inspect `monthlyRecords` for `M029` in live `db.json` and explicitly confirm whether **রূপক ভাই** (`M031`) should have a separate `2027-01-M031` `Paid` record.
4. **Preserve Counters & Security State:**
   - Preserve all existing `db.counters` fields and set `db.counters.nextMemberNumber = 32` (assuming `M031` is the highest allocated ID).
   - Preserve existing `db.revokedTokens` array and all unrelated member/payment records.
