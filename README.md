# Smog Budget

**Smog Budget** is a GenAI-powered, multilingual (**English, हिन्दी, தமிழ்**) web assistant that helps families and communities navigate severe winter smog and urban air pollution. Each household receives a personalized daily PM2.5 exposure budget (`µg·h/m³`), sees how daily choices (commute mode, N95 mask, outdoor timing, air purifier, cooking fuel, and kitchen ventilation) spend or save budget, and gets a Zod-validated Gemini action plan comparing **"your day without changes"** vs **"your day with this plan"**.

- **Live App:** https://smog-budget.vercel.app
- **Demo Video:** [Watch Project Walkthrough](https://drive.google.com/file/d/1BDuKN5IPpdP7XR3ME9pLhgpmA_xvZUvc/view?usp=sharing)
- **Built For:** Google Virtual: Prompt War Challenge

> **Medical Disclaimer:** This is not medical advice; see a doctor for symptoms such as difficulty breathing, chest pain, or persistent cough.

---

## Quick Start & Local Setup

### Prerequisites
- Node.js 20+ and npm 10+
- A Google Gemini API key (used **only** by the Node/Express proxy server)

### Installation

```bash
cd smog-budget
npm install
cp .env.example .env
```

Edit `.env` and set your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts both the Vite client (`:5173`) and Express proxy server (`:3001`) |
| `npm test` | Runs all Vitest unit, schema, API, component, server, and accessibility tests |
| `npm run test:coverage` | Runs all tests and prints the V8 coverage report |
| `npm run lint` | Runs ESLint with `--max-warnings 0` |
| `npm run build` | Type-checks client & server (`tsc --noEmit`) and builds production Vite bundle |
| `npm run format` | Formats source and test files with Prettier |

---

## Architecture

```text
smog-budget/
├── src/
│   ├── components/
│   │   ├── Onboarding.tsx          # 5-step household setup + quick-save when returning to edit
│   │   ├── Dashboard.tsx           # Live US AQI, PM2.5, inline Change City, 24h forecast & budget
│   │   ├── DashboardCards.tsx      # Extracted Dashboard sub-cards (hero, budget, risk split, forecast)
│   │   ├── AqiGuideCard.tsx        # Collapsible beginner guide to AQI, PM2.5, budget & emoji signs
│   │   ├── CityPicker.tsx          # Reusable accessible city search, clear button & 1-tap presets
│   │   ├── HourlyForecastChart.tsx # Pure accessible 24-hour SVG bar chart of US AQI
│   │   ├── AirClarityVisual.tsx    # Pure SVG atmospheric haze comparison (outdoor vs protected)
│   │   ├── CityMapCard.tsx         # OpenStreetMap pin card for selected coordinates & full reload on switch
│   │   ├── PlanView.tsx            # Validated Gemini routines + code-computed impact badges
│   │   ├── ImpactView.tsx          # Per-choice savings, What-If toggles, timeline, assumptions
│   │   ├── ImpactCards.tsx         # Extracted ImpactView cards (stat tiles, toggle buttons, breakdown, table)
│   │   ├── CommunityCard.tsx       # One-tap share/copy & downloadable PNG neighborhood card
│   │   ├── ErrorBoundary.tsx       # Accessible React error boundary with one-tap view recovery
│   │   └── Chat.tsx                # Follow-up Q&A grounded in live AQI, budget & household
│   ├── context/
│   │   └── AppContext.tsx          # Global state, validated localStorage, <html lang> sync
│   ├── hooks/
│   │   ├── useAqi.ts               # Live AQI + 24h hourly fetch, 15-min refresh, AbortController
│   │   ├── useProfile.ts           # Household profile save/reset
│   │   ├── usePlan.ts              # Computes code impact + fetches Gemini plan
│   │   └── useChat.ts              # Budget- and forecast-grounded follow-up chat hook
│   └── lib/
│       ├── config.ts               # Single source of truth for all constants & approximations
│       ├── aqi.ts                  # Open-Meteo Air Quality & Geocoding clients + 15-min cache
│       ├── impact.ts               # Pure functions for budget, exposure, risk split, CO2, timeline
│       ├── impactSchedules.ts      # Baseline & What-If optimized 24h schedule builders
│       ├── impactTypes.ts          # Shared exposure & savings types and What-If defaults
│       ├── schema.ts               # Zod schemas for Gemini JSON, API payloads & localStorage
│       ├── gemini.ts               # Client calls to /api/plan & /api/chat + 30-min cache
│       ├── i18n.ts                 # Localization helpers & localized assumption formatter
│       └── locales/                # Per-language UI translation dictionaries (en.ts, hi.ts, ta.ts)
├── api/
│   └── [...route].ts            # Vercel serverless adapter wrapping the Express app
├── server/
│   ├── index.ts                 # Express proxy: helmet CSP, CORS, rate limit, Zod validation & Gemini calls
│   ├── prompts.ts               # Safe prompt builders & <<<USER_DATA>>> control-character sanitization
│   └── fallbacks.ts             # Localized EN/HI/TA static fallback plans & chat replies
├── .github/workflows/ci.yml     # Automated lint, Prettier check, build, test coverage & audit CI
├── vercel.json                  # Vite SPA rewrites, security headers & /api/* routing configuration
└── tests/
    ├── lib/                     # Pure math, schema, AQI & Gemini client tests
    ├── components/              # Onboarding, Dashboard, PlanView, ImpactView, Community, Chat
    ├── server/                  # Supertest validation, retry/fallback, sanitization, rate limiting
    └── accessibility.test.tsx   # jest-axe WCAG 2.1 AA checks
```

### Security Controls
- **No client-side secrets:** `GEMINI_API_KEY` is read only inside `server/index.ts`; `.env` is gitignored.
- **Proxy hardening:** `helmet` (with CSP), `cors` restricted to `CLIENT_ORIGIN`, `10kb` JSON body limit, `express-rate-limit` (`30` requests / `15` min), and strict Zod validation on `/api/plan` and `/api/chat`.
- **Prompt-injection guard:** User text is stripped of delimiter tokens and wrapped inside `<<<USER_DATA>>> ... <<<END_USER_DATA>>>`, and system prompts instruct Gemini to treat that block strictly as untrusted data.
- **Safe rendering:** Gemini responses must pass `dailyPlanSchema` / `chatResponseSchema` (retries once on malformed JSON, then falls back to `FALLBACK_PLANS`), and all text renders as plain React text (never `dangerouslySetInnerHTML`).
- **Minimal data:** Household profile stays in `localStorage` only; no accounts or PII are stored or transmitted beyond the city name.

---

## Daily Budget Formula & Impact Assumptions

> **IMPORTANT:** Every factor in [`src/lib/config.ts`](src/lib/config.ts) is an **approximation** based on published guidelines and population averages, **not a measurement** for your specific home, mask fit, or vehicle.

### 1. Daily Exposure Budget Formula
Defined in `calculateDailyBudget` ([`src/lib/impact.ts`](src/lib/impact.ts)) using constants from [`src/lib/config.ts`](src/lib/config.ts):

- **WHO 24-hour PM2.5 guideline:** `15 µg/m³`
- **Base daily budget:** `15 µg/m³ × 24 hours = 360 µg·h/m³`
- **Vulnerable household adjustments (approximations):**
  - Adults only: `360 × 1.0 = 360 µg·h/m³`
  - Children present (`children > 0`): `360 × 0.70 = 252 µg·h/m³`
  - Elderly present (`elderly > 0`): `360 × 0.75 = 270 µg·h/m³`
  - Both children and elderly present: `360 × 0.60 = 216 µg·h/m³`

### 2. Segment Exposure, Commute Factors & Mask Savings
`Exposure (µg·h/m³) = ((PM2.5 × environment_factor) + cooking_addition) × hours × (1 - mask_filtration)`

| Factor Category | Key | Approximation |
| --- | --- | --- |
| Environment | `outdoors` (includes `walk`, `cycle`, `twoWheeler`, `auto`, `bus`, `metro` commutes) | `1.0×` outdoor PM2.5 |
| Environment | `vehicle` (closed `car` cabin only) | `~0.6×` outdoor PM2.5 |
| Environment | `indoorsNoPurifier` | `~0.7×` outdoor PM2.5 |
| Environment | `indoorsWithPurifier` | `~0.3×` outdoor PM2.5 |
| Mask filtration (commute & outdoors only) | `n95` / `surgical` / `cloth` / `none` | `~90%` / `~50%` / `~30%` / `0%` |
| Cooking PM2.5 addition (`2h`) | `electric` / `piped_gas` / `lpg` / `biomass` | `+0` / `+~5` / `+~10` / `+~80 µg/m³` |
| Commute CO₂ (`g/passenger-km`) | `walk` / `cycle` / `metro` / `bus` / `twoWheeler` / `auto` / `car` | `0` / `0` / `~20` / `~50` / `~60` / `~80` / `~150` |

- **Daily & Weekly Savings:** Daily exposure savings scale by `7 days/week`; daily round-trip CO₂ commute savings (`each way × 2`) scale by `5 commute days/week`.
- **Optional HEPA Purifier Scenario:** Households without an air purifier see the HEPA purifier listed as an optional scenario with its potential sleep-hours saving (never `0`).
- **Moved Indoors Row:** The `0.5h` shifted from outdoors to indoors is shown as its own explicit timeline/breakdown row rather than merged into other indoor hours.

All assumptions are surfaced with human-readable labels (English, Hindi, and Tamil) inside the **Assumptions** expander in `ImpactView` and on recommendation badges in `PlanView`. Gemini **never invents numbers**—it only explains the code-computed figures in plain language, never recommends houseplants, and returns empty `kidElderlyPrecautions` when no children or elderly are in the household.

---

## Problem Statement Alignment

| Brief Requirement | Implementing Feature | Primary Files |
| --- | --- | --- |
| **Location-tailored** | Global Open-Meteo city autocomplete, 1-tap presets, inline Dashboard **Change city**, live `us_aqi` / `pm2_5`, OpenStreetMap pin, 24h SVG chart & cleanest/peak windows (`15-min` cache) | `src/lib/aqi.ts`, `src/components/CityPicker.tsx`, `src/components/CityMapCard.tsx`, `src/components/Dashboard.tsx`, `src/components/HourlyForecastChart.tsx` |
| **Lifestyle-tailored** | 5-tap onboarding (city, adults/kids/elderly, commute mode & distance, purifier, cooking fuel, EN/HI/TA) + Member Risk Split + beginner AQI/PM2.5 guide | `src/components/Onboarding.tsx`, `src/components/Dashboard.tsx`, `src/components/AqiGuideCard.tsx`, `src/context/AppContext.tsx` |
| **Low-emission routines** | Morning/daytime/evening schedule shifts & commute alternatives with code-computed CO₂ savings | `src/lib/impact.ts`, `src/components/PlanView.tsx`, `server/index.ts` |
| **Indoor air hacks** | Low-cost-first indoor hacks (damp mopping, door seals, kitchen exhaust) + purifier/ventilation math + SVG Air Clarity haze visual | `src/components/PlanView.tsx`, `src/components/AirClarityVisual.tsx`, `server/index.ts`, `src/lib/impact.ts` |
| **Sustainable alternatives** | Metro/bus/walk/cycle and electric cooking alternatives with CO₂ and PM2.5 comparisons | `src/lib/config.ts`, `src/lib/impact.ts`, `src/components/PlanView.tsx` |
| **Direct impact explanation** | Per-choice savings, interactive What-If toggles, 4-period with/without-plan timeline, assumptions expander, plain-language AI summary, shareable PNG card & grounded Q&A Chat | `src/lib/impact.ts`, `src/components/ImpactView.tsx`, `src/components/CommunityCard.tsx`, `src/components/Chat.tsx` |
| **Safe fallbacks & disclaimers** | 1-retry Gemini validation + EN/HI/TA static fallback plans + medical disclaimer in UI & responses | `server/index.ts`, `src/lib/schema.ts`, `src/App.tsx` |

---

## Testing, Coverage & Security Audit

### Automated Tests & Coverage
All tests run with `npm run test:coverage`:
- **Test Suites:** 11 passed (64 tests total) covering:
  - Impact math, localized assumption formatting (`en`/`hi`/`ta`), & edge cases (`PM2.5 = 0`, negative values, masks on commute & outdoors vs indoors, open vs car commute factors, Member Risk Split, CO₂ daily/weekly savings, optional HEPA scenario, `WhatIfChoices`, budget tiers)
  - Zod schema validation for valid and malformed Gemini outputs, API payloads, and `localStorage` profiles
  - Mocked `fetch` tests for Open-Meteo AQI/Geocoding, 24h hourly forecast windows, and `/api/plan` + `/api/chat` caching & error handling
  - Custom hook tests (`useAqi`, `usePlan`, `useChat`) including budget-grounded chat payloads
  - Express server integration tests via `supertest` (400 validation, 1-retry + EN/HI/TA fallback, no-houseplants & empty-precautions rules, delimiter sanitization, 429 rate limiting)
  - React Testing Library component flows (`Onboarding` + quick cities + Tamil, `Dashboard` states + 24h SVG chart + `AirClarityVisual` + `CityMapCard` + Member Risk Split, `PlanView`, `ImpactView` + interactive What-If toggles, `CommunityCard` + PNG export button, `Chat`)
  - `jest-axe` WCAG 2.1 AA accessibility checks & `<ErrorBoundary>` recovery
- **Measured V8 Coverage:** `97.14%` statements / lines, `81.86%` branches, `88.99%` functions (`src/lib/` at `98.61%`, `src/lib/locales/` at `100%`, `src/components/` at `96.9%`, `src/hooks/` at `83.4%`).
- **Lint, Format & Build:** `npm run lint` (0 errors, 0 warnings), `npx prettier --check`, and `npm run build` (`tsc --noEmit`, `tsc -p tsconfig.server.json --noEmit`, `vite build`) pass cleanly.

### `npm audit` Summary
- **Production runtime (`npm audit --omit=dev`):** **0 vulnerabilities** (`zod` upgraded to `^4.6.7`).
- **Dev/test tooling (`npm audit`):** Reports **10 vulnerabilities (6 moderate, 1 high, 3 critical)** inside development-only packages (`vitest`, `@vitest/coverage-v8`, `vite`, `esbuild`, `glob`, `minimatch`), which are not shipped in the production runtime bundle.

---

## Deploying to Vercel

[`vercel.json`](./vercel.json) and [`api/[...route].ts`](./api/%5B...route%5D.ts) serve both the Vite SPA and Express `/api/*` endpoints from a single Vercel deployment:
1. Configure `GEMINI_API_KEY` (and optional `GEMINI_MODEL=gemini-2.5-flash`) under **Project Settings -> Environment Variables**.
2. Set **Deployment Protection -> Vercel Authentication** to **Disabled** for public access.
3. Deploy with `vercel deploy --prod`.

---

## Deploying to Google Cloud Run

1. **Build the production client bundle** (`npm run build` outputs `dist/`) and serve it from Express in production or via Firebase Hosting / Cloud Storage + Cloud Run API proxy.
2. **Containerize with a `Dockerfile`** (Node 20 Alpine):
   ```dockerfile
   FROM node:20-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci
   COPY . .
   RUN npm run build
   ENV NODE_ENV=production
   EXPOSE 8080
   CMD ["npm", "run", "start:server"]
   ```
3. **Deploy to Cloud Run** (keeping `GEMINI_API_KEY` in Secret Manager):
   ```bash
   gcloud run deploy smog-budget \
     --source . \
     --region asia-south1 \
     --allow-unauthenticated \
     --set-env-vars="GEMINI_MODEL=gemini-2.5-flash,CLIENT_ORIGIN=https://your-app-domain.run.app,PORT=8080" \
     --set-secrets="GEMINI_API_KEY=gemini-api-key:latest"
   ```
