# Final QA Report — Uttoron 2027

**Date:** 2026-12-30  
**Public Website:** https://uttoron.esystem.dev.cv/  
**Admin Panel:** https://uttoron.esystem.dev.cv/admin/login

| Verification Area | Scope | Status | Evidence |
| :--- | :--- | :--- | :--- |
| API Privacy, Concurrency & Restore Tests | Development (`tests/api.test.mjs`) | **PASS** | `11/11 PASS` (`5427.89 ms`) |
| Playwright E2E & 9-Viewport Responsive Suite | Development (`tests/e2e.mjs`) | **PASS** | `9/9 PASS` on Edge/Chromium, 18 screenshots |
| Production Build (`npm run build`) | Development | **PASS** | `10.96s` (`dist/assets/index-L6MAVV_c.js`: `400.32 kB`) |
| Dependency Security (`npm audit`) | Development | **PASS** | `0` vulnerabilities |
| Actual Isolated Backup Restoration | Development (`tests/api.test.mjs` #11) | **PASS** | Verified startup, auth, members, and `M008` `17500` total |
| Live VPS Deployment & `M029` Migration | Production (`uttoron.esystem.dev.cv`) | **BLOCKED** | Awaiting owner approval & VPS SSH execution |
| Firefox, WebKit & Lighthouse CLI | Cross-browser / Lab Perf | **NOT TESTED** | Binaries not installed in workspace |
