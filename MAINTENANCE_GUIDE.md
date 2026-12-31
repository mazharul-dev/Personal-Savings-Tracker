# Maintenance Guide — Uttoron 2027 (VPS)

- **Process Manager:** Run a single PM2 instance (`fork` mode, not cluster) so `withDbLock` protects `server/data/db.json`.
  ```bash
  NODE_ENV=production JWT_SECRET="<strong-secret>" PORT=5000 pm2 start server/index.js --name uttoron-2027
  ```
- **Daily Backup:** Schedule a cron job to copy `server/data/db.json` to a private backup directory outside `dist/`.
- **Restart & Logs:** `pm2 logs uttoron-2027` | `pm2 restart uttoron-2027`
- **Tests:** Run `node --test tests/api.test.mjs` and `node tests/e2e.mjs` before any future update.
