import { describe, expect, it } from "vitest";
import {
  ADVICE_SHORT,
  getActivityMaxLevel,
  getAdviceLevel,
  isActivityAllowed,
  schoolDecision,
} from "@/engines/advice";
import {
  dayMean,
  periodMean,
  simulateIndoor,
  simulateScenarioRange,
  steadyStateRatio,
} from "@/engines/indoor";
import { purifierElectricity, purifierSizing, unitsNeeded } from "@/engines/purifier";
import { findWindow, ventilationAdvisor } from "@/engines/windows";

describe("Advice levels, activity limits, and school decisions", () => {
  it("elevates advice levels for sensitive members and computes school decisions", () => {
    expect(getAdviceLevel("good", false)).toBe(0);
    expect(getAdviceLevel("satisfactory", true)).toBe(1);
    expect(getAdviceLevel("moderate", true)).toBe(2);
    expect(getAdviceLevel("severe", false)).toBe(3);
    expect(getAdviceLevel("severe", true)).toBe(4);
    expect(ADVICE_SHORT[4]).toContain("Stay indoors");

    expect(getActivityMaxLevel("strenuous")).toBe(0);
    expect(isActivityAllowed("prolonged_light", 1)).toBe(true);
    expect(isActivityAllowed("strenuous", 1)).toBe(false);

    expect(schoolDecision("essential", 4)).toBe("go_ahead");
    expect(schoolDecision("short_light", 2)).toBe("go_ahead");
    expect(schoolDecision("short_light", 3)).toBe("cut_back");
    expect(schoolDecision("short_light", 4)).toBe("indoors");
  });
});

describe("Outdoor window finder and ventilation advisor", () => {
  it("distinguishes allowed, cleaner_hours_only, and not_today window states", () => {
    const allClean = Array(24).fill(20);
    expect(
      findWindow(allClean, {
        fromHour: 6,
        toHour: 20,
        durationHours: 1,
        isSensitive: false,
        activity: "prolonged_light",
      }).state,
    ).toBe("allowed");

    const cleanerDip = Array(24).fill(350);
    cleanerDip[14] = 45;
    const partial = findWindow(cleanerDip, 6, 20, 1, false, "prolonged_light");
    expect(partial.state).toBe("cleaner_hours_only");
    expect(partial.bestHour).toBe(14);
    expect(findWindow(Array(24).fill(350), 6, 20, 1, true, "prolonged_light").state).toBe(
      "not_today",
    );
  });

  it("recommends airing only when 12-16 outdoor PM2.5 <= indoor and moderate or better", () => {
    const outdoor = Array(24).fill(200);
    const indoor = Array(24).fill(150);
    outdoor[13] = 80;
    const rec = ventilationAdvisor(outdoor, indoor);
    expect(rec.hour).toBe(13);
    expect(rec.state).toBe("recommended");

    outdoor[13] = 170;
    expect(ventilationAdvisor(outdoor, indoor).state).toBe("only_if_needed");
  });
});

describe("Purifier sizing and indoor mass-balance engine", () => {
  it("classifies too_small, partial, recommended, and smoke_grade purifier tiers", () => {
    expect(purifierSizing(80, 50).tier).toBe("too_small");
    expect(purifierSizing(150, 50).tier).toBe("partial");
    expect(purifierSizing(240, 48).tier).toBe("recommended");
    expect(purifierSizing(400, 48).tier).toBe("smoke_grade");
    expect(unitsNeeded(4.8, 240, 168)).toEqual({ units: 4, eACH: 5.71 });
    expect(purifierElectricity(40, 10)).toEqual({ kWhPerDay: 0.4, kgCO2ePerDay: 0.29 });
  });

  it("runs options-object and legacy indoor simulations plus steady-state and period mean", () => {
    const out = Array(24).fill(250);
    const optsRes = simulateIndoor(out, {
      windowOpenHours: new Set([12]),
      purifierOnHours: new Set([20, 21]),
      config: { volumeM3: 48, tightness: "average", purifierCadr: 240 },
      set: "central",
    });
    expect(optsRes).toHaveLength(24);
    expect(steadyStateRatio("tight", "central", 240, 48)).toBeLessThan(
      steadyStateRatio("leaky", "central", 0, 48),
    );
    expect(dayMean([])).toBe(0);
    expect(periodMean([10, 20, 30, 40], 1, 3)).toBe(25);
    expect(
      simulateScenarioRange(out, [], [20], {
        volumeM3: 48,
        tightness: "average",
        purifierCadr: 240,
      }).low,
    ).toBeGreaterThan(0);
  });
});
