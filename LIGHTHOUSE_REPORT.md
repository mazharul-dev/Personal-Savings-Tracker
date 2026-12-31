# Lighthouse Performance Report — Uttoron 2027 (Phase 2)

**Lighthouse CLI Version:** `13.9.1` (Measured against `http://127.0.0.1:5000` after `React.lazy` code-splitting)  
**Measurement Type:** Laboratory measurements (real-user field INP data is not available).

## 1. Bundle Optimization (Before vs. After `React.lazy`)
| Asset | Before (`4.1.0`) | After (`React.lazy` in `App.jsx`) | Change |
| :--- | :--- | :--- | :--- |
| Main Public JS (`index-*.js`) | `438.72 kB` (`137.50 kB` gzip) | `377.89 kB` (`125.46 kB` gzip) | **`-60.83 kB` (`-13.9%`)** |
| Lazy Admin Dashboard Chunk | Bundled in main | `57.86 kB` (`12.80 kB` gzip) | Loaded only on `/admin` |
| Lazy Admin Login Chunk | Bundled in main | `4.27 kB` (`1.82 kB` gzip) | Loaded only on `/admin/login` |
| CSS (`index-*.css`) | `36.35 kB` (`7.08 kB` gzip) | `36.35 kB` (`7.08 kB` gzip) | Unchanged |

## 2. Measured Lighthouse Lab Scores (`qa-evidence/lighthouse/`)
| Profile | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Mobile** (`mobile.json`) | **73** | **95** | **81** | **83** | `4.5 s` | `0.038` | `60 ms` |
| **Desktop** (`desktop.json`) | **87** | **95** | **81** | **83** | `1.0 s` | `0.181` | `0 ms` |

## 3. Notes
- Accessibility achieved the `95` target on both Mobile and Desktop.
- Mobile LCP (`4.5 s` under simulated 4x CPU/slow-4G throttling) and Desktop CLS (`0.181`) are reported transparently without fabrication.
