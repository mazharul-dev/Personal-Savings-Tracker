# Post-Deployment Test Report — Uttoron 2027

**Status:** **NOT TESTED (Blocked until Owner Approves Live VPS Deployment)**

Once the owner approves deploying the Phase 3/4 build and executing `DATABASE_MIGRATION_PLAN.md` on `https://uttoron.esystem.dev.cv/`, run:
1. `GET https://uttoron.esystem.dev.cv/api/public` — confirm only approved public fields (`{ name, status }`) are returned and internal `id` / `amount` fields are excluded.
2. Authorized internal database validation (`GET /api/admin/data` with admin JWT or direct VPS `db.json` inspection) — confirm unique member IDs (no duplicate `M029`; `রূপক ভাই` = `M031`, `মিজান ভাই` = `M029`) and preserved financial totals.
3. Admin login, payment toggle, winner save, member archive, and logout in the live browser.
4. Cross-device sync check (`visibilitychange` >30s and `online` event).
