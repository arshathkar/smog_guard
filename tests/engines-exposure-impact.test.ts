import { describe, expect, it } from "vitest";
import {
  burningSaving,
  carpoolSaving,
  communityBurning,
  communityTransport,
  electricityCO2,
  transportSaving,
} from "@/engines/emissions";
import {
  compareMemberDose,
  computeDose,
  formatPercentDisplay,
  percentChange,
  roundRangeOutward,
  roundToNearest5,
} from "@/engines/exposure";
import { simulateIndoorAllSets } from "@/engines/indoor";
import { buildTodayRankInputs, rankActions, roundScore } from "@/engines/ranker";
import { SAMPLE_MEMBERS } from "@/data/sample-household";

const SAMPLE_BLOCKS = [
  {
    start: 0,
    end: 8,
    place: "home" as const,
    activity: "sleep" as const,
    kind: "sleep" as const,
    flexible: false,
    external: false,
  },
  {
    start: 8,
    end: 12,
    place: "school_work" as const,
    activity: "sedentary" as const,
    kind: "work" as const,
    flexible: false,
    external: false,
  },
  {
    start: 12,
    end: 14,
    place: "outdoors" as const,
    activity: "light" as const,
    kind: "walk" as const,
    flexible: false,
    external: false,
  },
];

describe("Exposure dose calculations", () => {
  it("gives respirator credit to adults 21+ while withholding mask credit for children", () => {
    const outdoorPM25 = Array(24).fill(200);
    const indoorPM25 = Array(24).fill(50);
    const child = SAMPLE_MEMBERS[0];
    const adult = { ...child, id: "adult-1", ageBand: "adult_21_40" as const };

    const childPlain = computeDose(child, SAMPLE_BLOCKS, { outdoorPM25, indoorPM25 });
    const childMasked = computeDose(child, SAMPLE_BLOCKS, {
      outdoorPM25,
      indoorPM25,
      hasRespirator: true,
      fitChecked: true,
      maskEffect: 0.7,
    });
    expect(childMasked.totalDose).toBe(childPlain.totalDose);

    const adultPlain = computeDose(adult, SAMPLE_BLOCKS, { outdoorPM25, indoorPM25 });
    const adultMasked = computeDose(adult, SAMPLE_BLOCKS, {
      outdoorPM25,
      indoorPM25,
      hasRespirator: true,
      fitChecked: true,
      maskEffect: 0.7,
    });
    expect(adultMasked.totalDose).toBeLessThan(adultPlain.totalDose);

    const sets = simulateIndoorAllSets(outdoorPM25, [], [18, 19], {
      volumeM3: 48,
      tightness: "average",
      purifierCadr: 240,
    });
    const cmp = compareMemberDose({
      member: adult,
      blocks: SAMPLE_BLOCKS,
      outdoorPM25,
      indoorBeforeCentral: outdoorPM25,
      indoorAfterSets: sets,
      hasRespirator: true,
      fitChecked: true,
    });
    expect(cmp.doseAfter).toBeLessThan(cmp.doseBefore);
  });
});

describe("Exposure rounding, emissions, and ranking", () => {
  it("formats display rounding and computes transport/burning/community emissions", () => {
    expect(percentChange(0, 100)).toBe(0);
    expect(roundToNearest5(42)).toBe(40);
    expect(roundRangeOutward(41, 49)).toEqual([40, 50]);
    expect(formatPercentDisplay(58.7, 56.3, 58.7)).toEqual({ central: 60, range: [55, 60] });
    expect(transportSaving("car", "metro", 72, { fromFuel: "petrol" }).central).toBeCloseTo(
      8.56,
      2,
    );
    expect(carpoolSaving(72, 1, 3).central).toBeCloseTo(6.91, 2);
    expect(burningSaving("wood", 3).central).toBe(31.5);
    expect(electricityCO2(40, 24, 1)).toEqual({ kWh: 0.96, kgCO2e: 0.7 });
    expect(communityBurning("wood", 2, 4, 7).central).toBe(588);
    expect(communityTransport({ central: 5, low: 4, high: 6 }, 10).central).toBe(50);
  });

  it("ranks ungated actions before gated actions descending by score", () => {
    const inputs = buildTodayRankInputs(true);
    const ranked = rankActions([
      ...inputs,
      {
        actionId: "gated.walk",
        exposureChangePercent: 50,
        sensitiveMemberAffected: true,
        kgCo2ePerWeek: 10,
        gPm25PerWeek: 0,
        effort: 0,
        cost: 0,
        confidence: "high",
        gated: true,
        gateReason: "Severe AQI",
      },
    ]);
    expect(ranked[0].actionId).toBe("indoor.seal_and_filter");
    expect(ranked[ranked.length - 1].gated).toBe(true);
    expect(roundScore(0.12345)).toBe(0.1235);
  });
});
