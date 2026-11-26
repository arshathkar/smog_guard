import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearAirCache } from "@/air/cache";
import { fetchAirData, getAirCacheStatus, searchPlaces } from "@/air/client";
import {
  filterInvalid,
  interpolateGaps,
  mapAirQualityToSeries,
  mapGeocodingResults,
} from "@/air/mapping";

describe("Air data cleaning and Open-Meteo mapping", () => {
  it("filters out-of-range pollutants and interpolates 1-to-3 hour internal gaps", () => {
    expect(filterInvalid([-1, 0, 42, 2001, null])).toEqual([null, 0, 42, null, null]);
    expect(interpolateGaps([10, null, 30])).toEqual([10, 20, 30]);
    expect(interpolateGaps([10, null, null, null, null, 50])).toEqual([
      10,
      null,
      null,
      null,
      null,
      50,
    ]);
    expect(interpolateGaps([null, 20, null])).toEqual([null, 20, null]);
  });

  it("maps valid Open-Meteo air quality and geocoding responses", () => {
    const series = mapAirQualityToSeries(
      {
        hourly: {
          time: ["2026-11-18T00:00", "2026-11-18T01:00", "2026-11-18T02:00"],
          pm2_5: [100, null, 200],
          pm10: [200, 250, -9],
        },
      },
      123456,
    );
    expect(series.source).toBe("api");
    expect(series.hours[1].pm25).toBe(150);
    expect(series.hours[2].pm10).toBeNull();

    const places = mapGeocodingResults({
      results: [
        {
          name: "Noida",
          latitude: 28.57,
          longitude: 77.33,
          timezone: "Asia/Kolkata",
          country: "India",
          admin1: "UP",
        },
      ],
    });
    expect(places[0].name).toBe("Noida, UP");
    expect(mapGeocodingResults({})).toEqual([]);
  });
});

describe("Air client privacy rounding, caching, and offline fallback", () => {
  beforeEach(() => clearAirCache());
  afterEach(() => vi.unstubAllGlobals());

  it("caches fetched responses by 0.1-deg grid cell and falls back cleanly on network errors", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        hourly: { time: ["2026-11-18T00:00"], pm2_5: [180], pm10: [260] },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    expect(getAirCacheStatus(28.614, 77.231)).toBe("none");
    const first = await fetchAirData(28.614, 77.231);
    const second = await fetchAirData(28.62, 77.24);
    expect(first?.hours[0].pm25).toBe(180);
    expect(second?.hours[0].pm25).toBe(180);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(getAirCacheStatus(28.614, 77.231)).toBe("fresh");

    clearAirCache();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await fetchAirData(28.61, 77.23)).toBeNull();
    expect(await searchPlaces("Delhi")).toEqual([]);
  });
});
