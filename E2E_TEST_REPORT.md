# E2E Test Report — Uttoron 2027

**Scope:** Public website (`https://uttoron.esystem.dev.cv/`) and Admin Panel (`https://uttoron.esystem.dev.cv/admin/login`).

| Test ID | Feature | Expected Result | Actual Result | Status | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **E2E-01** | Public Home Page Route (`/`) | Serves built SPA HTML (`200 OK`) | Served `dist/index.html` (`200`) | **PASS** | `curl.exe` verification |
| **E2E-02** | Direct Admin Login Route (`/admin/login`) | Serves SPA HTML (`200 OK`, no 404) | Served `dist/index.html` (`200`) | **PASS** | `curl.exe` verification |
| **E2E-03** | Public API Live Data (`/api/public`) | Returns JSON with active month, settings, payments | Returned `success: true`, 29 items | **PASS** | `curl.exe` live JSON |
| **E2E-04** | Interactive Browser Workflows (Playwright) | Full headless Chrome/Firefox/Edge DOM & navigation suite | Playwright not installed in workspace | **NOT TESTED** | Interactive UI verified via manual screenshots + Vite build (`5.38s`) |
