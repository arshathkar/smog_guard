// @req R-037
// Factor tables — Appendix C of the PRD
// Every number an engine uses that is not a user input

export type Factor = {
  id: string;
  name: string;
  value: number;
  low: number;
  high: number;
  unit: string;
  source: string;
  status: "verified" | "secondary" | "seed";
  confidence: "high" | "medium" | "low";
  note: string;
};

export const FACTORS: Factor[] = [
  // C.1 Index and data-handling constants
  { id: "FC-WHO-PM25-24H", name: "WHO 2021 guideline, PM2.5, 24-hour", value: 15, low: 15, high: 15, unit: "µg/m³", source: "S-03", status: "secondary", confidence: "high", note: "Used for the times-the-guideline figure" },
  { id: "FC-WHO-PM10-24H", name: "WHO 2021 guideline, PM10, 24-hour", value: 45, low: 45, high: 45, unit: "µg/m³", source: "S-03", status: "secondary", confidence: "high", note: "Reference only" },
  { id: "FC-AQI-TOP", name: "Index above the last edge", value: 500, low: 500, high: 500, unit: "index", source: "", status: "seed", confidence: "high", note: "Published table is open-ended at the top" },
  { id: "FC-AQI-MINHRS", name: "Valid hours needed for a 24-hour mean", value: 16, low: 16, high: 16, unit: "hours", source: "S-02", status: "seed", confidence: "medium", note: "CPCB rule: at least 16 hours of data" },
  { id: "FC-DATA-GAP", name: "Longest gap that is interpolated", value: 3, low: 3, high: 3, unit: "hours", source: "", status: "seed", confidence: "high", note: "Longer gaps stay empty" },

  // C.2 Open burning: PM2.5 emission factors (g/kg)
  { id: "FC-BURN-WOOD", name: "Wood (night fires, heating, cooking)", value: 10.5, low: 7.7, high: 13.4, unit: "g/kg", source: "S-13", status: "verified", confidence: "medium", note: "Field measurements on household stoves in India; proxy for open fires" },
  { id: "FC-BURN-RESIDUE", name: "Agricultural residue", value: 11.1, low: 7.7, high: 15.5, unit: "g/kg", source: "S-13", status: "verified", confidence: "medium", note: "Same study" },
  { id: "FC-BURN-DUNG", name: "Dung cakes", value: 22.6, low: 14.9, high: 32.9, unit: "g/kg", source: "S-13", status: "verified", confidence: "medium", note: "Same study" },
  { id: "FC-BURN-LEAVES", name: "Dry leaves and garden waste", value: 11.1, low: 7.7, high: 15.5, unit: "g/kg", source: "S-13", status: "seed", confidence: "low", note: "No leaf-specific factor; residue value as proxy" },
  { id: "FC-BURN-BONFIRE", name: "Wood in an open bonfire", value: 10.5, low: 7.7, high: 13.4, unit: "g/kg", source: "S-13", status: "seed", confidence: "low", note: "Open combustion differs from a stove" },
  { id: "FC-BURN-GARBAGE", name: "Mixed household waste", value: 10.5, low: 1.7, high: 19.3, unit: "g/kg", source: "S-14", status: "verified", confidence: "low", note: "Study in central Mexico; ±8.8 used as range" },

  // C.3 Transport: climate emissions per passenger-km
  { id: "FC-TR-METRO", name: "Metro", value: 24.91, low: 20.73, high: 29.29, unit: "g CO₂/passenger-km", source: "S-12", status: "verified", confidence: "high", note: "Midpoint of the source range" },
  { id: "FC-TR-BUS-CNG", name: "CNG bus", value: 29.48, low: 29.48, high: 29.48, unit: "g CO₂/passenger-km", source: "S-12", status: "verified", confidence: "high", note: "" },
  { id: "FC-TR-CAR-PETROL", name: "Petrol car", value: 89.93, low: 89.93, high: 89.93, unit: "g CO₂/passenger-km", source: "S-12", status: "verified", confidence: "high", note: "Per passenger at 1.6 occupants" },
  { id: "FC-TR-CAR-DIESEL", name: "Diesel car", value: 93.85, low: 93.85, high: 93.85, unit: "g CO₂/passenger-km", source: "S-12", status: "verified", confidence: "high", note: "" },
  { id: "FC-TR-CAR-CNG", name: "CNG car", value: 71.47, low: 71.47, high: 71.47, unit: "g CO₂/passenger-km", source: "S-12", status: "verified", confidence: "high", note: "" },
  { id: "FC-TR-CAB-CNG", name: "CNG cab", value: 98.58, low: 98.58, high: 98.58, unit: "g CO₂/passenger-km", source: "S-12", status: "verified", confidence: "high", note: "" },
  { id: "FC-TR-AUTO-CNG", name: "CNG auto-rickshaw", value: 64.10, low: 64.10, high: 64.10, unit: "g CO₂/passenger-km", source: "S-12", status: "verified", confidence: "high", note: "" },
  { id: "FC-TR-TWO-WHEELER", name: "Two-wheeler", value: 41.29, low: 41.29, high: 41.29, unit: "g CO₂/passenger-km", source: "S-12", status: "verified", confidence: "high", note: "" },
  { id: "FC-TR-WALK-CYCLE", name: "Walking or cycling", value: 0, low: 0, high: 0, unit: "g CO₂/passenger-km", source: "", status: "seed", confidence: "high", note: "No tailpipe emissions; paired with exposure gate" },

  // C.3b Occupancy
  { id: "FC-OCC-CAR", name: "Car occupancy", value: 1.6, low: 1.6, high: 1.6, unit: "persons", source: "S-12", status: "verified", confidence: "high", note: "Stated with the study's car factors" },
  { id: "FC-OCC-CAB", name: "Cab occupancy", value: 1.16, low: 1.16, high: 1.16, unit: "persons", source: "S-12", status: "seed", confidence: "medium", note: "Planning value" },
  { id: "FC-OCC-AUTO", name: "Auto-rickshaw occupancy", value: 1.4, low: 1.4, high: 1.4, unit: "persons", source: "S-12", status: "seed", confidence: "medium", note: "Planning value" },
  { id: "FC-OCC-TWO-WHEELER", name: "Two-wheeler occupancy", value: 1.0, low: 1.0, high: 1.0, unit: "persons", source: "", status: "seed", confidence: "medium", note: "One rider; user can enter more" },

  // C.5a Indoor air model parameters
  { id: "FC-IND-ACH-TIGHT", name: "Closed-window air exchange, tight home", value: 0.35, low: 0.35, high: 0.35, unit: "per hour", source: "", status: "seed", confidence: "low", note: "Planning value" },
  { id: "FC-IND-ACH-AVG", name: "Closed-window air exchange, average home", value: 0.60, low: 0.60, high: 0.60, unit: "per hour", source: "", status: "seed", confidence: "low", note: "Planning value" },
  { id: "FC-IND-ACH-LEAKY", name: "Closed-window air exchange, leaky home", value: 1.20, low: 1.20, high: 1.20, unit: "per hour", source: "", status: "seed", confidence: "low", note: "Planning value" },
  { id: "FC-IND-P-LOW", name: "Penetration, conservative", value: 1.00, low: 1.00, high: 1.00, unit: "fraction", source: "", status: "seed", confidence: "low", note: "Conservative (worst case)" },
  { id: "FC-IND-P-MID", name: "Penetration, central", value: 0.85, low: 0.85, high: 0.85, unit: "fraction", source: "", status: "seed", confidence: "low", note: "Central estimate" },
  { id: "FC-IND-P-HIGH", name: "Penetration, optimistic", value: 0.80, low: 0.80, high: 0.80, unit: "fraction", source: "", status: "seed", confidence: "low", note: "Optimistic (best case)" },
  { id: "FC-IND-AMULT-LOW", name: "Air-exchange multiplier, optimistic", value: 0.7, low: 0.7, high: 0.7, unit: "factor", source: "", status: "seed", confidence: "low", note: "Optimistic" },
  { id: "FC-IND-AMULT-MID", name: "Air-exchange multiplier, central", value: 1.0, low: 1.0, high: 1.0, unit: "factor", source: "", status: "seed", confidence: "low", note: "Central" },
  { id: "FC-IND-AMULT-HIGH", name: "Air-exchange multiplier, conservative", value: 1.5, low: 1.5, high: 1.5, unit: "factor", source: "", status: "seed", confidence: "low", note: "Conservative" },
  { id: "FC-IND-K-LOW", name: "Deposition rate, conservative", value: 0.2, low: 0.2, high: 0.2, unit: "per hour", source: "", status: "seed", confidence: "low", note: "Conservative" },
  { id: "FC-IND-K-MID", name: "Deposition rate, central", value: 0.3, low: 0.3, high: 0.3, unit: "per hour", source: "", status: "seed", confidence: "low", note: "Central" },
  { id: "FC-IND-K-HIGH", name: "Deposition rate, optimistic", value: 0.4, low: 0.4, high: 0.4, unit: "per hour", source: "", status: "seed", confidence: "low", note: "Optimistic" },
  { id: "FC-IND-OPEN", name: "Air exchange with windows open, times closed", value: 3, low: 2, high: 4, unit: "factor", source: "S-05", status: "seed", confidence: "low", note: "Literature: two to four times" },
  { id: "FC-IND-DERATE-LOW", name: "Purifier derate, conservative", value: 0.6, low: 0.6, high: 0.6, unit: "fraction", source: "", status: "seed", confidence: "low", note: "Conservative" },
  { id: "FC-IND-DERATE-MID", name: "Purifier derate, central", value: 0.8, low: 0.8, high: 0.8, unit: "fraction", source: "", status: "seed", confidence: "low", note: "Central" },
  { id: "FC-IND-DERATE-HIGH", name: "Purifier derate, optimistic", value: 0.9, low: 0.9, high: 0.9, unit: "fraction", source: "", status: "seed", confidence: "low", note: "Optimistic" },

  // C.5b Purifier sizing
  { id: "FC-PUR-EACH-REC", name: "Recommended effective air changes", value: 4.8, low: 4.8, high: 4.8, unit: "per hour", source: "S-04", status: "verified", confidence: "high", note: "AHAM paper calculates 4.816, rounds to 4.8" },
  { id: "FC-PUR-EACH-SMOKE", name: "Smoke-grade effective air changes", value: 7.5, low: 7.5, high: 7.5, unit: "per hour", source: "S-04", status: "verified", confidence: "high", note: "AHAM wildfire smoke level" },
  { id: "FC-PUR-EACH-PARTIAL", name: "Lower bound of partial", value: 2.0, low: 2.0, high: 2.0, unit: "per hour", source: "", status: "seed", confidence: "low", note: "App convention" },
  { id: "FC-PUR-WATTS", name: "Assumed purifier power", value: 40, low: 40, high: 40, unit: "W", source: "", status: "seed", confidence: "low", note: "User can enter real figure" },
  { id: "FC-HEATER-WATTS", name: "Example heater power", value: 1500, low: 1500, high: 1500, unit: "W", source: "", status: "seed", confidence: "low", note: "Used for comparison card only" },

  // C.5c Exposure and masks
  { id: "FC-EXP-NONHOME", name: "School/office indoor-to-outdoor ratio", value: 0.55, low: 0.40, high: 0.80, unit: "ratio", source: "S-05", status: "seed", confidence: "low", note: "Central echoes literature mean for homes" },
  { id: "FC-MASK-N95", name: "Respirator effect on outdoor block", value: 0.70, low: 0.50, high: 0.90, unit: "fraction", source: "S-07", status: "seed", confidence: "low", note: "Informed by fit-test leakage (~9% N95)" },

  // C.5d Ranker and display
  { id: "FC-RANK-W-EXP", name: "Ranker weight: exposure", value: 0.55, low: 0.55, high: 0.55, unit: "weight", source: "", status: "seed", confidence: "medium", note: "score = 0.55E + 0.25C + 0.20F" },
  { id: "FC-RANK-W-CLI", name: "Ranker weight: climate", value: 0.25, low: 0.25, high: 0.25, unit: "weight", source: "", status: "seed", confidence: "medium", note: "" },
  { id: "FC-RANK-W-EASE", name: "Ranker weight: ease", value: 0.20, low: 0.20, high: 0.20, unit: "weight", source: "", status: "seed", confidence: "medium", note: "" },
  { id: "FC-RANK-E-NORM", name: "Exposure change that scores 1", value: 25, low: 25, high: 25, unit: "percent", source: "", status: "seed", confidence: "medium", note: "" },
  { id: "FC-RANK-C-NORM-CO2", name: "Climate amount that scores 1 (CO₂)", value: 10, low: 10, high: 10, unit: "kg CO₂e/week", source: "", status: "seed", confidence: "medium", note: "" },
  { id: "FC-RANK-C-NORM-PM25", name: "Climate amount that scores 1 (PM2.5)", value: 200, low: 200, high: 200, unit: "g PM2.5/week", source: "", status: "seed", confidence: "medium", note: "" },
  { id: "FC-RANK-CONF-HIGH", name: "Confidence weight: high", value: 1.0, low: 1.0, high: 1.0, unit: "weight", source: "", status: "seed", confidence: "medium", note: "" },
  { id: "FC-RANK-CONF-MED", name: "Confidence weight: medium", value: 0.85, low: 0.85, high: 0.85, unit: "weight", source: "", status: "seed", confidence: "medium", note: "" },
  { id: "FC-RANK-CONF-LOW", name: "Confidence weight: low", value: 0.7, low: 0.7, high: 0.7, unit: "weight", source: "", status: "seed", confidence: "medium", note: "" },

  // C.5e Electricity
  { id: "FC-GRID-CO2", name: "Grid carbon intensity", value: 0.727, low: 0.727, high: 0.727, unit: "kg CO₂/kWh", source: "S-15", status: "secondary", confidence: "medium", note: "CEA CO₂ baseline database v20, FY 2023-24" },

  // Calibration
  { id: "FC-CAL-OUT-LOW", name: "Outdoor calibration clamp, low", value: 0.5, low: 0.5, high: 0.5, unit: "ratio", source: "", status: "seed", confidence: "medium", note: "" },
  { id: "FC-CAL-OUT-HIGH", name: "Outdoor calibration clamp, high", value: 2.5, low: 2.5, high: 2.5, unit: "ratio", source: "", status: "seed", confidence: "medium", note: "" },
  { id: "FC-CAL-IN-LOW", name: "Indoor calibration clamp, low", value: 0.5, low: 0.5, high: 0.5, unit: "ratio", source: "", status: "seed", confidence: "medium", note: "" },
  { id: "FC-CAL-IN-HIGH", name: "Indoor calibration clamp, high", value: 2.0, low: 2.0, high: 2.0, unit: "ratio", source: "", status: "seed", confidence: "medium", note: "" },
];

export function findFactor(id: string): Factor | undefined {
  return FACTORS.find((f) => f.id === id);
}
