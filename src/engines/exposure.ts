// @req R-036
// Inhaled-dose proxy engine (§7.8)
// Golden vectors: G-5, Appendix E

import type { AgeBand, ActivityLevel, Block, Member } from "@/domain/schema";
import { INHALATION_RATES } from "@/data/inhalation";

// ─── Types ──────────────────────────────────────────────────────────

export interface DoseConfig {
  /** Hourly outdoor PM2.5 for the day (24 values) */
  outdoorPM25: number[];
  /** Hourly indoor PM2.5 for the member's home room (24 values, raw floats) */
  indoorPM25: number[];
  /** School/office indoor-to-outdoor ratio (default 0.55 for central) */
  nonHomeRatio?: number;
  /** Mask effect (fraction removed, e.g. 0.70 for N95). Default 0 */
  maskEffect?: number;
  /** Whether the household has an N95-class respirator */
  hasRespirator?: boolean;
  /** Whether fit has been checked */
  fitChecked?: boolean;
}

export interface DoseBlock {
  start: number;
  end: number;
  place: string;
  activity: ActivityLevel;
  /** µg inhaled in this block */
  dose: number;
}

export interface DoseResult {
  /** Total µg inhaled in the day */
  totalDose: number;
  blocks: DoseBlock[];
}

// ─── Helpers ────────────────────────────────────────────────────────

/** Only adults 21+ get mask credit (FC-MASK-MINAGE) */
const MASK_ELIGIBLE_BANDS: ReadonlySet<AgeBand> = new Set([
  "adult_21_40", "adult_41_60", "senior_61_80", "senior_81_plus",
]);

function canUseMask(band: AgeBand): boolean {
  return MASK_ELIGIBLE_BANDS.has(band);
}

/** Mask credit applies only to outdoor blocks (walking, cycling, two-wheeler, auto — "open modes") */
function isOutdoorOpenBlock(block: Block): boolean {
  return block.place === "outdoors";
}

// ─── Engine ─────────────────────────────────────────────────────────

/**
 * Compute inhaled-dose proxy for a member over one day.
 * Iterates over each block, then over each hour (or fraction) within it.
 */
export function computeDose(
  member: Member,
  blocks: Block[],
  config: DoseConfig,
): DoseResult {
  const nonHomeRatio = config.nonHomeRatio ?? 0.55;
  const maskEffect = config.maskEffect ?? 0;
  const hasResp = config.hasRespirator ?? false;
  const fitOk = config.fitChecked ?? false;
  const doseBlocks: DoseBlock[] = [];

  for (const block of blocks) {
    if (block.end <= block.start) continue;

    const rate = INHALATION_RATES[member.ageBand][block.activity];
    let blockDose = 0;

    // Walk through each hour (or fraction) in the block
    let t = block.start;
    while (t < block.end) {
      const hour = Math.floor(t);
      const nextBoundary = Math.min(block.end, hour + 1);
      const fraction = nextBoundary - t;

      let concentration: number;
      if (block.place === "outdoors") {
        concentration = config.outdoorPM25[hour] ?? 0;
        // Apply mask for eligible adults on outdoor blocks
        if (hasResp && fitOk && canUseMask(member.ageBand) && isOutdoorOpenBlock(block)) {
          concentration *= 1 - maskEffect;
        }
      } else if (block.place === "home") {
        concentration = config.indoorPM25[hour] ?? 0;
      } else {
        // school_work: use non-home ratio × outdoor
        concentration = (config.outdoorPM25[hour] ?? 0) * nonHomeRatio;
      }

      blockDose += concentration * rate * fraction;
      t = nextBoundary;
    }

    doseBlocks.push({
      start: block.start,
      end: block.end,
      place: block.place,
      activity: block.activity,
      dose: Math.round(blockDose),
    });
  }

  return {
    totalDose: doseBlocks.reduce((sum, b) => sum + b.dose, 0),
    blocks: doseBlocks,
  };
}

// ─── Percent change and display formatting (§7.1) ───────────────────

/** Percent dose reduction: (before - after) / before × 100 */
export function percentChange(before: number, after: number): number {
  if (before === 0) return 0;
  return ((before - after) / before) * 100;
}

/** Round a percentage to the nearest 5 */
export function roundToNearest5(pct: number): number {
  return Math.round(pct / 5) * 5;
}

/** Round a range outward to multiples of 5: low floors, high ceils */
export function roundRangeOutward(low: number, high: number): [number, number] {
  return [Math.floor(low / 5) * 5, Math.ceil(high / 5) * 5];
}

/**
 * Format a percent change for display.
 * E.g., central 58.7, range [56.3, 58.7] → "about 60%, range 55 to 60"
 */
export function formatPercentDisplay(
  central: number,
  low: number,
  high: number,
): { central: number; range: [number, number] } {
  return {
    central: roundToNearest5(central),
    range: roundRangeOutward(low, high),
  };
}

export interface DoseComparisonInput {
  member: Member;
  blocks: Block[];
  outdoorPM25: number[];
  indoorBeforeCentral: number[];
  indoorAfterSets: {
    central: number[];
    conservative: number[];
    optimistic: number[];
  };
  hasRespirator: boolean;
  fitChecked: boolean;
}

export interface DoseComparisonResult {
  doseBefore: number;
  doseAfter: number;
  pctDisplay: { central: number; range: [number, number] };
  blocks: DoseBlock[];
}

/**
 * Compare a household member's daily inhaled PM2.5 dose before and after
 * indoor interventions and optional respirator fit.
 */
export function compareMemberDose(input: DoseComparisonInput): DoseComparisonResult {
  const { member, blocks, outdoorPM25, indoorBeforeCentral, indoorAfterSets, hasRespirator, fitChecked } = input;
  const doseBefore = computeDose(member, blocks, {
    outdoorPM25,
    indoorPM25: indoorBeforeCentral,
    nonHomeRatio: 0.55,
  });

  const doseAfterCentral = computeDose(member, blocks, {
    outdoorPM25,
    indoorPM25: indoorAfterSets.central,
    nonHomeRatio: 0.55,
    maskEffect: 0.7,
    hasRespirator,
    fitChecked,
  });

  const doseAfterCons = computeDose(member, blocks, {
    outdoorPM25,
    indoorPM25: indoorAfterSets.conservative,
    nonHomeRatio: 0.65,
    maskEffect: 0.5,
    hasRespirator,
    fitChecked,
  });

  const doseAfterOpt = computeDose(member, blocks, {
    outdoorPM25,
    indoorPM25: indoorAfterSets.optimistic,
    nonHomeRatio: 0.45,
    maskEffect: 0.85,
    hasRespirator,
    fitChecked,
  });

  const pctCentral = percentChange(doseBefore.totalDose, doseAfterCentral.totalDose);
  const pctLow = percentChange(doseBefore.totalDose, doseAfterCons.totalDose);
  const pctHigh = percentChange(doseBefore.totalDose, doseAfterOpt.totalDose);

  return {
    doseBefore: doseBefore.totalDose,
    doseAfter: doseAfterCentral.totalDose,
    pctDisplay: formatPercentDisplay(pctCentral, pctLow, pctHigh),
    blocks: doseAfterCentral.blocks,
  };
}
