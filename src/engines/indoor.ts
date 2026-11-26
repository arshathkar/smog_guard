// @req R-006, R-034
// Single-zone mass-balance model for indoor air (§7.6)
// Three parameter sets: conservative, central, optimistic
// Golden vectors: G-4, Appendix E

import type { Tightness } from "@/domain/schema";

// ─── Parameters ─────────────────────────────────────────────────────

/** Air exchange rate when windows are closed (per hour) */
export const ACH_CLOSED: Record<Tightness, number> = {
  tight: 0.35,
  average: 0.60,
  leaky: 1.20,
};

export type ParameterSet = "conservative" | "central" | "optimistic";

interface SetParams {
  P: number;          // penetration fraction
  aMult: number;      // air-exchange multiplier
  k: number;          // deposition rate (per hour)
  openFactor: number; // window-open air-exchange factor
  derate: number;     // purifier real-world derate
}

export const PARAM_SETS: Record<ParameterSet, SetParams> = {
  conservative: { P: 1.00, aMult: 1.5, k: 0.2, openFactor: 2, derate: 0.6 },
  central:      { P: 0.85, aMult: 1.0, k: 0.3, openFactor: 3, derate: 0.8 },
  optimistic:   { P: 0.80, aMult: 0.7, k: 0.4, openFactor: 4, derate: 0.9 },
};

// ─── Engine ─────────────────────────────────────────────────────────

export interface IndoorConfig {
  volumeM3: number;
  tightness: Tightness;
  purifierCadr: number;   // 0 = no purifier
}

/**
 * Simulate indoor PM2.5 hour-by-hour.
 *
 * @param outdoorPM25  Hourly outdoor PM2.5 array (length N)
 * @param windowOpenHours  Which hours-of-day (0–23) have windows open
 * @param purifierOnHours  Which hours-of-day (0–23) have purifier on
 * @param config  Room configuration
 * @param set     Parameter set name
 * @returns Array of hourly mean indoor PM2.5 (same length as outdoorPM25)
 */
export function simulateIndoor(
  outdoorPM25: number[],
  windowOpenHours: ReadonlySet<number> | number[],
  purifierOnHours: ReadonlySet<number> | number[],
  config: IndoorConfig,
  set: ParameterSet,
): number[] {
  const params = PARAM_SETS[set];
  const achBase = ACH_CLOSED[config.tightness] * params.aMult;
  const winSet = windowOpenHours instanceof Set ? windowOpenHours : new Set(windowOpenHours);
  const purSet = purifierOnHours instanceof Set ? purifierOnHours : new Set(purifierOnHours);

  // Initial concentration: steady state at hour 0's conditions
  const h0 = 0 % 24;
  const a0 = winSet.has(h0) ? achBase * params.openFactor : achBase;
  const Q0 = purSet.has(h0) ? config.purifierCadr * params.derate : 0;
  const lambda0 = a0 + params.k + Q0 / config.volumeM3;
  let C = (params.P * a0 * outdoorPM25[0]) / lambda0;

  const hourlyMeans: number[] = [];

  for (let i = 0; i < outdoorPM25.length; i++) {
    const hourOfDay = i % 24;
    const isOpen = winSet.has(hourOfDay);
    const isPurOn = purSet.has(hourOfDay);

    const a = isOpen ? achBase * params.openFactor : achBase;
    const Q = isPurOn ? config.purifierCadr * params.derate : 0;
    const lambda = a + params.k + Q / config.volumeM3;
    const Css = (params.P * a * outdoorPM25[i]) / lambda;

    const expTerm = Math.exp(-lambda);
    // Mean concentration over this hour
    const mean = Css + ((C - Css) * (1 - expTerm)) / lambda;
    // End-of-hour concentration (starting point for next hour)
    C = Css + (C - Css) * expTerm;

    hourlyMeans.push(mean);
  }

  return hourlyMeans;
}

/**
 * Run the indoor model for all three parameter sets.
 * Returns { conservative, central, optimistic }, each an array of hourly means.
 */
export function simulateIndoorAllSets(
  outdoorPM25: number[],
  windowOpenHours: number[],
  purifierOnHours: number[],
  config: IndoorConfig,
): Record<ParameterSet, number[]> {
  return {
    conservative: simulateIndoor(outdoorPM25, windowOpenHours, purifierOnHours, config, "conservative"),
    central: simulateIndoor(outdoorPM25, windowOpenHours, purifierOnHours, config, "central"),
    optimistic: simulateIndoor(outdoorPM25, windowOpenHours, purifierOnHours, config, "optimistic"),
  };
}

/** Steady-state indoor/outdoor ratio for a constant outdoor concentration */
export function steadyStateRatio(
  tightness: Tightness,
  set: ParameterSet,
  purifierCadr: number = 0,
  volumeM3: number = 48,
): number {
  const params = PARAM_SETS[set];
  const a = ACH_CLOSED[tightness] * params.aMult;
  const Q = purifierCadr * params.derate;
  const lambda = a + params.k + Q / volumeM3;
  return (params.P * a) / lambda;
}

/** Day mean from an array of hourly values */
export function dayMean(hourlyValues: readonly number[]): number {
  if (hourlyValues.length === 0) return 0;
  return hourlyValues.reduce((a, b) => a + b, 0) / hourlyValues.length;
}

/** Period mean for a subset of hours [startHour, endHour) */
export function periodMean(hourlyValues: number[], startHour: number, endHour: number): number {
  const slice = hourlyValues.slice(startHour, endHour);
  if (slice.length === 0) return 0;
  return slice.reduce((a, b) => a + b, 0) / slice.length;
}

export interface ScenarioSummary {
  central: number;
  low: number;
  high: number;
  centralHourly: number[];
}

/**
 * Simulate all three parameter sets for a room scenario and return rounded daily means.
 * Uses central, conservative (low removal), and optimistic (high removal) sets.
 */
export function simulateScenarioRange(
  outdoorPM25: number[],
  windowOpenHours: number[],
  purifierOnHours: number[],
  config: IndoorConfig,
): ScenarioSummary {
  const all = simulateIndoorAllSets(outdoorPM25, windowOpenHours, purifierOnHours, config);
  return {
    central: Math.round(dayMean(all.central)),
    low: Math.round(dayMean(all.conservative)),
    high: Math.round(dayMean(all.optimistic)),
    centralHourly: all.central,
  };
}
