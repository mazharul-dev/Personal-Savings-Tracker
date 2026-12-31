# Production Security Report — Uttoron 2027 (v4.3.0)

| Control | Development | Production (Live VPS) | Notes |
| :--- | :--- | :--- | :--- |
| Public API Privacy (`id`/`amount` stripped from `payments`) | **PASS** (`#1`) | **BLOCKED** (pre-fix live) | Pending v4.3.0 deployment |
| Admin Auth, RBAC & Rate Limit | **PASS** (`#2`, `#3`) | **PASS / Pending Upgrade** | 5-attempt lockout, `requireAuth` |
| Persistent Logout (`revokedTokens`) | **PASS** (`#9`) | **BLOCKED** (pending deploy) | Survives restart |
| Backup Password-Hash Redaction | **PASS** (`#8`) | **PASS / Pending Upgrade** | `admins` excluded from backup |
| Input Validation (`unitPrice`, `month`, `qty`) | **PASS** (`#7`, `#13`) | **BLOCKED** (pending deploy) | HTTP `400` on invalid input |
| `JWT_SECRET` Production Guard | **PASS** | **Verify on VPS** | Must set strong `JWT_SECRET` with `NODE_ENV=production` |
| `npm audit` | **PASS** (`0` vulns) | **PASS** | Verified after latest build |
| `/admin/*` Indexing Protection | **PASS** | **BLOCKED** (pending deploy) | `X-Robots-Tag: noindex, nofollow` + `robots.txt` |
