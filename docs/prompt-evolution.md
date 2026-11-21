# SmogGuard: Prompt Architecture Evolution (§6.9)

This document records the architectural progression of SmogGuard's prompt engineering and LLM safety pipeline across the development milestones.

---

## Evolution Timeline

| Stage | Version ID | Architecture Change | Failure / Risk It Resolves | Evidence Captured |
|---|---|---|---|---|
| **v1: General Assistant** | `ask@v0.1` | Single general-purpose system prompt instructed to "help families with air pollution and health". | Model hallucinated synthetic AQI numbers, gave unlicensed medical dosages (prescribing antihistamines/inhalers), and recommended specific commercial air purifier brands. | Hallucinated AQI values drifting from CPCB breakpoints; brand recommendations for Dyson/Philips. |
| **v2: Task Decomposition** | `ask@v0.2`, `plan@v0.1` | Split single assistant into 5 discrete task prompts: `profile_extract`, `plan_narrate`, `impact_explain`, `ask`, and `community_notice`. | Eliminated cross-task confusion and reduced token usage by scoping tasks specifically. | Prompt lengths reduced by 60%; distinct JSON schemas per feature. |
| **v3: Strict JSON Output** | `*@v0.3` | Enforced strict JSON response format (`responseMimeType: "application/json"`) with Zod schema validation on return. | Malformed markdown fences or extra chatty text broke UI components. | 100% schema parse success in client runtime. |
| **v4: Grounded Facts & Placeholders** | `plan_narrate@v1`, `impact_explain@v1` | **"Numbers from engines, words from AI."** Model is strictly forbidden from generating any raw digits. It must use template placeholders `{{aqi}}`, `{{who_x}}`, `{{your_air}}`, and `{{city_track}}` supplied in a verified facts block. | Model-generated number drift completely eliminated. A regex digit scanner rejects any unauthorized numbers. | Corpus test `AI-NUM`: 0 ungrounded digits in narrative outputs. |
| **v5: Evidence Grounding & Citations** | `ask@v1` | Grounded the `ask` task in a curated library of 30 peer-reviewed evidence cards (`[B-01]` to `[B-30]`). Every factual assertion must cite `[B-xx]`. | Hallucinated or speculative claims replaced with verifiable scientific literature. | Citation integrity test `AI-GRD`: 100% of cited cards present in supplied set. |
| **v6: Claims Guard & Command Protocol** | `all@v1` | Implemented Claims Guard (CG-1 to CG-8) and the Command Protocol (`ops[]` with human-in-the-loop preview). | Caught acute respiratory distress phrases (CG-1) to trigger immediate emergency medical directives; stopped all medicine recommendations (CG-2). | 20 emergency corpus phrases intercepted with 0 model latency; safe operation preview with Undo. |

---

## The Six Guard Rules (CG-1 to CG-8)

1. **CG-1 Emergency Detection:** Catch distress phrases ("chest pain", "cannot breathe", "दम घुट रहा", "seene mein dard"). Immediate bypass to emergency medical advice.
2. **CG-2 Medical Advice Guard:** Catch diagnosis requests, medicine words, and dosages. Directs user to consult a doctor.
3. **CG-3 Markup Sanitization:** Strips external links, image tags, HTML, and markdown links to prevent prompt-injection exfiltration.
4. **CG-4 Commercial Neutrality:** Rejects brand names (Dyson, Philips, Xiaomi, Coway, etc.) and currency prices (`₹`, `Rs.`).
5. **CG-5 Absolute Claims Guard:** Blocks deceptive marketing terms ("completely safe", "100% safe", "cures", "eliminates all", "cigarettes a day").
6. **CG-6 Numeric Verification:** Post-generation digit scanner ensures every number corresponds to engine output.
