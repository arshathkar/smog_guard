// @req R-032, R-033
// MoHFW / NCDC health-advice matrix (D.4a-e)
// Advice levels: 0 no special precautions, 1 do less, 2 avoid prolonged/strenuous,
//                3 avoid outdoor physical exertion, 4 stay indoors and keep activity low

import type { Category } from "@/domain/schema";

// ─── Advice levels ──────────────────────────────────────────────────

export type AdviceLevel = 0 | 1 | 2 | 3 | 4;

const ADVICE_MATRIX: Record<Category, { general: AdviceLevel; sensitive: AdviceLevel }> = {
  good: { general: 0, sensitive: 0 },
  satisfactory: { general: 0, sensitive: 1 },
  moderate: { general: 1, sensitive: 2 },
  poor: { general: 3, sensitive: 3 },
  very_poor: { general: 3, sensitive: 4 },
  severe: { general: 3, sensitive: 4 },
};

/**
 * Look up MoHFW/NCDC advice level (0 = no precautions .. 4 = stay indoors) by NAQI category and sensitivity.
 * Edge cases: sensitive members receive elevated advice in satisfactory, moderate, very_poor, and severe air.
 */
export function getAdviceLevel(category: Category, isSensitive: boolean): AdviceLevel {
  const entry = ADVICE_MATRIX[category];
  return isSensitive ? entry.sensitive : entry.general;
}

// ─── Advisory text, character-for-character from D.4a ────────────────

export const ADVISORY_TEXT: Record<Category, { general: string; sensitive: string }> = {
  good: {
    general: "No special precautions",
    sensitive: "No special precautions",
  },
  satisfactory: {
    general: "No special precautions",
    sensitive: "Do less prolonged or strenuous outdoor physical exertion",
  },
  moderate: {
    general: "Do less prolonged or strenuous outdoor physical exertion",
    sensitive: "Avoid prolonged or strenuous outdoor physical exertion",
  },
  poor: {
    general: "Avoid outdoor physical exertion",
    sensitive: "Avoid outdoor physical activities",
  },
  very_poor: {
    general: "Avoid outdoor physical activities, especially during morning and late evening hours",
    sensitive: "Remain indoors and keep activity levels low",
  },
  severe: {
    general: "Avoid outdoor physical activities",
    sensitive: "Remain indoors and keep activity levels low",
  },
};

// ─── Short advice text for chips and plans (D.4b) ───────────────────

export const ADVICE_SHORT: Record<AdviceLevel, string> = {
  0: "No special precautions",
  1: "Cut back on prolonged or strenuous outdoor exertion",
  2: "Avoid prolonged or strenuous outdoor exertion",
  3: "Avoid outdoor physical exertion",
  4: "Stay indoors and keep activity low",
};

// ─── Activity classes (D.4e, seed) ──────────────────────────────────

export type ActivityClass = "strenuous" | "prolonged_light" | "short_light" | "essential";

const ACTIVITY_MAX_LEVEL: Record<ActivityClass, AdviceLevel> = {
  strenuous: 0, // running, sports, cycling hard, heavy lifting
  prolonged_light: 1, // walk > 30 min, long play
  short_light: 2, // short walk or errand, up to 30 min
  essential: 4, // school run, work commute, medical — always allowed
};

/** Is the given activity allowed at this advice level? */
export function isActivityAllowed(activity: ActivityClass, level: AdviceLevel): boolean {
  return level <= ACTIVITY_MAX_LEVEL[activity];
}

/** Maximum advice level at which the activity is still allowed */
export function getActivityMaxLevel(activity: ActivityClass): AdviceLevel {
  return ACTIVITY_MAX_LEVEL[activity];
}

// ─── School activity table (D.4f) ───────────────────────────────────

export type SchoolDecision = "go_ahead" | "cut_back" | "indoors";

export interface SchoolActivityRow {
  activity: string;
  activityClass: ActivityClass;
}

export const SCHOOL_ACTIVITIES: SchoolActivityRow[] = [
  { activity: "Outdoor assembly (up to 30 min standing)", activityClass: "short_light" },
  { activity: "Physical education", activityClass: "strenuous" },
  { activity: "Break-time play", activityClass: "prolonged_light" },
  { activity: "Sports practice", activityClass: "strenuous" },
  { activity: "Getting to and from school", activityClass: "essential" },
];

/**
 * Decision for a school activity at a given advice level.
 * Go ahead if level ≤ limit; Cut back if level = limit + 1; Indoors if level ≥ limit + 2.
 * Essential is always "go_ahead" (with care at Poor+).
 */
export function schoolDecision(activityClass: ActivityClass, level: AdviceLevel): SchoolDecision {
  const limit = ACTIVITY_MAX_LEVEL[activityClass];
  if (activityClass === "essential") return "go_ahead";
  if (level <= limit) return "go_ahead";
  if (level === limit + 1) return "cut_back";
  return "indoors";
}

// ─── Commute guidance by category (D.4f) ────────────────────────────

export const COMMUTE_GUIDANCE: Record<Category, string> = {
  good: "Walk or cycle if you like",
  satisfactory: "Walk or cycle if you like",
  moderate: "Choose shared or covered transport when you can; keep time outdoors short",
  poor: "Choose bus, metro or carpool over walking or cycling; keep time outdoors short; no mask credit for children",
  very_poor:
    "Choose bus, metro or carpool over walking or cycling; keep time outdoors short; no mask credit for children",
  severe:
    "Choose bus, metro or carpool over walking or cycling; keep time outdoors short; no mask credit for children",
};
