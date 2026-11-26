// @req R-004, R-008, R-030

import type { AirSeries, Place } from "@/domain/schema";
import {
  buildCacheKey,
  getAirCacheStatus,
  getFallbackAirCache,
  getFreshAirCache,
  roundCoord,
  setAirCache,
} from "@/air/cache";
import { mapAirQualityToSeries, mapGeocodingResults } from "@/air/mapping";

export { getAirCacheStatus };

/** Fetch hourly air-quality data from Open-Meteo with privacy rounding, caching, and offline fallback. */
export async function fetchAirData(lat: number, lon: number): Promise<AirSeries | null> {
  const rLat = roundCoord(lat);
  const rLon = roundCoord(lon);
  const key = buildCacheKey(rLat, rLon);

  const fresh = getFreshAirCache(key);
  if (fresh) return fresh;

  try {
    const url =
      `https://air-quality-api.open-meteo.com/v1/air-quality` +
      `?latitude=${rLat}&longitude=${rLon}` +
      `&hourly=pm2_5,pm10&timezone=auto&past_days=1&forecast_days=5`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Open-Meteo responded with status ${res.status}`);
    }

    const now = Date.now();
    const airSeries = mapAirQualityToSeries(await res.json(), now);
    setAirCache(key, airSeries, now);
    return airSeries;
  } catch {
    return getFallbackAirCache(key);
  }
}

/** Search for places via Open-Meteo's geocoding API with optional abort signal. */
export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  try {
    const url =
      `https://geocoding-api.open-meteo.com/v1/search` +
      `?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;

    const res = await fetch(url, { signal });
    if (!res.ok) {
      throw new Error(`Geocoding API responded with status ${res.status}`);
    }

    return mapGeocodingResults(await res.json());
  } catch {
    return [];
  }
}
