# Final Security Report — Uttoron 2027 (Phase 2)

| Control | Environment | Status | Evidence |
| :--- | :--- | :--- | :--- |
| Public API Privacy (`id`, `amount`, `admins` omitted from `payments`) | Development | **PASS** | `tests/api.test.mjs` #1 |
| Public API Privacy on Live VPS | Production | **BLOCKED** | Pre-fix backend still live until approved deployment |
| Role-Based Access Control & Rate Limiting | Development | **PASS** | `tests/api.test.mjs` #2, #3 (`401`/`403` enforced; 5-attempt lockout) |
| Persistent Logout / Token Revocation | Development | **PASS** | `tests/api.test.mjs` #9 (`revokedTokens` persists across restart) |
| Password Hashing & Backup Redaction | Development | **PASS** | `bcryptjs` cost 10; `admins` omitted from `/api/admin/backup` (`#8`) |
| Server-Side Input Validation | Development | **PASS** | `defaultUnitPrice`, `activeMonth`, `quantity`, `unitPrice` validated (`#7`, `#13`) |
| Production `JWT_SECRET` Guard | Development | **PASS** | Startup aborts if `NODE_ENV=production` lacks strong `JWT_SECRET` |
| Dependency Security (`npm audit`) | Development | **PASS** | `0` vulnerabilities |
