# Updated Changelog — Uttoron 2027

## [4.2.0 — Phase 2 Final Audit & Bundle Optimization] — 2026-12-31
### Added
- Route-level code-splitting in `src/App.jsx` using `React.lazy` and `Suspense` for `AdminLogin` and `AdminDashboard`, reducing the main public JS bundle from `438.72 kB` to `377.89 kB` (`-60.83 kB`).
- Regression test `#14` in `tests/api.test.mjs` verifying archived-member historical `Paid` savings remain in `monthlyTotals` and `payments`.
- Regression test `#15` in `tests/api.test.mjs` verifying concurrent `POST /api/admin/settings` and `POST /api/admin/accounts` writes under `withDbLock`.
- Actual Lighthouse CLI `13.9.1` Mobile & Desktop audit evidence in `qa-evidence/lighthouse/`.
