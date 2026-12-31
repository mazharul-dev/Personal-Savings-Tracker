# Changelog — Uttoron 2027 (v4.3.0)

## [4.3.0 — Phase 3 Optimization & Production Hardening] — 2026-12-31
### Added
- `public/robots.txt` and `X-Robots-Tag: noindex, nofollow` on `/admin/*` routes.
- SEO meta description, Open Graph tags, and canonical URL in `index.html`.
- Non-blocking Google Fonts loading (`media="print" onload`) and `manualChunks` (`vendor-react`, `vendor-motion`) in `vite.config.js`.
- Immutable 1-year static asset caching (`dist/assets`) in `server/index.js`.
- Isolated staging rollback verification test (`ROLLBACK_TEST_REPORT.md`).

### Changed
- Added explicit `width="56" height="56"` on logo `<img>`, reserved `min-h-[540px]` and 12 skeleton cards in `src/pages/PublicHome.jsx`, and improved badge/label contrast.
- Lighthouse SEO improved `83` → `100`, Mobile Perf `73` → `79` median (`LCP 4.5s` → `3.1s`), Desktop Perf `87` → `91` median (`LCP 1.0s` → `0.5s`).
