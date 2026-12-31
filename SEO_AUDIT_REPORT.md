# SEO Audit Report — Uttoron 2027 (v4.3.0)

**Lighthouse SEO Score (Mobile & Desktop, 3x Median):** `83` → **`100`**

## Implemented Fixes
1. **Meta Description & Open Graph (`index.html`):** Added Bengali `<meta name="description">`, `og:title`, `og:description`, `og:type`, `og:url`, and `<link rel="canonical" href="https://uttoron.esystem.dev.cv/" />`.
2. **`public/robots.txt`:** Added valid `robots.txt` allowing `/` and disallowing `/admin/` and `/api/`.
3. **Private Route Indexing Protection (`server/index.js`):** Added `X-Robots-Tag: noindex, nofollow` HTTP response header on `/admin/*` routes.
4. **Contrast & Image Alt (`src/pages/PublicHome.jsx`):** Darkened Paid badge text (`#4A4E08`) and percentage label (`text-slate-600`) for accessible contrast, and preserved `alt={orgName}` with explicit `width="56" height="56"`.
