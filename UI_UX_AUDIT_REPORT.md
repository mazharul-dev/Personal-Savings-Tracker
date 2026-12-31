# UI/UX Audit Report — Uttoron 2027

## Design System Compliance
- **Brand Palette:** Aligned with `public/logo.png` (`#804483` Primary Purple, `#35203F` Royal Purple, `#B1B72E` Olive Green, `#D4A017` Luxury Gold, `#F8F9FC` Background).
- **Typography:** `Noto Sans Bengali` + `Poppins` with Bengali numeral rendering (`০–৯`) on the public portal.
- **Public Portal (`PublicHome.jsx`):**
  - Header includes organization logo, title, slogan, active month badge, `Login` button, and Light/Dark theme toggle.
  - Centered animated `Payment` / `Winner` pill switcher (`Framer Motion`).
  - Public member cards hide monetary amounts and serial numbers, displaying enlarged member names and `Paid` / `Due` status badges.
- **Admin Console (`AdminDashboard.jsx`):**
  - Dynamic 12-month SVG collection chart, `Payments` infographic + `All`/`Paid`/`Due` filter, `Members` Edit/Delete with custom confirmation modal, and `Winner` tab with 48-token uniqueness filtering.

## Responsive Viewport Status
- Tailwind responsive breakpoints (`sm:`, `md:`, `lg:`, `xl:`) cover `320px`–`1920px` layouts (`grid-cols-1 md:grid-cols-2 xl:grid-cols-3`, `overflow-x-auto` tables, collapsible mobile sidebar).
- Automated cross-viewport pixel screenshot diffing was **NOT TESTED** in a headless browser in this session.
