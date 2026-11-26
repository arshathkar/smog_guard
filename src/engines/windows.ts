// @req R-032, R-033
// Outdoor window finder and ventilation advisor (§7.4, §7.5)
// Golden vectors: G-2, G-3, Appendix E

import { subIndexPM25, categoryFromRaw } from "@/engines/aqi";
import { getAdviceLevel, isActivityAllowed, type ActivityClass } from "@/engines/advice";
import type { Category } from "@/domain/schema";

// ─── Window finder ──────────────────────────────────────────────────

export interface WindowResult {
  /** All start hours that pass the activity/advice check */
  allowedHours: number[];
  /** Allowed start hour with the lowest mean PM2.5 (null if none) */
  bestHour: number | null;
  /** Mean PM2.5 at the best hour */
  bestMean: number | null;
  /** Start hour with the lowest mean overall (for "cleanest hour" note) */
  leastBadHour: number;
  /** Mean PM2.5 at the least-bad hour */
  leastBadMean: number;
  /** Summary state */
  state: "allowed" | "cleaner_hours_only" | "not_today";
}

export interface FindWindowOptions {
  fromHour: number;
  toHour: number;
  durationHours: number;
  isSensitive: boolean;
  activity: ActivityClass;
}

type LegacyWindowTail = [
  toHour: number,
  durationHours: number,
  isSensitive: boolean,
  activity: ActivityClass,
];

function evaluateWindowSlot(
  values: number[],
  isSensitive: boolean,
  activity: ActivityClass,
): { mean: number; allowed: boolean } {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const allowed = values.every((pm25) => {
    const cat = categoryFromRaw(subIndexPM25(pm25));
    return isActivityAllowed(activity, getAdviceLevel(cat, isSensitive));
  });
  return { mean, allowed };
}

function deriveWindowState(allowedCount: number, totalSlots: number): WindowResult["state"] {
  if (allowedCount >= totalSlots && totalSlots > 0) return "allowed";
  if (allowedCount > 0) return "cleaner_hours_only";
  return "not_today";
}

function resolveWindowOpts(
  fromOrOptions: number | FindWindowOptions,
  legacy: LegacyWindowTail | [],
): FindWindowOptions {
  if (typeof fromOrOptions === "object") return fromOrOptions;
  return {
    fromHour: fromOrOptions,
    toHour: legacy[0] ?? 20,
    durationHours: legacy[1] ?? 1,
    isSensitive: legacy[2] ?? false,
    activity: legacy[3] ?? "prolonged_light",
  };
}

/**
 * Find the best outdoor activity window from 24 hourly PM2.5 concentrations (µg/m³).
 * Units: hours in [0..24], fractional durations rounded up via `Math.ceil`.
 * Edge cases: sets `bestHour = null` and falls back to `leastBadHour` when no slot meets allowed thresholds.
 */
export function findWindow(
  hourlyPM25: number[],
  fromOrOptions: number | FindWindowOptions,
  ...legacy: LegacyWindowTail | []
): WindowResult {
  const opts = resolveWindowOpts(fromOrOptions, legacy);
  const durationCeil = Math.ceil(opts.durationHours);
  const allowedHours: number[] = [];
  let leastBadHour = opts.fromHour;
  let leastBadMean = Infinity;
  let bestHour: number | null = null;
  let bestMean: number | null = null;
  const totalSlots = opts.toHour - opts.fromHour - durationCeil + 1;

  for (let s = opts.fromHour; s + durationCeil <= opts.toHour; s++) {
    const slot = evaluateWindowSlot(
      hourlyPM25.slice(s, s + durationCeil),
      opts.isSensitive,
      opts.activity,
    );
    if (slot.allowed) {
      allowedHours.push(s);
      if (bestMean === null || slot.mean < bestMean) {
        bestMean = slot.mean;
        bestHour = s;
      }
    }
    if (slot.mean < leastBadMean) {
      leastBadMean = slot.mean;
      leastBadHour = s;
    }
  }

  return {
    allowedHours,
    bestHour,
    bestMean: bestMean !== null ? Math.round(bestMean) : null,
    leastBadHour,
    leastBadMean: Math.round(leastBadMean),
    state: deriveWindowState(allowedHours.length, totalSlots),
  };
}

// ─── Ventilation advisor ────────────────────────────────────────────

export interface VentilationResult {
  /** Best hour in the 12–16 window */
  hour: number;
  outdoorPM25: number;
  indoorEstimate: number;
  outdoorCategory: Category;
  /** "recommended" if outdoor ≤ indoor AND outdoor category is Moderate or better */
  state: "recommended" | "only_if_needed";
}

/**
 * Ventilation advisor: should you air the room between 12:00 and 16:00?
 *
 * @param hourlyPM25   Today's 24 outdoor PM2.5 values
 * @param indoorPM25   Today's 24 indoor PM2.5 values (central set)
 */
export function ventilationAdvisor(hourlyPM25: number[], indoorPM25: number[]): VentilationResult {
  // Find the lowest-PM2.5 hour between 12 and 15 (12:00 to 15:59)
  let bestHour = 12;
  let bestPM25 = hourlyPM25[12];

  for (let h = 13; h <= 15; h++) {
    if (hourlyPM25[h] < bestPM25) {
      bestPM25 = hourlyPM25[h];
      bestHour = h;
    }
  }

  const raw = subIndexPM25(bestPM25);
  const cat = categoryFromRaw(raw);
  const isModerateOrBetter = cat === "good" || cat === "satisfactory" || cat === "moderate";
  const outdoorBelowIndoor = bestPM25 <= indoorPM25[bestHour];

  return {
    hour: bestHour,
    outdoorPM25: bestPM25,
    indoorEstimate: Math.round(indoorPM25[bestHour] * 10) / 10,
    outdoorCategory: cat,
    state: isModerateOrBetter && outdoorBelowIndoor ? "recommended" : "only_if_needed",
  };
}
