# Database Integrity Report — Uttoron 2027

## 1. Local Development Database (`server/data/db.json`)
- **Active Members:** `29`
- **Duplicate Member IDs:** `0`
- **Orphaned Payment Records:** `0`
- **Invalid/Negative Amounts:** `0`
- **Next Member Counter (`counters.nextMemberNumber`):** `31` (`M029` = `মিজান ভাই`, `M030` = `সাইফুল ভাই`)
- **Persistence & Locking:** Atomic temp-file write + `fs.renameSync` under serialized `withDbLock` covering all write endpoints (`member`, `delete`, `payment`, `winners`, `distribution`, `settings`, `accounts`, `logout`).

## 2. Live Production VPS (`https://uttoron.esystem.dev.cv/`) — Conflict Report
- **Status:** **BLOCKED — ADMINISTRATOR ACTION REQUIRED**
- **Confirmed Conflict (Pre-Fix `/api/public`):**
  - `M029`: `রূপক ভাই` (`2500`, `Paid`, Jan 2027)
  - `M029`: `মিজান ভাই` (`2500`, `Paid`, Jan 2027)
- **Available Identifier:** `M031` is unallocated.
- **Required Administrator Action:** Confirm Jan 2027 payment ownership for `রূপক ভাই` (`M031`) vs. `মিজান ভাই` (`M029`) in live `server/data/db.json`, preserve existing `db.counters` fields (`nextMemberNumber = 32`), and preserve existing `db.revokedTokens`.
