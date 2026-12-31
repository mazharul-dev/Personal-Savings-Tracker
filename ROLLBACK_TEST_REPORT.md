# Rollback Test Report — Uttoron 2027 (v4.3.0)

**Environment:** Isolated Staging Server (`http://127.0.0.1:5096`, `staging-rollback-db.json`)  
**Result:** **PASS (Development Staging)**

## Observed Execution Log
1. Seeded staging DB from `qa-evidence/backups/db-audit-backup-20261231-125033.json` (`29` members) and saved `staging-pre-deploy.bak.json`.
2. Simulated a post-deploy write (added member `রোলব্যাক টেস্ট সদস্য` -> `30` members).
3. Stopped staging server, restored `staging-pre-deploy.bak.json`, and rebooted staging server.
4. **Verified:**
   - Member count restored accurately (`30` -> `29`).
   - Admin authentication (`POST /api/login`) returned `200 OK`.
   - Public API (`GET /api/public`) returned `200 OK`.
   - Staging files cleaned up without touching production data.
