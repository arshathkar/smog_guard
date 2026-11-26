import { describe, expect, it } from "vitest";
import {
  computeAqi,
  dayMean,
  hourlyLevel,
  mean24,
  subIndexPM10,
  subIndexPM25,
} from "@/engines/aqi";
import { calibratePM25 } from "@/engines/calibration";

describe("AQI PM2.5 and PM10 breakpoints and category edges", () => {
  it("maps exact PM2.5 category boundary concentrations 30, 60, 90, 120, 250, 380", () => {
    const edges = [
      { pm25: 0, idx: 0, cat: "good" },
      { pm25: 30, idx: 50, cat: "good" },
      { pm25: 30.01, idx: 50, cat: "satisfactory" },
      { pm25: 60, idx: 100, cat: "satisfactory" },
      { pm25: 60.01, idx: 100, cat: "moderate" },
      { pm25: 90, idx: 200, cat: "moderate" },
      { pm25: 90.01, idx: 200, cat: "poor" },
      { pm25: 120, idx: 300, cat: "poor" },
      { pm25: 120.01, idx: 300, cat: "very_poor" },
      { pm25: 250, idx: 400, cat: "very_poor" },
      { pm25: 250.01, idx: 400, cat: "severe" },
      { pm25: 380, idx: 500, cat: "severe" },
      { pm25: 900, idx: 500, cat: "severe" },
    ] as const;

    for (const row of edges) {
      const aqi = computeAqi(row.pm25, 0);
      expect(aqi.index).toBe(row.idx);
      expect(aqi.category).toBe(row.cat);
    }
    expect(subIndexPM25(-5)).toBe(0);
    expect(subIndexPM10(-1)).toBe(0);
    expect(subIndexPM10(600)).toBe(500);
    expect(hourlyLevel(25).category).toBe("good");
  });

  it("enforces CPCB 16-of-24 valid hour minimum on mean24 and dayMean", () => {
    expect(mean24(Array(15).fill(100), 14)).toBeNull();
    expect(mean24(Array(24).fill(120), 23)).toBe(120);
    expect(dayMean(Array(15).fill(100))).toBeNull();
    expect(dayMean([...Array(16).fill(100), ...Array(8).fill(null)])).toBe(100);
  });
});

describe("calibratePM25 scaling, clamping, and horizon decay", () => {
  it("leaves series unchanged when model value at nowIdx <= 0", () => {
    const base = Array(72).fill(0);
    const res = calibratePM25(base, 24, 300);
    expect(res.scale).toBe(1);
    expect(res.clamped).toBe(false);
    expect(res.calibratedPM25).toEqual(base);
  });

  it("clamps scale to [0.5, 2.5] and decays adjustment cleanly after 48h", () => {
    const model = Array(80).fill(200);
    const low = calibratePM25(model, 30, 50);
    expect(low.scale).toBe(0.5);
    expect(low.clamped).toBe(true);
    expect(low.calibratedPM25[6]).toBe(200);
    expect(low.calibratedPM25[30]).toBe(100);
    expect(low.calibratedPM25[79]).toBe(200);

    const high = calibratePM25(model, 30, 900);
    expect(high.scale).toBe(2.5);
    expect(high.clamped).toBe(true);
    expect(high.calibratedPM25[30]).toBe(500);
  });
});
