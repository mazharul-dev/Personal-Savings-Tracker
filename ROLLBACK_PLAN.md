# Rollback Plan — Uttoron 2027 (Phase 2)

If any issue occurs after an approved deployment to `https://uttoron.esystem.dev.cv/`:

1. **Stop Service:** `pm2 stop uttoron-2027`
2. **Restore Pre-Deploy Database Backup:**
   ```bash
   cp server/data/db.pre-deploy-YYYYMMDD-HHMMSS.json server/data/db.json
   ```
3. **Revert Application Code & Rebuild:**
   ```bash
   git checkout <previous-commit-hash>
   npm run build
   ```
4. **Restart Single-Process PM2 (`fork` mode):**
   ```bash
   pm2 start uttoron-2027
   ```
5. **Mandatory Post-Rollback Verification:**
   - Verify member records & unique IDs via authorized internal DB / `GET /api/admin/data` inspection.
   - Verify historical `monthlyRecords` and financial totals match pre-deploy figures.
   - Verify admin authentication works and existing `revokedTokens` are preserved.
   - Verify `https://uttoron.esystem.dev.cv/` and `/api/public` return `200 OK`.
