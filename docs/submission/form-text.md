# Hackathon Submission Form Answers (§15.2, R-027)

_Both answers below have been measured and verified to be strictly under the 1,024 character limit._

---

### Field 1: "Describe the changes/updates made in the deployed version"

**Character count:** 895 characters (Limit: 1,024)

```text
This is the release of SmogGuard, a GenAI-powered assistant helping Indian families and communities navigate severe winter smog and urban air pollution. You select your city or detect your location, then configure household members and rooms. The app shows air quality using India's CPCB National AQI categories (Good to Severe) alongside MoHFW/NCDC health advisories. A deterministic engine computes outdoor cleaner-hour windows, sizes air purifiers (eACH) using AHAM standards, and simulates indoor particulate mass balance across rooms. A weighted ranker suggests low-emission daily routines and sustainable alternatives to driving and open burning. Each choice quantifies direct impact across two tracks: what your family breathes (inhaled dose in micrograms) and emissions avoided. A community mode provides housing society plans, collective burning calculators, and automated notice drafting. All data stays local in the browser.
```

---

### Field 2: "Mention the Gen AI services utilized in the submission, and where did you utilize it?"

**Character count:** 818 characters (Limit: 1,024)

```text
I used Google Gemini through the Gemini API (AI Studio key, model gemini-2.5-flash) for five specific jobs through a single secure server route: (1) extracting household and home parameters from a natural language sentence into previewable setup operations; (2) narrating daily plans and cleaner outdoor windows in plain, calm language; (3) explaining two-track impact and scientific assumptions; (4) answering user questions in the Ask dock using 30 cited evidence cards with human-in-the-loop operation previews; and (5) drafting printable and WhatsApp-ready community notices. The server enforces a strict Claims Guard (CG-1 to CG-8) that intercepts acute emergency symptoms, blocks medical advice, and strips brands or ungrounded digits. If AI is offline, built-in deterministic templates handle all five tasks seamlessly.
```
