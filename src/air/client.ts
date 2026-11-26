// @req R-004, R-008, R-030

import { z } from "zod";
import type { AirSeries, Place } from "@/domain/schema";

// ---------------------------------------------------------------------------
// Zod schemas for Open-Meteo responses
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Cache
// ---------------------------------------------------------------------------

type CacheEntry = {
  data: AirSeries;
  fetchedAt: number;
  key: string;
};

const cache = new Map<string, CacheEntry>();

const CACHE_FRESH_MS = 3 * 3600_000;   // 3 hours
const CACHE_STALE_MS = 6 * 3600_000;   // 6 hours
const CACHE_TOO_OLD_MS = 36 * 3600_000; // 36 hours

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Round a coordinate to 0.1° for ~10 km privacy. */
function roundCoord(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Build a deterministic cache key from rounded coordinates. */
function cacheKey(lat: number, lon: number): string {
  return `${roundCoord(lat).toFixed(1)},${roundCoord(lon).toFixed(1)}`;
}

/**
 * Filter invalid readings — negative or > 2000 µg/m³ become `null`.
 */
function filterInvalid(values: (number | null)[]): (number | null)[] {
  return values.map((v) => {
    if (v === null || v === undefined) return null;
    if (v < 0 || v > 2000) return null;
    return v;
  });
}

/**
 * Linearly interpolate gaps of 1–3 consecutive `null` values that sit
 * between two valid numbers. Longer gaps are left as-is.
 */
function interpolateGaps(values: (number | null)[]): (number | null)[] {
  const result = [...values];
  let i = 0;

  while (i < result.length) {
    if (result[i] !== null) {
      i++;
      continue;
    }

    // Start of a null run — find its extent.
    const gapStart = i;
    while (i < result.length && result[i] === null) {
      i++;
    }
    const gapEnd = i; // exclusive
    const gapLen = gapEnd - gapStart;

    // Only interpolate runs of 1–3 bounded by valid values on both sides.
    if (gapLen < 1 || gapLen > 3) continue;
    if (gapStart === 0 || gapEnd >= result.length) continue;

    const before = result[gapStart - 1] as number;
    const after = result[gapEnd] as number;

    for (let j = 0; j < gapLen; j++) {
      const t = (j + 1) / (gapLen + 1);
      result[gapStart + j] = before + t * (after - before);
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Return the cache freshness status for a given location.
 */
export function getAirCacheStatus(
  lat: number,
  lon: number,
): "fresh" | "stale" | "too_old" | "none" {
  const key = cacheKey(lat, lon);
  const entry = cache.get(key);
  if (!entry) return "none";

  const age = Date.now() - entry.fetchedAt;
  if (age <= CACHE_FRESH_MS) return "fresh";
  if (age <= CACHE_STALE_MS) return "stale";
  if (age <= CACHE_TOO_OLD_MS) return "too_old";

  // Beyond 36 h — treat as gone.
  cache.delete(key);
  return "none";
}

/**
 * Fetch air-quality data from Open-Meteo with in-memory caching and
 * offline fallback.
 *
 * Returns `null` when no data can be provided (network error with no
 * usable cache entry).
 */
export async function fetchAirData(
  lat: number,
  lon: number,
): Promise<AirSeries | null> {
  // 1. Round coordinates for privacy (~10 km).
  const rLat = roundCoord(lat);
  const rLon = roundCoord(lon);

  // 2. Cache key.
  const key = cacheKey(rLat, rLon);

  // 3. Return cached data if still fresh.
  const cached = cache.get(key);
  if (cached) {
    const age = Date.now() - cached.fetchedAt;
    if (age <= CACHE_FRESH_MS) {
      return cached.data;
    }
  }

  // 4. Attempt to fetch from Open-Meteo.
  try {
    const url =
      `https://air-quality-api.open-meteo.com/v1/air-quality` +
      `?latitude=${rLat}&longitude=${rLon}` +
      `&hourly=pm2_5,pm10&timezone=auto&past_days=1&forecast_days=5`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Open-Meteo responded with status ${res.status}`);
    }

    const json: unknown = await res.json();

    // 5. Validate with Zod.
    const parsed = AirQualityResponseSchema.parse(json);

    // 6. Filter invalid values.
    let pm25 = filterInvalid(parsed.hourly.pm2_5);
    let pm10 = filterInvalid(parsed.hourly.pm10);

    // 7. Interpolate gaps (up to 3 consecutive nulls).
    pm25 = interpolateGaps(pm25);
    pm10 = interpolateGaps(pm10);

    // 8. Build AirSeries.
    const now = Date.now();
    const hours = pm25.map((p25, i) => ({
      pm25: p25,
      pm10: pm10[i] ?? null,
    }));
    const airSeries: AirSeries = {
      source: "api",
      startUtc: parsed.hourly.time[0] ?? new Date(now).toISOString(),
      fetchedAt: now,
      hours,
    };

    // 9. Store in cache and return.
    cache.set(key, { data: airSeries, fetchedAt: now, key });

    return airSeries;
  } catch {
    // Offline fallback: return stale cached data if available, else null.
    if (cached) {
      const age = Date.now() - cached.fetchedAt;
      if (age <= CACHE_TOO_OLD_MS) {
        return cached.data;
      }
    }
    return null;
  }
}

/**
 * Search for places via Open-Meteo's geocoding API.
 */
export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  try {
    const url =
      `https://geocoding-api.open-meteo.com/v1/search` +
      `?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;

    const res = await fetch(url, { signal });
    if (!res.ok) {
      throw new Error(`Geocoding API responded with status ${res.status}`);
    }

    const json: unknown = await res.json();
    const parsed = GeocodingResponseSchema.parse(json);

    if (!parsed.results) return [];

    return parsed.results.map((r) => ({
      name: r.admin1 ? `${r.name}, ${r.admin1}` : `${r.name}, ${r.country}`,
      lat: r.latitude,
      lon: r.longitude,
      timezone: r.timezone,
    }));
  } catch {
    return [];
  }
}
