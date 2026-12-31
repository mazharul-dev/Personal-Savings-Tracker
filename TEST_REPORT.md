# Test Report — Uttoron 2027

**Executed After Final Code Edit:** 2026-12-31

## 1. Automated API, Privacy, Concurrency & Restore Suite (`node --test tests/api.test.mjs`)
- **Result:** **13 / 13 PASS** (`duration_ms: 4010.926`, `fail: 0`, `skipped: 0`)
- **Coverage:** Public API privacy, unauthorized route rejection, login/rate-limit, permanent ID non-reuse, concurrent member creation, duplicate-name rules, payment edge cases (empty, negative, decimal, zero unitPrice, Dec->Jan), backup hash exclusion, logout persistence across restart, JSON 404, isolated DB backup restoration, distribution/QTY validation, settings validation (`-500` price / invalid month `15`).

## 2. Playwright Browser E2E & Responsive Suite (`node tests/e2e.mjs`)
- **Browser Engine:** Microsoft Edge (Chromium)
- **Result:** **10 / 10 PASS** (`0` console errors, `0` uncaught page errors, `0` 5xx responses)
- **Responsive Viewports Verified (`0` Horizontal Overflow):** `320px`, `375px`, `390px`, `414px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px` (18 screenshots saved in `qa-evidence/screenshots/`).

## 3. Untested / Blocked Checks
- **Mozilla Firefox Playwright:** **NOT TESTED** (browser binary not installed).
- **WebKit (Safari) Playwright:** **NOT TESTED** (browser binary not installed).
- **Live VPS Post-Deployment Tests:** **BLOCKED** (awaiting administrator approval).
