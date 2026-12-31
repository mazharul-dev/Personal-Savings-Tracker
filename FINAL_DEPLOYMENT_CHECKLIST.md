# Final Deployment Checklist — Uttoron 2027 (v4.3.0)

**Target Host:** `https://uttoron.esystem.dev.cv/`  
**Status:** **BLOCKED — Awaiting Explicit Administrator Approval**

- [ ] **1. Controlled Write-Freeze & Backup:** `pm2 stop uttoron-2027 && cp server/data/db.json server/data/db.pre-deploy-$(date +%Y%m%d-%H%M%S).json`
- [ ] **2. Safe Archive Extraction:** Extract `uttoron-2027-handover.zip` (`unzip -o`) — excludes `server/data/` and `.env` so live DB and secrets cannot be overwritten.
- [ ] **3. Approved `M029 -> M031` Migration:** Reassign `রূপক ভাই` to `M031`, keep `মিজান ভাই` as `M029`, confirm Jan 2027 payment ownership with administrator, set `counters.nextMemberNumber = 32`, preserve `revokedTokens`.
- [ ] **4. Build & Single-Process PM2 (`fork` mode):** `npm install && npm run build`, then `NODE_ENV=production JWT_SECRET="<strong-secret>" PORT=5000 pm2 start server/index.js --name uttoron-2027 --update-env && pm2 save`.
- [ ] **5. Post-Deployment Live Verification:** Verify `/`, `/api/public` (no `id`/`amount` in `payments`), `/admin/login`, login/logout, member directory, monthly savings calculations, and mobile responsiveness.
