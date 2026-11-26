import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { computeAqi, subIndexPM10, subIndexPM25 } from "@/engines/aqi";
import { calibratePM25 } from "@/engines/calibration";
import { computeDose, roundRangeOutward } from "@/engines/exposure";
import { simulateIndoor } from "@/engines/indoor";

describe("Property invariant: AQI monotonicity", () => {
  it("AQI never decreases as PM2.5 or PM10 rises", () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 600, noNaN: true }),
        fc.double({ min: 0, max: 400, noNaN: true }),
        fc.double({ min: 0, max: 800, noNaN: true }),
        fc.double({ min: 0, max: 400, noNaN: true }),
        (pm25Lo, delta25, pm10Lo, delta10) => {
          const pm25Hi = pm25Lo + delta25;
          const pm10Hi = pm10Lo + delta10;
          expect(subIndexPM25(pm25Hi)).toBeGreaterThanOrEqual(subIndexPM25(pm25Lo));
          expect(subIndexPM10(pm10Hi)).toBeGreaterThanOrEqual(subIndexPM10(pm10Lo));
          const a = computeAqi(pm25Lo, pm10Lo);
          const b = computeAqi(pm25Hi, pm10Hi);
          expect(b.rawIndex).toBeGreaterThanOrEqual(a.rawIndex);
          expect(b.index).toBeGreaterThanOrEqual(a.index);
        },
      ),
      { seed: 42, numRuns: 150 },
    );
  });
});

describe("Property invariant: non-negative inhaled dose", () => {
  it("inhaled PM2.5 dose is never negative across arbitrary valid routines", () => {
    fc.assert(
      fc.property(
        fc.array(fc.double({ min: 0, max: 600, noNaN: true }), { minLength: 24, maxLength: 24 }),
        fc.integer({ min: 0, max: 23 }),
        fc.integer({ min: 1, max: 24 }),
        (outdoorPM25, rawStart, span) => {
          const end = Math.min(24, rawStart + span);
          const indoorPM25 = simulateIndoor(
            outdoorPM25,
            [],
            [18, 19],
            { volumeM3: 48, tightness: "average", purifierCadr: 240 },
            "central",
          );
          const result = computeDose(
            {
              id: "m",
              name: "Test",
              ageBand: "child_6_10",
              sensitive: { breathing: false, heart: false, pregnancy: false, extraCare: false },
              blocks: [],
            },
            [
              {
                start: rawStart,
                end,
                place: "outdoors",
                activity: "light",
                kind: "walk",
                flexible: false,
                external: false,
              },
            ],
            { outdoorPM25, indoorPM25, hasRespirator: true, fitChecked: true, maskEffect: 0.7 },
          );
          expect(result.totalDose).toBeGreaterThanOrEqual(0);
        },
      ),
      { seed: 42, numRuns: 80 },
    );
  });
});

describe("Property invariant: outward rounding and calibration bounds", () => {
  it("roundRangeOutward encloses bounds and calibratePM25 stays non-negative", () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0.001, max: 100, noNaN: true }),
        fc.double({ min: 0.001, max: 100, noNaN: true }),
        fc.double({ min: 1, max: 1000, noNaN: true }),
        (lo, diff, reading) => {
          const [rLo, rHi] = roundRangeOutward(lo, lo + diff);
          expect(rLo).toBeLessThanOrEqual(lo);
          expect(rHi).toBeGreaterThanOrEqual(lo + diff);
          const cal = calibratePM25(Array(72).fill(150), 34, reading);
          expect(cal.scale).toBeGreaterThanOrEqual(0.5);
          expect(cal.scale).toBeLessThanOrEqual(2.5);
          expect(cal.calibratedPM25.every((v) => v >= 0)).toBe(true);
        },
      ),
      { seed: 42, numRuns: 100 },
    );
  });
});
