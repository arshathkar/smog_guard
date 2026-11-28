import { describe, expect, it, beforeEach } from "vitest";
import {
  roundCoord,
  buildCacheKey,
  getAirCacheStatus,
  getFreshAirCache,
  getFallbackAirCache,
  setAirCache,
  clearAirCache,
} from "@/air/cache";
import type { AirSeries } from "@/domain/schema";

const MOCK_AIR: AirSeries = {
  hours: Array.from({ length: 72 }, () => ({ pm25: 60, pm10: 90 })),
  startUtc: "2026-11-28T00:00:00Z",
  source: "sample" as const,
  fetchedAt: Date.now(),
};

describe("roundCoord and buildCacheKey", () => {
  it("rounds coordinates to 0.1 degree", () => {
    expect(roundCoord(28.6139)).toBeCloseTo(28.6, 1);
    expect(roundCoord(77.209)).toBeCloseTo(77.2, 1);
    expect(roundCoord(-33.8688)).toBeCloseTo(-33.9, 1);
  });

  it("builds deterministic cache keys", () => {
    expect(buildCacheKey(28.6139, 77.209)).toBe("28.6,77.2");
    expect(buildCacheKey(28.65, 77.25)).toBe("28.7,77.3");
  });
});

describe("air cache operations", () => {
  beforeEach(() => {
    clearAirCache();
  });

  it("returns none for empty cache", () => {
    expect(getAirCacheStatus(28.6, 77.2)).toBe("none");
    expect(getFreshAirCache("28.6,77.2")).toBeNull();
    expect(getFallbackAirCache("28.6,77.2")).toBeNull();
  });

  it("returns fresh for recent entry", () => {
    setAirCache("28.6,77.2", MOCK_AIR, Date.now());
    expect(getAirCacheStatus(28.6, 77.2)).toBe("fresh");
    expect(getFreshAirCache("28.6,77.2")).toEqual(MOCK_AIR);
    expect(getFallbackAirCache("28.6,77.2")).toEqual(MOCK_AIR);
  });

  it("returns stale for 4-hour-old entry", () => {
    setAirCache("28.6,77.2", MOCK_AIR, Date.now() - 4 * 3600_000);
    expect(getAirCacheStatus(28.6, 77.2)).toBe("stale");
    expect(getFreshAirCache("28.6,77.2")).toBeNull();
    expect(getFallbackAirCache("28.6,77.2")).toEqual(MOCK_AIR);
  });

  it("returns too_old for 12-hour entry", () => {
    setAirCache("28.6,77.2", MOCK_AIR, Date.now() - 12 * 3600_000);
    expect(getAirCacheStatus(28.6, 77.2)).toBe("too_old");
    expect(getFreshAirCache("28.6,77.2")).toBeNull();
    expect(getFallbackAirCache("28.6,77.2")).toEqual(MOCK_AIR);
  });

  it("returns none and clears for 48-hour-old entry", () => {
    setAirCache("28.6,77.2", MOCK_AIR, Date.now() - 48 * 3600_000);
    expect(getAirCacheStatus(28.6, 77.2)).toBe("none");
    expect(getFallbackAirCache("28.6,77.2")).toBeNull();
  });

  it("clearAirCache empties all entries", () => {
    setAirCache("28.6,77.2", MOCK_AIR, Date.now());
    setAirCache("19.1,72.9", MOCK_AIR, Date.now());
    clearAirCache();
    expect(getFreshAirCache("28.6,77.2")).toBeNull();
    expect(getFreshAirCache("19.1,72.9")).toBeNull();
  });
});
