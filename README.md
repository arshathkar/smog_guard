# SmogGuard: Winter Smog & Urban Air Pollution Assistant

> Create a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. The application should suggest low-emission daily routines, indoor air quality hacks, and sustainable alternatives tailored to their location and lifestyle, while clearly explaining the direct impact of their choices.

**Live Demo:** Localhost / Deployed Vercel URL · **Sample Severe-Smog Day:** Open the app and choose "Try the sample severe-smog day".

---

## 1. Problem Statement Alignment (§10.2)

Every requirement in the challenge prompt maps directly to an active feature and engine in SmogGuard:

| Brief phrase                           | Feature                                                                                | Where to see it                       | Test Vector                      |
| -------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------- | -------------------------------- |
| **"GenAI-powered assistant"**          | Ask Dock with cited evidence cards, profile extraction, plan & notice narration        | Floating Ask Dock, `/setup`, `/today` | `UT-GRD`, `AI-RT`, `ET-07`       |
| **"Helps families"**                   | Household model with age bands, breathing rates & sensitivity flags                    | `/setup`, `/today` (member filter)    | `UT-HH`, `G-5`, `ET-02`          |
| **"And communities"**                  | Community mode: action plans by AQI band, collective burning savings, notice drafter   | `/community`                          | `UT-AGG`, `G-9`, `ET-08`         |
| **"Navigate severe winter smog"**      | CPCB NAQI category, rolling 24-hr mean, WHO multiple, monitor calibration              | `/today`                              | `UT-AQI`, `G-1`, `G-8`           |
| **"Low-emission daily routines"**      | Weighted action ranker (`Do first`) and outdoor activity windows                       | `/today`                              | `UT-RNK`, `G-2`, `G-10`          |
| **"Indoor air quality hacks"**         | AHAM purifier sizing (eACH), single-zone mass balance indoor model, airing advisor     | `/home`                               | `UT-IND`, `UT-PUR`, `G-4`, `G-7` |
| **"Sustainable alternatives"**         | Cleaner commute shifts, ride-sharing, heating/biomass alternatives with trade-off gate | `/switch`                             | `UT-EMI`, `G-6`, `ET-05`         |
| **"Tailored to their location"**       | Open-Meteo CAMS forecast by coordinates (rounded to 0.1°), Place Picker                | TopBar, `/setup`, `/today`            | `UT-TIM`, `ET-02`                |
| **"And lifestyle"**                    | Commute distance, cooking fuel, heating type, schedule flexibility                     | `/setup`, `/switch`                   | `UT-RNK`, `ET-02`                |
| **"Clearly explaining direct impact"** | Inhaled dose proxy (µg PM2.5) before/after, emissions avoided, "How we calculated"     | `/impact`                             | `UT-EXP`, `G-5`, `CT-IMP`        |

---

## 2. Core Pillars & Architecture

### Numbers from Engines, Words from AI

SmogGuard enforces a strict architectural boundary:

- **Engines Calculate:** Deterministic, peer-reviewed pure TypeScript functions calculate AQI, outdoor windows, indoor mass balance, purifier sizing, inhaled dose, and emissions.
- **AI Explains:** Google Gemini generates grounded natural-language explanations around computed numbers using verified evidence cards (`[B-01]` to `[B-30]`).
- **Claims Guard (CG-1 to CG-8):** Built-in safety guards immediately catch emergency symptoms (e.g., chest pain, respiratory distress) or medical inquiries, bypass the model, and display emergency medical directives.
- **Zero-Dependency Fallback:** If AI is offline, disabled, or rate-limited, deterministic templates provide complete guidance with zero interruption.

### Layered Module Architecture

```mermaid
flowchart LR
  App["src/app routes"] --> Features["src/features/* views & hooks"]
  App --> UI["src/ui/* shared chrome & modals"]
  Features --> Store["src/domain/* Zustand store & slices"]
  UI --> Store
  Store --> Engines["src/engines/* pure domain math"]
  Features --> Engines
  AppAPI["/api/ai route"] --> Guard["src/ai/* guard, redaction & fallback"]
  Guard --> Data["src/data/* evidence, actions & factors"]
  Features --> Data
```

### Local-First & Privacy Preserving

- **No Accounts, No Tracking:** Household data, room dimensions, and settings stay in `localStorage` on the user's device.
- **Location Privacy:** Geographic coordinates are truncated to 0.1° (~10 km) before querying Open-Meteo; exact coordinates never leave the browser.
- **PII Redaction:** Any personal information (names, phone numbers, emails, addresses) is tokenized before transmission to the `/api/ai` endpoint.

---

## 3. Five-Tab Navigation

1. **Today (`/today`):**
   - Air Now card with CPCB National AQI, category badge, and WHO guideline multiple.
   - MoHFW/NCDC official health advisory banner with general and sensitive guidance.
   - Member filter (tailors advice for infants, children, adults, seniors, and flagged conditions).
   - Outdoor time windows identifying cleaner hours and advising when to stay indoors.
   - "Do First" top-3 actions dynamically scored by the weighted ranker (`score = 0.55E + 0.25C + 0.20F`).
   - Monitor calibration input: user can input their trusted air monitor reading to scale the model forecast with a 24-hr fade.
   - 5-Day outlook strip.

2. **Home (`/home`):**
   - Room geometry and air changes per hour (eACH) gauge based on AHAM AC-1 (2026).
   - Single-zone mass balance indoor PM2.5 simulations (As-Is, Closed, Closed + Purifier) with central, conservative, and optimistic confidence bands.
   - Ventilation Advisor: checks if outdoor air in the 12:00–16:00 window is cleaner than indoor air before recommending airing.

3. **Switch (`/switch`):**
   - Commute emissions comparison: Solo car vs Metro vs CNG Bus vs Carpooling (TERI factors).
   - Active Travel Gate: blocks suggestions to walk/cycle when outdoor air is Poor or worse.
   - Anti-burning alternatives: quantified PM2.5 avoidance from halting wood, dry leaf, and municipal waste burning.
   - Clean heating comparison: electric heater carbon impact vs open coal/wood fires.

4. **Community (`/community`):**
   - Air Quality Action Plan by AQI band for housing societies, schools, and workplaces.
   - School activities matrix (outdoor assemblies, sports, commute advisories).
   - Clean-Air Room Planner: calculates purifier units needed for shared community halls and classrooms.
   - Collective impact calculator for multi-household burning mitigation.
   - One-click notice generator for physical printing and WhatsApp broadcast.

5. **Impact (`/impact`):**
   - Two-track accountability: **Your Air** (inhaled particulate dose in µg PM2.5) vs **The City's Air** (kg CO₂e avoided).
   - Before vs After dose reduction bar charts across family members.
   - Scientific scale statement: _"One home cannot clean a city's air. What you can change is what you breathe and what is emitted nearby."_
   - Weekly action ledger.

---

## 4. Golden Test Vectors (All 10 Verified)

SmogGuard ships with a comprehensive automated test suite verifying all 10 Golden Scenarios from PRD Appendix E:

```bash
npm run test:golden
```

```text
========================================================
   SMOGGUARD GOLDEN TEST VECTOR VERIFICATION SUITE
========================================================

[G-1] AQI & Category Verification (UT-AQI)      -> PASSED
[G-2] Outdoor Windows (UT-WIN)                  -> PASSED
[G-3] Ventilation Advisor (UT-WIN)              -> PASSED
[G-4] Indoor Mass Balance Model (UT-IND)        -> PASSED
[G-5] Inhaled Dose (UT-EXP)                     -> PASSED
[G-6] Emissions Savings (UT-EMI)                -> PASSED
[G-7] Purifier Sizing (UT-PUR)                  -> PASSED
[G-8] Calibration (UT-CAL)                      -> PASSED
[G-9] Community Aggregation (UT-EMI)            -> PASSED
[G-10] Action Ranker (UT-RNK)                   -> PASSED

RESULTS: 75 PASSED, 0 FAILED
```

---

## 5. Getting Started

### Prerequisites

- Node.js 18+ (tested on Node 20 and Node 24)
- npm or yarn

### Installation

```bash
git clone <repository-url>
cd smogguard
npm install
```

### Environment Variables (Optional)

Copy `.env.example` to `.env.local` if you wish to enable live Gemini AI queries:

```bash
GEMINI_API_KEY=your_google_ai_studio_api_key
GEMINI_MODEL=gemini-2.5-flash
```

_Note: If no API key is provided, SmogGuard runs 100% deterministically using built-in templates._

### Running Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running Production Build

```bash
npm run build
npm run start
```

---

## 6. Quality Gates & Metrics

SmogGuard enforces static analysis, dependency hygiene, formatting, deterministic verification, accessibility, and coverage gates locally via `npm run verify` and in CI via [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

### Scripts

| Script                  | Purpose                                                                                                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run verify`        | Full CI gate: `tsc`, `lint`, `format:check`, `knip`, `lint:circular`, `lint:dup`, `test:coverage`, `build`                                                                   |
| `npm run lint`          | ESLint with `--max-warnings 0` (complexity `<= 10`, max lines `<= 250`, function lines `<= 60`, params `<= 4`, engine layer boundaries)                                      |
| `npm run format:check`  | Prettier formatting check across the repo                                                                                                                                    |
| `npm run knip`          | Detects unused files, exports, and dependencies                                                                                                                              |
| `npm run lint:circular` | `madge --circular --extensions ts,tsx src` circular import check                                                                                                             |
| `npm run lint:dup`      | `jscpd src` clone detection (`3%` threshold)                                                                                                                                 |
| `npm run test`          | Runs all 75 Golden Vectors (`npm run test:golden`) plus all 18 Vitest suites                                                                                                 |
| `npm run test:golden`   | Runs the 10-scenario PRD Golden Vector suite (`tests/golden-vectors.test.ts`)                                                                                                |
| `npm run test:coverage` | Runs Golden Vectors + Vitest with V8 coverage thresholds (`>= 80%` overall, `>= 95%` on `src/engines` and `src/ai`)                                                          |
| `npm run test:e2e`      | Playwright + `@axe-core/playwright` WCAG 2.1 A/AA checks across all 9 routes, dark mode, modals, setup tabs, security headers, skip-link, aria-current, and CSP verification |

### Before / After Quality Comparison

| Metric                     | Before Refactor                              | After Refactor                                                                    |
| -------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------- |
| Lint problems (`eslint`)   | 17 (`3` errors, `14` warnings)               | `0` (`eslint . --max-warnings 0`)                                                 |
| Longest file (`src/`)      | `765` lines (`src/app/(app)/setup/page.tsx`) | `248` lines (`src/ai/fallback.ts`; max `.tsx` component is `143` lines)           |
| Code duplication (`jscpd`) | Not configured                               | `0.00%` (`0` clones across `135` files / `11,499` lines)                          |
| Line coverage (V8)         | None (`0%`)                                  | `85.34%` overall · `98.42%` `src/engines` · `96.77%` `src/ai`                     |
| Automated tests            | `1` file (`66` golden-vector assertions)     | `20` files (`75` golden vectors + `81` Vitest tests + `17` Playwright/axe checks) |

---

## 7. Scientific Sources & References

- **Air Quality Standards:** Central Pollution Control Board (CPCB) National AQI Breakpoints.
- **Health Advisories:** India Ministry of Health and Family Welfare (MoHFW) & National Centre for Disease Control (NCDC).
- **Inhalation Dosimetry:** U.S. EPA Exposure Factors Handbook (2011), Table 6-1.
- **Purifier Sizing:** AHAM AC-1 (2026) Clean Air Delivery Rate (CADR) Standard.
- **Indoor Infiltration:** National Academies of Sciences, Engineering, and Medicine (NASEM) Mass Balance Guidelines.
- **Emission Factors:** The Energy and Resources Institute (TERI) Delhi Transport Study; Pandey et al. (2017); Central Electricity Authority (CEA) CO₂ Baseline Database v20.
- **Global Health Benchmarks:** World Health Organization (WHO) 2021 Global Air Quality Guidelines.
