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

/**
 * Find the best outdoor window for an activity.
 *
 * @param hourlyPM25     24 hourly PM2.5 values for this day
 * @param fromHour       Earliest start hour (e.g. 6)
 * @param toHour         Latest end hour (e.g. 20)
 * @param durationHours  Duration in hours (e.g. 0.75 for 45 min)
 * @param isSensitive    Is the member sensitive?
 * @param activity       Activity class
 */
export function findWindow(
  hourlyPM25: number[],
  fromHour: number,
  toHour: number,
  durationHours: number,
  isSensitive: boolean,
  activity: ActivityClass,
): WindowResult {
  const durationCeil = Math.ceil(durationHours);
  const allowedHours: number[] = [];
  let leastBadHour = fromHour;
  let leastBadMean = Infinity;
  const totalSlots = toHour - fromHour - durationCeil + 1;

  for (let s = fromHour; s + durationCeil <= toHour; s++) {
    const windowValues = hourlyPM25.slice(s, s + durationCeil);
    const mean = windowValues.reduce((a, b) => a + b, 0) / windowValues.length;

    // Check if every hour in the window is allowed for this activity
    const allAllowed = windowValues.every((pm25) => {
      const raw = subIndexPM25(pm25);
      const cat = categoryFromRaw(raw);
      const level = getAdviceLevel(cat, isSensitive);
      return isActivityAllowed(activity, level);
    });

    if (allAllowed) {
      allowedHours.push(s);
    }

    if (mean < leastBadMean) {
      leastBadMean = mean;
      leastBadHour = s;
    }
  }

  // Find best allowed hour (lowest mean)
  let bestHour: number | null = null;
  let bestMean: number | null = null;
  for (const s of allowedHours) {
    const windowValues = hourlyPM25.slice(s, s + durationCeil);
    const mean = windowValues.reduce((a, b) => a + b, 0) / windowValues.length;
    if (bestMean === null || mean < bestMean) {
      bestMean = mean;
      bestHour = s;
    }
  }

  let state: WindowResult["state"];
  if (allowedHours.length >= totalSlots && totalSlots > 0) {
    state = "allowed";
  } else if (allowedHours.length > 0) {
    state = "cleaner_hours_only";
  } else {
    state = "not_today";
  }

  return {
    allowedHours,
    bestHour,
    bestMean: bestMean !== null ? Math.round(bestMean) : null,
    leastBadHour,
    leastBadMean: Math.round(leastBadMean),
    state,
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
export function ventilationAdvisor(
  hourlyPM25: number[],
  indoorPM25: number[],
): VentilationResult {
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
