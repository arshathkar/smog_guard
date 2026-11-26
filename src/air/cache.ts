import type { AirSeries } from "@/domain/schema";

export type CacheStatus = "fresh" | "stale" | "too_old" | "none";

interface CacheEntry {
  data: AirSeries;
  fetchedAt: number;
  key: string;
}

const cache = new Map<string, CacheEntry>();

export const CACHE_FRESH_MS = 3 * 3600_000;
export const CACHE_STALE_MS = 6 * 3600_000;
export const CACHE_TOO_OLD_MS = 36 * 3600_000;

/** Round a coordinate to 0.1° (~10 km) for privacy and cache deduplication. */
export function roundCoord(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Build a deterministic cache key from rounded latitude and longitude. */
export function buildCacheKey(lat: number, lon: number): string {
  return `${roundCoord(lat).toFixed(1)},${roundCoord(lon).toFixed(1)}`;
}

/** Return the cache freshness status for a given location. */
export function getAirCacheStatus(lat: number, lon: number): CacheStatus {
  const key = buildCacheKey(lat, lon);
  const entry = cache.get(key);
  if (!entry) return "none";

  const age = Date.now() - entry.fetchedAt;
  if (age <= CACHE_FRESH_MS) return "fresh";
  if (age <= CACHE_STALE_MS) return "stale";
  if (age <= CACHE_TOO_OLD_MS) return "too_old";

  cache.delete(key);
  return "none";
}

/** Read a fresh (<= 3 h) entry from the in-memory air cache. */
export function getFreshAirCache(key: string): AirSeries | null {
  const entry = cache.get(key);
  if (!entry) return null;
  return Date.now() - entry.fetchedAt <= CACHE_FRESH_MS ? entry.data : null;
}

/** Read a fallback entry up to 36 h old when live fetches fail. */
export function getFallbackAirCache(key: string): AirSeries | null {
  const entry = cache.get(key);
  if (!entry) return null;
  return Date.now() - entry.fetchedAt <= CACHE_TOO_OLD_MS ? entry.data : null;
}

/** Write an AirSeries into the in-memory cache. */
export function setAirCache(key: string, data: AirSeries, fetchedAt: number): void {
  cache.set(key, { data, fetchedAt, key });
}

/** Clear all cached air entries (intended for tests). */
export function clearAirCache(): void {
  cache.clear();
}
