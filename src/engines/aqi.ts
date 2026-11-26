// @req R-004, R-031
// CPCB National AQI — PM-based estimate
// Breakpoints: D.1 and D.3; top-segment edges (380, 510) are app conventions (A-15)
// Golden vectors: G-1, Appendix E

import type { Category } from "@/domain/schema";

// ─── Breakpoint tables ──────────────────────────────────────────────

/** PM2.5 concentration edges (µg/m³, 24-hour) */
const PM25_C = [0, 30, 60, 90, 120, 250, 380] as const;
/** PM10 concentration edges (µg/m³, 24-hour) */
const PM10_C = [0, 50, 100, 250, 350, 430, 510] as const;
/** Index edges shared by both pollutants */
const I_EDGES = [0, 50, 100, 200, 300, 400, 500] as const;

// ─── Core functions ─────────────────────────────────────────────────

/** Piecewise-linear sub-index for one pollutant */
function subIndex(c: number, edges: readonly number[]): number {
  if (c <= 0) return 0;
  for (let i = 0; i < edges.length - 1; i++) {
    if (c <= edges[i + 1]) {
      const cLo = edges[i];
      const cHi = edges[i + 1];
      const iLo = I_EDGES[i];
      const iHi = I_EDGES[i + 1];
      return iLo + ((c - cLo) * (iHi - iLo)) / (cHi - cLo);
    }
  }
  return 500; // above last edge
}

/**
 * Convert 24-hour PM2.5 concentration (µg/m³) into continuous CPCB NAQI sub-index (0–500).
 * Edge cases: returns 0 for values <= 0; saturates at 500 above 380 µg/m³.
 */
export function subIndexPM25(c: number): number {
  return subIndex(c, PM25_C);
}

/**
 * Convert 24-hour PM10 concentration (µg/m³) into continuous CPCB NAQI sub-index (0–500).
 * Edge cases: returns 0 for values <= 0; saturates at 500 above 510 µg/m³.
 */
export function subIndexPM10(c: number): number {
  return subIndex(c, PM10_C);
}

/**
 * Category from a raw (continuous) index value.
 * Boundaries: Good ≤ 50, Satisfactory ≤ 100, Moderate ≤ 200,
 * Poor ≤ 300, Very Poor ≤ 400, Severe > 400.
 * The boundary values (50, 100, …) belong to the lower category.
 */
export function categoryFromRaw(rawIndex: number): Category {
  if (rawIndex <= 50) return "good";
  if (rawIndex <= 100) return "satisfactory";
  if (rawIndex <= 200) return "moderate";
  if (rawIndex <= 300) return "poor";
  if (rawIndex <= 400) return "very_poor";
  return "severe";
}

/** Round half-up (mathematical rounding, as in the reference code) */
function roundHalfUp(n: number): number {
  return Math.floor(n + 0.5);
}

// ─── Public API ─────────────────────────────────────────────────────

export interface AqiResult {
  /** Rounded integer index for display */
  index: number;
  /** Raw continuous index (for category and testing) */
  rawIndex: number;
  category: Category;
  /** Pollutant driving the index; ties go to PM2.5 */
  dominant: "pm25" | "pm10";
  subPM25: number;
  subPM10: number;
  /** mean24 PM2.5 / 15 (WHO 2021 24-hour guideline), one decimal */
  whoMultiple: number;
}

/**
 * Compute PM-based CPCB AQI estimate from 24-hour means of PM2.5 and PM10 (in µg/m³).
 * Edge cases: ties in sub-index go to PM2.5; WHO 2021 multiple divides meanPM25 by 15 µg/m³.
 */
export function computeAqi(meanPM25: number, meanPM10: number): AqiResult {
  const s25 = subIndexPM25(meanPM25);
  const s10 = subIndexPM10(meanPM10);
  const raw = Math.max(s25, s10);
  return {
    index: roundHalfUp(raw),
    rawIndex: raw,
    category: categoryFromRaw(raw),
    dominant: s25 >= s10 ? "pm25" : "pm10",
    subPM25: s25,
    subPM10: s10,
    whoMultiple: Math.round((meanPM25 / 15) * 10) / 10,
  };
}

/**
 * Convert a single-hour PM2.5 concentration (µg/m³) to an indicative NAQI level and category.
 * Edge cases: clamps <= 0 to Good (0) and > 380 to Severe (500).
 */
export function hourlyLevel(pm25: number): { index: number; rawIndex: number; category: Category } {
  const raw = subIndexPM25(pm25);
  return { index: roundHalfUp(raw), rawIndex: raw, category: categoryFromRaw(raw) };
}

/**
 * Rolling 24-hour mean ending at `currentHourIndex`.
 * Requires at least 16 valid hours; returns null otherwise.
 */
export function mean24(values: (number | null)[], currentHourIndex: number): number | null {
  const hours: number[] = [];
  for (let i = currentHourIndex - 23; i <= currentHourIndex; i++) {
    const val = i >= 0 && i < values.length ? values[i] : null;
    if (val !== null && val !== undefined) {
      hours.push(val);
    }
  }
  if (hours.length < 16) return null;
  return hours.reduce((a, b) => a + b, 0) / hours.length;
}

/** Calendar-day mean (expects 24 hourly values). Needs ≥ 16 valid. */
export function dayMean(dayValues: (number | null)[]): number | null {
  const valid = dayValues.filter((v): v is number => v != null);
  if (valid.length < 16) return null;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

// ─── UI metadata ────────────────────────────────────────────────────

export const CATEGORY_INFO: Record<Category, { label: string; indexRange: [number, number] }> = {
  good: { label: "Good", indexRange: [0, 50] },
  satisfactory: { label: "Satisfactory", indexRange: [51, 100] },
  moderate: { label: "Moderate", indexRange: [101, 200] },
  poor: { label: "Poor", indexRange: [201, 300] },
  very_poor: { label: "Very Poor", indexRange: [301, 400] },
  severe: { label: "Severe", indexRange: [401, 500] },
};
