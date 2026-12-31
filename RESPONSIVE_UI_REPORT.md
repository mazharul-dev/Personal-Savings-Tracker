# Responsive UI Report — Uttoron 2027

**Tested Viewports:** `320px`, `375px`, `390px`, `414px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`  
**Evidence Directory:** `qa-evidence/screenshots/` (`public-*.png` and `admin-*.png`)

## Issues Found & Fixed
- **Issue:** `Admin@320px` failed Playwright overflow check (`scrollWidth > innerWidth`) because `<main>` lacked `min-w-0` and the dark Admin header overflowed at `320px`.
- **Fix Applied (`src/pages/AdminDashboard.jsx`):** Added `min-w-0` to `<main>`, tightened mobile header padding (`px-3 sm:px-5`), hid decorative shield icon on `<640px`, and made the `Public` button icon-only on `<640px`.
- **Retest:** Visual inspection of `qa-evidence/screenshots/admin-320px.png` and `public-320px.png` plus Playwright automated check confirmed **0 horizontal overflow** across all 9 viewports (`PASS`).

## Brand Color & Typography Verification
- `#804483` (Primary Purple), `#35203F` (Royal Purple), `#B1B72E` (Olive Green), `#D4A017` (Luxury Gold), `#F8F9FC` (Light Background) consistently applied with `Noto Sans Bengali` and `Poppins`.
