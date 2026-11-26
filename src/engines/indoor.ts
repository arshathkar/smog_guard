// @req R-006, R-034
// Single-zone mass-balance model for indoor air (§7.6)
// Three parameter sets: conservative, central, optimistic
// Golden vectors: G-4, Appendix E

import type { Tightness } from "@/domain/schema";

// ─── Parameters ─────────────────────────────────────────────────────

/** Air exchange rate when windows are closed (per hour) */
const ACH_CLOSED: Record<Tightness, number> = {
  tight: 0.35,
  average: 0.6,
  leaky: 1.2,
};

export type ParameterSet = "conservative" | "central" | "optimistic";

interface SetParams {
  P: number; // penetration fraction
  aMult: number; // air-exchange multiplier
  k: number; // deposition rate (per hour)
  openFactor: number; // window-open air-exchange factor
  derate: number; // purifier real-world derate
}

const PARAM_SETS: Record<ParameterSet, SetParams> = {
  conservative: { P: 1.0, aMult: 1.5, k: 0.2, openFactor: 2, derate: 0.6 },
  central: { P: 0.85, aMult: 1.0, k: 0.3, openFactor: 3, derate: 0.8 },
  optimistic: { P: 0.8, aMult: 0.7, k: 0.4, openFactor: 4, derate: 0.9 },
};

// ─── Engine ─────────────────────────────────────────────────────────

export interface IndoorConfig {
  volumeM3: number;
  tightness: Tightness;
  purifierCadr: number; // 0 = no purifier
}

export interface SimulateIndoorOptions {
  windowOpenHours: ReadonlySet<number> | number[];
  purifierOnHours: ReadonlySet<number> | number[];
  config: IndoorConfig;
  set: ParameterSet;
}

type SimulateLegacyTail = [
  purifierOnHours: ReadonlySet<number> | number[],
  config: IndoorConfig,
  set: ParameterSet,
];

interface HourlyModelCtx {
  winSet: ReadonlySet<number>;
  purSet: ReadonlySet<number>;
  config: IndoorConfig;
  params: SetParams;
}

function normalizeSimulateInputs(
  optionsOrWindows: SimulateIndoorOptions | ReadonlySet<number> | number[],
  legacyArgs: SimulateLegacyTail | [],
): HourlyModelCtx {
  if ("windowOpenHours" in optionsOrWindows) {
    const { windowOpenHours, purifierOnHours, config, set } = optionsOrWindows;
    return {
      winSet: windowOpenHours instanceof Set ? windowOpenHours : new Set(windowOpenHours),
      purSet: purifierOnHours instanceof Set ? purifierOnHours : new Set(purifierOnHours),
      config,
      params: PARAM_SETS[set],
    };
  }
  const purHours = legacyArgs[0] ?? [];
  const config = legacyArgs[1] ?? { volumeM3: 48, tightness: "average", purifierCadr: 0 };
  const set: ParameterSet = legacyArgs[2] ?? "central";
  return {
    winSet: optionsOrWindows instanceof Set ? optionsOrWindows : new Set(optionsOrWindows),
    purSet: purHours instanceof Set ? purHours : new Set(purHours),
    config,
    params: PARAM_SETS[set],
  };
}

function computeHourSteadyState(
  outdoorValue: number,
  hourOfDay: number,
  ctx: HourlyModelCtx,
): { css: number; lambda: number } {
  const { winSet, purSet, config, params } = ctx;
  const achBase = ACH_CLOSED[config.tightness] * params.aMult;
  const a = winSet.has(hourOfDay) ? achBase * params.openFactor : achBase;
  const q = purSet.has(hourOfDay) ? config.purifierCadr * params.derate : 0;
  const lambda = a + params.k + q / config.volumeM3;
  return { css: (params.P * a * outdoorValue) / lambda, lambda };
}

/**
 * Simulate indoor PM2.5 hour-by-hour using a single-zone mass-balance differential model.
 * Units: PM2.5 in µg/m³, room volume in m³, CADR in m³/h.
 */
export function simulateIndoor(
  outdoorPM25: number[],
  optionsOrWindows: SimulateIndoorOptions | ReadonlySet<number> | number[],
  ...legacyArgs: SimulateLegacyTail | []
): number[] {
  const ctx = normalizeSimulateInputs(optionsOrWindows, legacyArgs);
  const initial = computeHourSteadyState(outdoorPM25[0] ?? 0, 0, ctx);
  let concentration = initial.css;
  const hourlyMeans: number[] = [];

  for (let i = 0; i < outdoorPM25.length; i++) {
    const { css, lambda } = computeHourSteadyState(outdoorPM25[i], i % 24, ctx);
    const expTerm = Math.exp(-lambda);
    hourlyMeans.push(css + ((concentration - css) * (1 - expTerm)) / lambda);
    concentration = css + (concentration - css) * expTerm;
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
    conservative: simulateIndoor(
      outdoorPM25,
      windowOpenHours,
      purifierOnHours,
      config,
      "conservative",
    ),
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
