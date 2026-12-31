# Security Report — Uttoron 2027

| Control | Environment | Status | Evidence |
| :--- | :--- | :--- | :--- |
| Public API Privacy (`/api/public` hides `id`, `amount`, `admins`) | Development | **PASS** | `tests/api.test.mjs` #1 asserts `payments[0].id === undefined` & `amount === undefined` |
| Public API Privacy on Live VPS | Production | **BLOCKED** | Live VPS runs pre-fix code until owner-approved deployment |
| `JWT_SECRET` Production Startup Guard | Development | **PASS** | `server/index.js` exits if `NODE_ENV=production` uses missing/default secret |
| Persistent JWT Revocation (`POST /api/logout`) | Development | **PASS** | `tests/api.test.mjs` #9 verifies revoked token fails across server restart |
| Password Hashing (`bcryptjs`, cost 10) | Development | **PASS** | `PasswordHash` stripped from `/api/admin/data` & `/api/admin/backup` (`tests/api.test.mjs` #8) |
| Login Rate Limiting & RBAC | Development | **PASS** | 5 failed attempts trigger 15-min cooldown; `requireAuth(roles)` enforced (`tests/api.test.mjs` #2) |
| HTTP Security Headers & Static Isolation | Development | **PASS** | `nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`; `express.static` serves only `dist/` |
| Dependency Audit (`npm audit`) | Development | **PASS** | `0` vulnerabilities (`info:0, low:0, moderate:0, high:0, critical:0`) |
