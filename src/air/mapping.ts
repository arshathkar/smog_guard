import { z } from "zod";
import type { AirSeries, Place } from "@/domain/schema";

const AirQualityResponseSchema = z.object({
  hourly: z.object({
    time: z.array(z.string()),
    pm2_5: z.array(z.number().nullable()),
    pm10: z.array(z.number().nullable()),
  }),
});

const GeocodingResultSchema = z.object({
  name: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  timezone: z.string(),
  country: z.string(),
  admin1: z.string().optional(),
});

const GeocodingResponseSchema = z.object({
  results: z.array(GeocodingResultSchema).optional(),
});

/** Filter invalid pollutant readings (< 0 or > 2000 µg/m³) to null. */
export function filterInvalid(values: (number | null)[]): (number | null)[] {
  return values.map((v) => {
    if (v === null || v === undefined || v < 0 || v > 2000) return null;
    return v;
  });
}

function findNextValidIndex(values: (number | null)[], start: number): number {
  let i = start;
  while (i < values.length && values[i] === null) {
    i++;
  }
  return i;
}

/** Linearly interpolate short gaps (1–3 nulls) bounded by valid readings on both sides. */
export function interpolateGaps(values: (number | null)[]): (number | null)[] {
  const result = [...values];
  let i = 0;

  while (i < result.length) {
    if (result[i] !== null) {
      i++;
      continue;
    }

    const gapStart = i;
    const gapEnd = findNextValidIndex(result, i);
    const gapLen = gapEnd - gapStart;
    i = gapEnd;

    if (gapLen > 3 || gapStart === 0 || gapEnd >= result.length) continue;
    const before = result[gapStart - 1];
    const after = result[gapEnd];
    if (before === null || after === null) continue;

    for (let j = 0; j < gapLen; j++) {
      result[gapStart + j] = before + ((j + 1) / (gapLen + 1)) * (after - before);
    }
  }

  return result;
}

/** Validate and map Open-Meteo air quality JSON payload into normalized AirSeries. */
export function mapAirQualityToSeries(json: unknown, nowMs: number = Date.now()): AirSeries {
  const parsed = AirQualityResponseSchema.parse(json);
  const pm25 = interpolateGaps(filterInvalid(parsed.hourly.pm2_5));
  const pm10 = interpolateGaps(filterInvalid(parsed.hourly.pm10));

  return {
    source: "api",
    startUtc: parsed.hourly.time[0] ?? new Date(nowMs).toISOString(),
    fetchedAt: nowMs,
    hours: pm25.map((p25, i) => ({ pm25: p25, pm10: pm10[i] ?? null })),
  };
}

/** Validate and map Open-Meteo geocoding JSON payload into Place objects. */
export function mapGeocodingResults(json: unknown): Place[] {
  const parsed = GeocodingResponseSchema.parse(json);
  if (!parsed.results) return [];

  return parsed.results.map((r) => ({
    name: r.admin1 ? `${r.name}, ${r.admin1}` : `${r.name}, ${r.country}`,
    lat: r.latitude,
    lon: r.longitude,
    timezone: r.timezone,
  }));
}
