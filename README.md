<div align="center">
  <img src="./public/logo.png" alt="Uttoron 2027 Logo" width="96" />
  <h1>উত্তরণ বছর ব্যাপি সঞ্চয়ের লটারি-২০২৭</h1>
  <p><strong>সুসময়ে সঞ্চয় করলে, দুঃসময়ে সহায়তা মেলে</strong></p>
  <p>
    A modern, full-stack, mobile-responsive <strong>Monthly Member Savings, Distribution &amp; Winner Management System</strong> built with React 18, Vite 7, Tailwind CSS, Framer Motion, and Node.js (Express).
  </p>

  ![Version](https://img.shields.io/badge/Version-4.3.0-804483?style=flat-square)
  ![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
  ![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)
  ![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
  ![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=nodedotjs&logoColor=white)
  ![JWT](https://img.shields.io/badge/Auth-JWT_%2B_bcryptjs-804483?style=flat-square)
</div>

---

## Key Features

### Public Portal (`/`)
- **3-Tab Navigation (`Payment | Draw | Winner`):** Clean, responsive navigation with animated active indicators (`Draw` tab can also be enabled/disabled from the Admin Panel).
- **Logo-Synced Dynamic Branding:** Automatically applies the organization logo (`public/logo.png`), title, slogan, and brand color palette (`#804483`, `#35203F`, `#B1B72E`, `#D4A017`) configured in the Admin Panel.
- **Bengali Numerals & Typography:** Full Bengali numeral formatting (`০–৯`) with `Noto Sans Bengali` and `Poppins` fonts.
- **Privacy-Enforced Payment Directory:** Paid members appear at the top and Due members below, with live name search and `All` / `Paid` / `Due` status filters. Public `/api/public` responses strictly strip internal member IDs, share quantities, unit prices, and payment amounts.
- **Live Draw Stage & Countdown (`Asia/Dhaka`):** 3-column layout with continuous bottom-to-top scrolling participant panels, 4-box Bengali countdown timer, token-based live shuffling, confetti celebration, and automatic Winner synchronization.
- **Unique Rank-Themed Winner Cards:** Month-by-month winner cards with rank-specific themes and dynamic animated icons (`Crown`, `Trophy`, `Medal`, `Award`).
- **Lightweight Sync & Responsive UI:** Uses `BroadcastChannel`, `online`, and `visibilitychange` (>30s) sync instead of aggressive polling, with full `320px`–`1920px` responsive layouts and Light/Dark mode support.

### Private Admin Console (`/admin/login` & `/admin`)
- **Dashboard & Collection Trend:** Live collection overview, 12-month SVG collection trend chart, and quick actions.
- **Monthly Payments & Active Month Control:** Toggle `Paid`/`Due` status, adjust member share quantities/unit prices, and control which month is displayed on the public portal.
- **Distribution & Draw Management:** Configure schedule date/time (`Asia/Dhaka`), scroll speed, reveal duration, `Draw Enable/Disable`, `Draw Menu Enable/Disable`, `Members QTY` 12-month balance check, `Clear Month Winners`, and distribution history.
- **Token-Based Winner Management:** Supports multi-token members (`QTY > 1`); once a specific token wins, only that winning token is removed from the pool while remaining tokens stay eligible and monthly payment records remain intact.
- **Member, Notice, Appearance & Settings:** Soft-archive member deletion (preserving historical payments), WhatsApp due reminders, dynamic colors/logo, and organization settings.
- **Admin Accounts & Security:** Manage admin accounts, enforce RBAC (`Super Admin`, `Admin`, `Moderator`), and audit `Activity_Logs`.
- **Backup & Export:** Download redacted JSON backups (admin password hashes excluded).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite 7 (`React.lazy` code-splitting), React Router 7, Tailwind CSS, Framer Motion, Lucide React |
| **Backend** | Node.js, Express 5, CORS |
| **Authentication** | `jsonwebtoken` (JWT, 4h expiration), persistent `revokedTokens`, `bcryptjs` (cost 10), login rate limiting |
| **Storage** | Atomic JSON persistence (`server/data/db.json`) with serialized `withDbLock` + permanent `counters.nextMemberNumber` |
| **Testing** | Node.js Test Runner (`tests/api.test.mjs`) & Playwright E2E (`tests/e2e.mjs`) |

---

## Project Structure

```text
├── public/
│   ├── logo.png                 # Organization logo
│   └── robots.txt               # Disallows /admin/ and /api/ indexing
├── server/
│   ├── index.js                 # Express REST API, auto-draw engine & static SPA server
│   └── data/db.json             # Auto-initialized local JSON database (excluded from Git)
├── src/
│   ├── pages/
│   │   ├── PublicHome.jsx       # Public Payment, Draw & Winner portal (/)
│   │   ├── AdminLogin.jsx       # Lazy-loaded login route (/admin/login)
│   │   └── AdminDashboard.jsx   # Lazy-loaded protected Management Console (/admin)
│   ├── services/api.js          # Frontend API client
│   ├── App.jsx                  # Routing, code-splitting, theme & sync
│   └── index.css                # Tailwind, scroll & confetti animations
├── tests/
│   ├── api.test.mjs             # 15 API, privacy, concurrency, rollback & restore tests
│   └── e2e.mjs                  # 10 Playwright E2E & 9-viewport responsive tests
├── netlify.toml                 # Netlify build & SPA redirect rules
├── vite.config.js               # Vite build & manualChunks configuration
├── .env.example                 # Environment variable template
└── package.json
```

---

## Local Installation & Verification

### 1. Clone & Install Dependencies
```bash
git clone <your-github-repo-url>
cd Personal-Savings-Tracker
npm install
```

### 2. Configure Environment Variables
```bash
cp .env.example .env
```
For local development:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Build & Run Locally
```bash
# Build production frontend & serve everything via Express on port 5000
npm run build
npm start
```
Or run frontend and backend separately for development:
```bash
# Terminal 1 — Express API (http://localhost:5000)
npm run server

# Terminal 2 — Vite Dev Server (http://localhost:5173)
npm run dev
```

### 4. Run Automated Tests
```bash
# API, Privacy, Concurrency & Backup Restoration Tests (15 tests)
node --test tests/api.test.mjs

# Playwright E2E & 320px-1920px Responsive Tests (10 tests)
node tests/e2e.mjs
```

---

## Production VPS Deployment (PM2 `fork` Mode)

1. Set `VITE_API_URL=/api` in `.env`, install dependencies, and build:
   ```bash
   echo "VITE_API_URL=/api" > .env
   npm install
   npm run build
   ```
2. Start a **single-instance PM2 process** (`fork` mode required for `withDbLock`) with a strong `JWT_SECRET` (`NODE_ENV=production` rejects missing/default secrets):
   ```bash
   NODE_ENV=production JWT_SECRET="$(openssl rand -hex 32)" PORT=5000 pm2 start server/index.js --name uttoron-2027 --update-env
   pm2 save
   ```

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/public` | Public | Returns privacy-filtered payments (`{ name, status }`), draw state, winners & branding |
| `GET` | `/api/verify` | Public | Validates an active non-revoked JWT session |
| `POST` | `/api/login` | Public | Authenticates admin credentials (5-attempt rate limit) |
| `POST` | `/api/logout` | Protected | Persistently revokes active JWT in `db.json` |
| `POST` | `/api/admin/data` | Protected | Fetches members, payments, winners, QTY summary, admins & logs |
| `POST` | `/api/admin/member` | Protected | Adds or edits member name, quantity, and status |
| `POST` | `/api/admin/member/delete` | Admin+ | Soft-archives a member while preserving historical records |
| `POST` | `/api/admin/payment` | Protected | Updates monthly Paid/Due status and amounts |
| `POST` | `/api/admin/distribution/settings` | Protected | Saves draw schedule, scroll speed, reveal settings & toggles |
| `POST` | `/api/admin/distribution/publish` | Protected | Publishes distribution results with duplicate-token protection |
| `POST` | `/api/admin/distribution/reset` | Protected | Clears monthly winners and expired draw schedule |
| `POST` | `/api/admin/winners` | Admin+ | Saves monthly winner cards |
| `POST` | `/api/admin/settings` | Admin+ | Updates active month, branding, colors & unit price |
| `POST` | `/api/admin/accounts` | Super Admin | Creates or updates admin User IDs, roles & passwords |
| `GET` | `/api/admin/backup` | Admin+ | Exports JSON backup with admin password hashes redacted |

---

## Security Notes

- Passwords are hashed with `bcryptjs` (cost 10) and never exposed in frontend code or backup exports.
- Production startup aborts if `NODE_ENV=production` is set without a strong `JWT_SECRET`.
- `/admin/*` routes include `X-Robots-Tag: noindex, nofollow` and are disallowed in `public/robots.txt`.
- Keep `.env`, `server/data/`, and private backups out of version control (`.gitignore` excludes them).
