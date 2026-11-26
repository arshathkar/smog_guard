# LinkedIn Post Captions (Without Emojis, §15.3, R-015)

_Per hackathon submission requirements, all captions below contain zero emojis and maintain professional, technical clarity._

---

## Caption A: Story-Led (Problem & Impact)

Every winter morning across North India starts with the same urgent questions: Can the children play outside today? Is it safe to open the windows? Does switching from the car to the metro make any measurable difference for our family?

To solve this, I built SmogGuard: a GenAI-powered assistant designed for families and communities navigating severe winter smog and urban air pollution.

What SmogGuard does:

- Translates atmospheric forecasts into India's CPCB National AQI categories, clearly explaining when going outside is least harmful for children, adults, and seniors.
- Models indoor air using a single-zone mass balance simulation, helping families size air purifiers and know exactly when to air rooms.
- Suggests low-emission daily routines and sustainable alternatives to driving, open burning, and wood heating with an active exposure gate.
- Quantifies direct impact across two distinct tracks: what your family breathes (inhaled particulate dose in micrograms) and what the city avoids in emissions.
- Includes a dedicated Community Mode with actionable plans, classroom purifier sizing, and automated notice drafting for housing societies and schools.

Built with Next.js, TypeScript, Tailwind CSS, and Google Gemini API.

Check out the live app and let me know your thoughts.

---

## Caption B: Architecture & AI Engineering

Building GenAI applications for critical public health domains requires strict architectural boundaries. When dealing with severe air pollution, language models must explain facts rather than invent numbers.

In SmogGuard, I implemented a strict principle: "Numbers from engines, words from AI."

Here is how the architecture works:

1. Deterministic Engines: Pure TypeScript functions handle all calculations: rolling 24-hour CPCB AQI, outdoor activity windows, single-zone indoor mass balance, AHAM purifier sizing, EPA inhalation dosimetry, and TERI emission factors. All 10 golden test vectors match reference code with 100% precision.
2. Grounded Language Layer: Google Gemini handles five specific narrative tasks: setup extraction from natural language, daily plan narration, impact explanation, cited evidence answers, and community notice generation.
3. Claims Guard (CG-1 to CG-8): A multi-stage safety pipeline catches acute respiratory distress symptoms to display immediate emergency care directives, blocks unverified medical claims, strips commercial brand names, and verifies every digit against computed facts.
4. Privacy First: 100% client-side persistence in localStorage, coordinates rounded to 10 km, and zero tracking.

Explore the source code on GitHub.

---

## Caption C: Technical Summary

Proud to introduce SmogGuard, an open-source assistant for winter smog and urban air quality management built for the hackathon.

Key Highlights:

- CPCB National AQI calculation with CAMS Open-Meteo atmospheric forecast integration and trusted home monitor calibration.
- Inhaled Dose Proxy: calculates actual inhaled PM2.5 in micrograms across daily routine blocks using EPA inhalation rates.
- AHAM AC-1 (2026) air changes per hour (eACH) purifier sizing and natural ventilation advisor.
- Sustainable Switch: quantified CO2e and PM2.5 avoidance from transit modal shifts, carpooling, and halting biomass burning.
- Google Gemini API integration with multi-provider fallback and deterministic offline templates.
- WCAG 2.2 AA compliant glassmorphic design system with verified contrast ratios and full keyboard navigation.

Live Demo: [Link]
GitHub Repository: [Link]
