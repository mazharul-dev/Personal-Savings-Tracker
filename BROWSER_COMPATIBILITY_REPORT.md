# Browser Compatibility Report — Uttoron 2027 (Phase 2)

| Browser Engine | Viewports Tested | Result | Evidence |
| :--- | :--- | :--- | :--- |
| **Chromium (Microsoft Edge)** | `320px`, `375px`, `390px`, `414px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px` | **PASS** | `tests/e2e.mjs` (`10/10 PASS`) + cross-browser script (`mobile`/`tablet`/`desktop`: `0` overflow, `0` errors) |
| **Mozilla Firefox** | `390px`, `768px`, `1280px` | **NOT TESTED** | Playwright `firefox-1589` executable not installed in workspace |
| **WebKit (Safari)** | `390px`, `768px`, `1280px` | **NOT TESTED** | Playwright `webkit-2413` executable not installed in workspace |
