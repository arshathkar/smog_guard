# SmogGuard: Modeling Assumptions & Seed Values (§10.4, §17)

Every numerical parameter and assumption used by SmogGuard's deterministic engines is documented below, categorized by source and confidence level.

---

## 1. Indoor Air Mass Balance Model (§7.6, Appendix C.3)

The indoor model uses a single-zone mass balance differential equation:
$$\frac{dC}{dt} = P \cdot a \cdot C_{out} - (a + k + \frac{CADR \cdot \eta}{V}) \cdot C$$

| Parameter                     | Unit            | Conservative | Central       | Optimistic  | Source / Rationale                                                        | Status                |
| ----------------------------- | --------------- | ------------ | ------------- | ----------- | ------------------------------------------------------------------------- | --------------------- |
| **Penetration ($P$)**         | fraction        | 1.00         | 0.85          | 0.80        | NASEM workshop summary; building envelope particle filtration             | Verified / Literature |
| **Deposition rate ($k$)**     | $\text{h}^{-1}$ | 0.20         | 0.30          | 0.40        | Thatcher & Layton (1995); particle settling on indoor surfaces            | Verified              |
| **Air exchange multiplier**   | -               | 1.50         | 1.00          | 0.70        | Infiltration variation across building construction types                 | Seed                  |
| **Windows open multiplier**   | factor          | $2\times$    | $3\times$     | $4\times$   | Airflow increase during window opening in natural ventilation studies     | Literature            |
| **Purifier derate ($\eta$)**  | fraction        | 0.60         | 0.80          | 0.90        | Realistic CADR delivery accounting for short-circuiting and mixed airflow | Seed                  |
| **Tightness ($a\_{closed}$)** | $\text{h}^{-1}$ | Tight: 0.35  | Average: 0.60 | Leaky: 1.20 | Indian residential construction survey averages                           | Verified              |

_Plausibility Check:_ The central set produces a closed-window, no-purifier steady-state ratio of $0.567$, aligning with the global literature mean PM2.5 infiltration factor of ~0.55 across residential buildings.

---

## 2. Inhalation Dosimetry & Breathing Rates (§7.8, Appendix C.4)

Inhaled dose is calculated as:
$$\text{Dose} (\mu\text{g}) = \sum \text{Concentration} \times \text{Inhalation Rate} \times \text{Duration}$$

Breathing rates ($\text{m}^3/\text{h}$) from the U.S. EPA Exposure Factors Handbook (2011), Table 6-1:

| Age Band           | Sleep | Sedentary | Light | Moderate | High |
| ------------------ | ----- | --------- | ----- | -------- | ---- |
| **Infant (< 1)**   | 0.19  | 0.22      | 0.35  | 0.52     | 0.68 |
| **Toddler (1–2)**  | 0.24  | 0.28      | 0.44  | 0.66     | 0.86 |
| **Child (3–5)**    | 0.28  | 0.33      | 0.52  | 0.78     | 1.02 |
| **Child (6–10)**   | 0.32  | 0.38      | 0.60  | 0.90     | 1.18 |
| **Teen (11–15)**   | 0.36  | 0.42      | 0.66  | 1.00     | 1.30 |
| **Teen (16–20)**   | 0.38  | 0.45      | 0.71  | 1.07     | 1.40 |
| **Adult (21–40)**  | 0.32  | 0.38      | 0.60  | 1.00     | 1.50 |
| **Adult (41–60)**  | 0.32  | 0.38      | 0.60  | 1.00     | 1.50 |
| **Senior (61–80)** | 0.30  | 0.36      | 0.57  | 0.95     | 1.42 |
| **Senior (81+)**   | 0.28  | 0.33      | 0.52  | 0.88     | 1.31 |

_Mask Credit Rule (FC-MASK-MINAGE):_ Certified N95-class respirators apply only to adult age groups (21+) on outdoor blocks with confirmed seal fit (default 70% reduction, range 50%–90%). No mask credit is applied to infants or young children per pediatric guidelines.

---

## 3. Emissions & Sustainable Alternatives (§7.9, Appendix C.2)

Emissions factors for North Indian urban settings:

| Category       | Item                 | Factor                | Unit                                  | Source                        |
| -------------- | -------------------- | --------------------- | ------------------------------------- | ----------------------------- |
| **Transport**  | Petrol car (solo)    | 143.9                 | $\text{g CO}_2\text{e} / \text{p-km}$ | TERI (Delhi) at 1.0 occupancy |
| **Transport**  | Diesel car (solo)    | 150.1                 | $\text{g CO}_2\text{e} / \text{p-km}$ | TERI                          |
| **Transport**  | Two-wheeler          | 41.3                  | $\text{g CO}_2\text{e} / \text{p-km}$ | TERI                          |
| **Transport**  | CNG bus              | 29.5                  | $\text{g CO}_2\text{e} / \text{p-km}$ | TERI                          |
| **Transport**  | Metro                | 25.0                  | $\text{g CO}_2\text{e} / \text{p-km}$ | DMRC Life Cycle Analysis      |
| **Biomass**    | Wood burning         | 10.5 (range 7.7–13.4) | $\text{g PM}_{2.5} / \text{kg fuel}$  | Pandey et al. (2017)          |
| **Biomass**    | Dry leaf burning     | 11.1 (range 7.7–15.5) | $\text{g PM}_{2.5} / \text{kg fuel}$  | Christian et al. (2010)       |
| **Waste**      | Municipal waste      | 10.5 (range 1.7–19.3) | $\text{g PM}_{2.5} / \text{kg fuel}$  | Indian open waste burning     |
| **Grid Power** | Indian National Grid | 0.727                 | $\text{kg CO}_2\text{e} / \text{kWh}$ | CEA CO₂ Baseline Database v20 |

---

## 4. Calibration & Fade Function (§7.5, Appendix E G-8)

When the user enters their own trusted PM2.5 monitor reading:
$$\text{scale} = \text{clamp}\left(\frac{\text{reading}}{\text{modelPM25}(t_{now})}, 0.5, 2.5\right)$$

$$ \text{weight}(i) = \begin{cases}
0 & i < t_{now} - 23 \\
1 & t_{now} - 23 \le i \le t_{now} + 24 \\
1 - \frac{i - (t_{now} + 24)}{24} & t_{now} + 24 < i \le t_{now} + 48 \\
0 & i > t_{now} + 48
\end{cases}$$
$$\text{PM2.5}_{calibrated}(i) = \text{PM2.5}_{model}(i) \times [1 + (\text{scale} - 1) \times \text{weight}(i)]$$

PM10 is intentionally unchanged to avoid distortion of coarse dust fractions.
$$
