import { describe, expect, it } from "vitest";
import { ActionSchema, ACTIONS, findAction } from "@/data/actions";
import { EvidenceCardSchema, evidenceCards } from "@/data/evidence";
import { FACTORS, FactorSchema, findFactor } from "@/data/factors";
import {
  SAMPLE_CLOCK_UTC,
  SAMPLE_TIMEZONE,
  getSamplePM10Flat,
  getSamplePM25Flat,
} from "@/data/sample-day";
import { AppStateSchema, isSensitive, isSensitiveByAge, roomVolume } from "@/domain/schema";

describe("Data datasets Zod validation and cross-references", () => {
  it("validates all 30 evidence cards against EvidenceCardSchema", () => {
    expect(evidenceCards).toHaveLength(30);
    for (const card of evidenceCards) {
      expect(EvidenceCardSchema.safeParse(card).success).toBe(true);
    }
  });

  it("validates all actions and checks cited evidence card references", () => {
    const cardIds = new Set(evidenceCards.map((c) => c.id));
    for (const action of ACTIONS) {
      expect(ActionSchema.safeParse(action).success).toBe(true);
      for (const ref of action.evidence) {
        expect(cardIds.has(ref)).toBe(true);
      }
    }
    expect(findAction("indoor.seal_and_filter")?.id).toBe("indoor.seal_and_filter");
    expect(findAction("nonexistent.action")).toBeUndefined();
  });

  it("validates all empirical model factors against FactorSchema", () => {
    expect(FACTORS.length).toBeGreaterThan(30);
    for (const factor of FACTORS) {
      expect(FactorSchema.safeParse(factor).success).toBe(true);
    }
    expect(findFactor("FC-GRID-CO2")?.value).toBe(0.727);
    expect(findFactor("MISSING-ID")).toBeUndefined();
  });
});

describe("Domain schemas and helper predicates", () => {
  it("parses minimal AppState with schema defaults and rejects invalid version", () => {
    const valid = AppStateSchema.safeParse({
      version: 1,
      lifestyle: {},
      community: {},
      preferences: {},
    });
    expect(valid.success).toBe(true);
    expect(AppStateSchema.safeParse({ version: 2 }).success).toBe(false);
  });

  it("evaluates sensitive age bands, member flags, room volume, and sample clocks", () => {
    expect(isSensitiveByAge("infant")).toBe(true);
    expect(isSensitiveByAge("adult_21_40")).toBe(false);
    expect(
      isSensitive({
        id: "m1",
        name: "Adult",
        ageBand: "adult_21_40",
        sensitive: { breathing: true, heart: false, pregnancy: false, extraCare: false },
        blocks: [],
      }),
    ).toBe(true);

    expect(
      roomVolume({
        id: "r1",
        name: "Room",
        kind: "living",
        length: 4,
        width: 4,
        height: 3,
        tightness: "average",
        purifierWatts: 40,
        purifierOnHours: [],
        windowsOpenHours: [],
        isMain: true,
        indoorSources: [],
      }),
    ).toBe(48);

    expect(SAMPLE_CLOCK_UTC).toBe("2026-11-18T04:30:00Z");
    expect(SAMPLE_TIMEZONE).toBe("Asia/Kolkata");
    expect(getSamplePM25Flat()).toHaveLength(72);
    expect(getSamplePM10Flat()).toHaveLength(72);
  });
});
