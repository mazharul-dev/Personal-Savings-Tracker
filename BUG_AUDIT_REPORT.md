# Bug Audit Report — Uttoron 2027

**Audit Date:** 2026-12-30  
**Scope:** Source code inspection, API integration testing, security review, and production build verification (`server/index.js`, `src/`, `dist/`).

| Bug ID | Severity | Module | Status | Summary |
| :--- | :--- | :--- | :--- | :--- |
| **BUG-001** | **P1 – High** | `server/index.js` (`POST /api/admin/member`) | Fixed | Member ID collision after deleting a member (`db.members.length + 1` could reuse an existing ID). |
| **BUG-002** | **P1 – High** | `server/index.js` (`POST /api/admin/member`) | Fixed | Duplicate member names were permitted on add/edit. |
| **BUG-003** | **P1 – High** | `server/index.js` (`POST /api/admin/payment`) | Fixed | Negative `unitPrice`/`quantity` and invalid `month`/`year` were silently clamped instead of rejected with HTTP `400`; `0` unitPrice fell back to `2500`. |
| **BUG-004** | **P0 – Critical** | `server/index.js` (`POST /api/logout`, `requireAuth`) | Fixed | Logout did not revoke active JWT tokens; tokens remained valid until 4-hour expiry. |
| **BUG-005** | **P2 – Medium** | `server/index.js` (HTTP Security Headers & `/api` 404) | Fixed | Missing `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` headers; unknown `/api` routes returned HTML 404 instead of JSON. |
| **BUG-006** | **P2 – Medium** | `server/index.js` (`POST /api/admin/settings`, `/accounts`) | Fixed | `logoUrl` allowed arbitrary schemes; primary `ADM-001` Super Admin could be deactivated. |
| **BUG-007** | **P2 – Medium** | `src/pages/AdminDashboard.jsx` | Fixed | Member delete used native `window.confirm` instead of a dynamic UI modal. |

## Untested / Out-of-Scope Areas
- Live headless browser Playwright E2E across all 8 viewports (`320px`–`1920px`) and multi-browser matrix (Firefox/Edge) were not executed in this environment; responsive layout was verified via Tailwind CSS grid/flex rules and production build verification.
- Production VPS (`https://uttoron.esystem.dev.cv`) requires deploying the updated `server/index.js` and `dist/` files and restarting `pm2` (`pm2 restart uttoron-2027`).
