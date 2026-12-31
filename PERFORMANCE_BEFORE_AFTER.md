# Performance Before & After — Uttoron 2027 (v4.3.0)

**Tool:** Lighthouse CLI `13.9.1` against `http://127.0.0.1:5000` (3 runs per profile; evidence in `qa-evidence/lighthouse/`).

## 1. Bundle & Asset Optimization (`vite.config.js`, `index.html`, `server/index.js`)
- **Vendor & Route Splitting:** Split `vendor-react` (`180.16 kB`), `vendor-motion` (`149.26 kB`), `AdminDashboard` (`57.94 kB` lazy), `AdminLogin` (`4.36 kB` lazy), reducing the app entry chunk (`index-*.js`) to **`47.67 kB` (`13.38 kB` gzip)**.
- **Non-Blocking Fonts:** Loaded Google Fonts (`Noto Sans Bengali`, `Poppins`) with `media="print" onload="this.media='all'"` + `<noscript>` fallback.
- **Image & Layout Stability:** Added explicit `width="56" height="56"` on logo `<img>`, reserved `min-h-[540px]` and 12 skeleton placeholders in `PublicHome.jsx`.
- **Static Caching:** `express.static(..., { maxAge: '1y', immutable: true })` for `/assets`, while `/api/public` retains `Cache-Control: no-store`.

## 2. Measured Lighthouse Results (3 Runs per Profile)
| Profile | Run 1 | Run 2 | Run 3 | **Median** | Before (v4.2.0) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Mobile Performance** | `85` | `68` | `79` | **`79`** | `73` |
| **Mobile LCP** | `3.1 s` | `2.6 s` | `3.1 s` | **`3.1 s`** | `4.5 s` |
| **Mobile CLS** | `0.007` | `0.091` | `0.099` | **`0.091`** | `0.038` |
| **Mobile TBT** | `180 ms` | `1,060 ms` | `280 ms` | **`280 ms`** | `60 ms` |
| **Desktop Performance** | `91` | `89` | `91` | **`91`** | `87` |
| **Desktop LCP** | `0.5 s` | `0.7 s` | `0.5 s` | **`0.5 s`** | `1.0 s` |
| **Desktop CLS** | `0.186` | `0.189` | `0.179` | **`0.186`** | `0.181` |
| **Desktop TBT** | `30 ms` | `30 ms` | `0 ms` | **`30 ms`** | `0 ms` |

## 3. Root-Cause Notes for Remaining Gaps
- **Mobile Perf (`79` vs `90+`):** Driven by simulated 4x CPU throttling over `framer-motion` hydration and initial `/api/public` fetch before first paint.
- **Desktop CLS (`0.186` vs `0.1`):** Triggered by async `/api/public` data hydrating member grid heights after initial skeleton paint.
- **Best Practices (`81`):** Only `[is-on-https]` fails because local Lighthouse ran against `http://127.0.0.1:5000`; live VPS serves HTTPS.
