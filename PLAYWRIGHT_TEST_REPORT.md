# Playwright Test Report — Uttoron 2027

**Command:** `node tests/e2e.mjs`  
**Browser:** Headless Microsoft Edge (Chromium engine via Playwright)  
**Environment:** Production bundle (`dist/`) served by `server/index.js` on `http://127.0.0.1:5098` with isolated `e2e-db.json`

| Test ID | Feature | Expected Result | Actual Result | Status | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **E2E-01** | Public Homepage & Privacy | 30 members shown; amounts & `#` serials hidden | Verified | **PASS** | `tests/e2e.mjs` |
| **E2E-02** | Search, Tabs & Empty Winner State | Search filters; Winner tab shows waiting state | Verified | **PASS** | `tests/e2e.mjs` |
| **E2E-03** | Light/Dark Theme Toggle | `html.dark` toggles cleanly | Verified | **PASS** | `tests/e2e.mjs` |
| **E2E-04** | Admin Login Validation & Auth | Wrong pass shows error; valid redirects to `/admin` | Verified | **PASS** | `tests/e2e.mjs` |
| **E2E-05** | Payments Mark Paid & Infographic | Clicking Mark Paid updates `Paid (1)` & infographic | Verified | **PASS** | `tests/e2e.mjs` |
| **E2E-06** | Dynamic Delete Confirmation Modal | Modal opens on Delete and closes on Cancel | Verified | **PASS** | `tests/e2e.mjs` |
| **E2E-07** | 9-Viewport Responsive Check | Zero horizontal overflow (`320px`–`1920px`) | 0 overflows | **PASS** | `qa-evidence/screenshots/` (18 PNGs) |
| **E2E-08** | Logout & Route Guard | Logout revokes session; `/admin` redirects to login | Verified | **PASS** | `tests/e2e.mjs` |
| **E2E-09** | Console & 5xx Network Errors | 0 uncaught JS errors, 0 `5xx` responses | 0 errors | **PASS** | `tests/e2e.mjs` |

**Cross-Browser Note:** Firefox and WebKit Playwright binaries were not installed in this environment (`NOT TESTED`); Edge/Chromium passed `9/9`.
