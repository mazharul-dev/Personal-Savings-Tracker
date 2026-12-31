# Performance Report — Uttoron 2027

## 1. Measured Production Build (`npm run build` — Vite 7.3.8)
- **Build Time:** `15.40s`
- **Transformed Modules:** `2,040`
- **Output Artifacts:**
  - `dist/index.html`: `0.96 kB` (`0.56 kB` gzip)
  - `dist/assets/index-DDHpqAWh.css`: `36.35 kB` (`7.08 kB` gzip)
  - `dist/assets/index-BHBdZxlK.js`: `438.72 kB` (`137.50 kB` gzip)

## 2. Runtime & Network Optimizations Verified
- Eliminated unnecessary 10-second background polling; replaced with lightweight `BroadcastChannel`, `online` reconnect, and `visibilitychange` (>30s) sync.
- `Cache-Control: no-store` on `/api/public` prevents stale ledger/status data after admin updates.
- `useMemo` used for filtered payments, winner grouping, and countdown calculations to prevent unnecessary re-renders.

## 3. Lighthouse Audits
- **Lighthouse CLI (Mobile & Desktop):** **NOT TESTED** (`lighthouse` CLI is not installed in this environment; scores are not fabricated).
