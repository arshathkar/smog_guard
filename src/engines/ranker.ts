// @req R-005, R-009
// Action ranker (§7.11)
// score = 0.55 E + 0.25 C + 0.20 F
// Golden vectors: G-10, Appendix E

// ─── Types ──────────────────────────────────────────────────────────

type Confidence = "high" | "medium" | "low";

export interface RankInput {
  actionId: string;
  /** Exposure change as a percent (0–100). 0 for non-exposure actions. */
  exposureChangePercent: number;
  /** Does this action protect a sensitive member? */
  sensitiveMemberAffected: boolean;
  /** kg CO₂e saved per week (0 if not an emissions action) */
  kgCo2ePerWeek: number;
  /** g PM2.5 avoided per week (0 if not a burning action) */
  gPm25PerWeek: number;
  /** Effort 0–1 in steps of 0.25 */
  effort: number;
  /** Cost 0–1 in steps of 0.25 */
  cost: number;
  /** Confidence of the effect */
  confidence: Confidence;
  /** Is this action gated (e.g. walking in Poor air)? */
  gated?: boolean;
  /** Reason for gating */
  gateReason?: string;
}

export interface RankedAction {
  actionId: string;
  score: number;
  E: number;
  C: number;
  F: number;
  gated: boolean;
  gateReason?: string;
}

// ─── Constants (FC-RANK-*, C.5d) ────────────────────────────────────

const W_E = 0.55;
const W_C = 0.25;
const W_F = 0.2;

/** Exposure change that scores 1.0 */
const E_NORM = 25; // percent

/** Climate/burning amounts that score 1.0 */
const C_NORM_CO2 = 10; // kg CO₂e per week
const C_NORM_PM25 = 200; // g PM2.5 per week

/** Confidence multipliers */
const CONF_WEIGHT: Record<Confidence, number> = {
  high: 1.0,
  medium: 0.85,
  low: 0.7,
};

// ─── Engine ─────────────────────────────────────────────────────────

function computeE(input: RankInput): number {
  const conf = CONF_WEIGHT[input.confidence];
  const sensMultiplier = input.sensitiveMemberAffected ? 1.0 : 0.7;
  return Math.min(1, input.exposureChangePercent / E_NORM) * sensMultiplier * conf;
}

function computeC(input: RankInput): number {
  const conf = CONF_WEIGHT[input.confidence];
  const co2Term = Math.min(input.kgCo2ePerWeek / C_NORM_CO2, 1);
  const pm25Term = Math.min(input.gPm25PerWeek / C_NORM_PM25, 1);
  return Math.max(co2Term, pm25Term) * conf;
}

function computeF(input: RankInput): number {
  return 1 - (0.6 * input.effort + 0.4 * input.cost);
}

function computeScore(E: number, C: number, F: number): number {
  return W_E * E + W_C * C + W_F * F;
}

/** Rank a list of actions. Gated actions are sorted to the end. */
export function rankActions(inputs: RankInput[]): RankedAction[] {
  const ranked: RankedAction[] = inputs.map((input) => {
    const E = computeE(input);
    const C = computeC(input);
    const F = computeF(input);
    return {
      actionId: input.actionId,
      score: computeScore(E, C, F),
      E,
      C,
      F,
      gated: input.gated ?? false,
      gateReason: input.gateReason,
    };
  });

  // Sort: ungated first (by score descending, then actionId); gated last
  ranked.sort((a, b) => {
    if (a.gated !== b.gated) return a.gated ? 1 : -1;
    if (a.score !== b.score) return b.score - a.score;
    return a.actionId.localeCompare(b.actionId);
  });

  return ranked;
}

/** Round a score to 4 decimal places (for display/testing) */
export function roundScore(score: number): number {
  return Math.round(score * 10000) / 10000;
}

const TODAY_ACTION_TEMPLATES: readonly (Omit<RankInput, "sensitiveMemberAffected"> & {
  sensitiveBoost: boolean;
})[] = [
  {
    actionId: "indoor.seal_and_filter",
    exposureChangePercent: 40,
    sensitiveBoost: true,
    kgCo2ePerWeek: 0,
    gPm25PerWeek: 0,
    effort: 0.25,
    cost: 0,
    confidence: "medium",
  },
  {
    actionId: "routine.n95_commute",
    exposureChangePercent: 30,
    sensitiveBoost: false,
    kgCo2ePerWeek: 0,
    gPm25PerWeek: 0,
    effort: 0.25,
    cost: 0.25,
    confidence: "low",
  },
  {
    actionId: "routine.play_indoors",
    exposureChangePercent: 15,
    sensitiveBoost: true,
    kgCo2ePerWeek: 0,
    gPm25PerWeek: 0,
    effort: 0.25,
    cost: 0,
    confidence: "medium",
  },
  {
    actionId: "routine.walk_indoors",
    exposureChangePercent: 12,
    sensitiveBoost: true,
    kgCo2ePerWeek: 0,
    gPm25PerWeek: 0,
    effort: 0.5,
    cost: 0,
    confidence: "medium",
  },
  {
    actionId: "community.stop_wood_burning",
    exposureChangePercent: 0,
    sensitiveBoost: false,
    kgCo2ePerWeek: 0,
    gPm25PerWeek: 150,
    effort: 0.5,
    cost: 0.25,
    confidence: "medium",
  },
  {
    actionId: "alt.metro_3_days",
    exposureChangePercent: 0,
    sensitiveBoost: false,
    kgCo2ePerWeek: 8.6,
    gPm25PerWeek: 0,
    effort: 0.5,
    cost: 0.25,
    confidence: "high",
  },
  {
    actionId: "indoor.windows_closed_only",
    exposureChangePercent: 6,
    sensitiveBoost: true,
    kgCo2ePerWeek: 0,
    gPm25PerWeek: 0,
    effort: 0.25,
    cost: 0,
    confidence: "medium",
  },
];

/** Build the standard candidate action inputs evaluated on Today's plan. */
export function buildTodayRankInputs(isMemberSensitive: boolean): RankInput[] {
  return TODAY_ACTION_TEMPLATES.map(({ sensitiveBoost, ...rest }) => ({
    ...rest,
    sensitiveMemberAffected: sensitiveBoost ? isMemberSensitive : false,
  }));
}
