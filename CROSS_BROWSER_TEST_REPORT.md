# Cross-Browser Test Report — Uttoron 2027 (v4.3.0)

| Browser Engine | Viewports Tested | Result | Evidence |
| :--- | :--- | :--- | :--- |
| **Chromium (Microsoft Edge)** | `320px`, `375px`, `390px`, `414px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px` | **PASS** | `tests/e2e.mjs` (`10/10 PASS`, `0` horizontal overflow, `0` console/5xx errors) |
| **Mozilla Firefox** | `390px`, `768px`, `1280px` | **NOT TESTED** | Playwright `firefox-1589` binary not installed in workspace |
| **WebKit (Safari)** | `390px`, `768px`, `1280px` | **NOT TESTED** | Playwright `webkit-2413` binary not installed in workspace |
