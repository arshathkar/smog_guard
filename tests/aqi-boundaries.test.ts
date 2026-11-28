import { describe, expect, it } from "vitest";
import {
  computeAqi,
  mean24,
  hourlyLevel,
  subIndexPM25,
  subIndexPM10,
  CATEGORY_INFO,
} from "@/engines/aqi";

describe("AQI category boundary edge cases", () => {
  it("PM2.5 exact breakpoints return expected sub-indices", () => {
    expect(subIndexPM25(0)).toBe(0);
    expect(subIndexPM25(30)).toBe(50);
    expect(subIndexPM25(60)).toBe(100);
    expect(subIndexPM25(90)).toBe(200);
    expect(subIndexPM25(120)).toBe(300);
    expect(subIndexPM25(250)).toBe(400);
    expect(subIndexPM25(380)).toBe(500);
  });

  it("PM10 exact breakpoints return expected sub-indices", () => {
    expect(subIndexPM10(0)).toBe(0);
    expect(subIndexPM10(50)).toBe(50);
    expect(subIndexPM10(100)).toBe(100);
    expect(subIndexPM10(250)).toBe(200);
    expect(subIndexPM10(350)).toBe(300);
    expect(subIndexPM10(430)).toBe(400);
    expect(subIndexPM10(510)).toBe(500);
  });

  it("category boundaries transition correctly", () => {
    expect(computeAqi(30, 50).category).toBe("good");
    expect(computeAqi(60, 100).category).toBe("satisfactory");
    expect(computeAqi(90, 250).category).toBe("moderate");
    expect(computeAqi(120, 350).category).toBe("poor");
    expect(computeAqi(250, 430).category).toBe("very_poor");
    expect(computeAqi(380, 510).category).toBe("severe");
  });

  it("hourlyLevel returns correct categories", () => {
    const good = hourlyLevel(10);
    expect(good.category).toBe("good");
    expect(good.index).toBeLessThanOrEqual(50);

    const severe = hourlyLevel(400);
    expect(severe.category).toBe("severe");
    expect(severe.index).toBeGreaterThan(400);
  });

  it("mean24 returns null for insufficient data", () => {
    expect(mean24([], 0)).toBeNull();
    expect(mean24([1, 2, 3], 0)).toBeNull();
  });

  it("CATEGORY_INFO covers all six categories", () => {
    const cats = ["good", "satisfactory", "moderate", "poor", "very_poor", "severe"] as const;
    for (const cat of cats) {
      expect(CATEGORY_INFO[cat]).toBeDefined();
      expect(CATEGORY_INFO[cat].label).toBeTruthy();
    }
  });
});
