# Backup & Recovery Report — Uttoron 2027

## Backup & Restoration Scope
- **Development Restore Test (`tests/api.test.mjs` #11):** **PASS** (Isolated test snapshot restored to `server/data/restore-test-db.json` on port `5097`; verified startup, admin auth, members, historical payments, and financial totals).
- **Local Backup Validation:** **PASS** (`qa-evidence/backups/db-20261230-180653.json` and `qa-evidence/backups/db-phase4-20261230-182003.json` verified for JSON integrity/checksum).
- **Actual Production VPS Backup Restoration:** **NOT TESTED / BLOCKED** (Pending owner-approved VPS deployment).
- **Backup Security (`GET /api/admin/backup`):** Verified in `tests/api.test.mjs` #8 that exported JSON excludes `admins` (password hashes) and requires `Super Admin` or `Admin` authentication.
- **Public Access Check:** `express.static` only serves `dist/`; `server/data/` and `qa-evidence/` are unreachable over HTTP.
- **Atomic Persistence:** `writeDb` writes to a temporary file and atomically renames (`fs.renameSync`) under `withDbLock` to prevent partial/corrupted writes.

## Recovery Procedure
1. Stop PM2: `pm2 stop uttoron-2027`
2. Restore backup: `cp server/data/db.pre-deploy-YYYYMMDD-HHMMSS.json server/data/db.json`
3. Start PM2: `pm2 start uttoron-2027`
4. Verify member records, historical payment information, admin authentication (`revokedTokens` preserved), and financial totals.
