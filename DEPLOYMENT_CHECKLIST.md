# Deployment Checklist — Uttoron 2027 (VPS)

**Target Host:** `https://uttoron.esystem.dev.cv/`  
**Status:** **BLOCKED — Awaiting Explicit Administrator Approval**

- [ ] **1. Backup Production DB:** `cp server/data/db.json server/data/db.pre-deploy-$(date +%Y%m%d-%H%M%S).json`
- [ ] **2. Upload & Extract Code:** Upload `uttoron-2027-handover.zip` and extract (`unzip -o uttoron-2027-handover.zip`) without deleting `server/data/` or `.env`.
- [ ] **3. Reconcile Duplicate `M029` (With Approval):** Reassign `রূপক ভাই` (`M029`) to `M031`, keep `মিজান ভাই` as `M029`, confirm Jan 2027 `monthlyRecords` ownership, preserve `db.revokedTokens`, and update `db.counters.nextMemberNumber = 32` while preserving other `counters` fields.
- [ ] **4. Configure Environment & Build:** Set `VITE_API_URL=/api` in `.env`, run `npm install && npm run build`.
- [ ] **5. Start Single-Process PM2 (`fork` mode):** `NODE_ENV=production JWT_SECRET="<strong-secret>" PORT=5000 pm2 start server/index.js --name uttoron-2027 --update-env && pm2 save` (single instance required for `withDbLock`).
- [ ] **6. Post-Deployment Verification:**
  - Confirm `GET https://uttoron.esystem.dev.cv/api/public` omits internal `id` and `amount` from `payments`.
  - Confirm zero duplicate member IDs via authorized internal DB / `GET /api/admin/data` inspection.
  - Verify `/`, `/admin/login`, login/logout, payment updates, and archive flow in the browser.
