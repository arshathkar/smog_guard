"use client";

import { useState, useEffect } from "react";
import { searchPlaces } from "@/air/client";
import type { Place } from "@/domain/schema";

function requestBrowserPlace(
  onSelect: (place: Place) => void,
  setGeoLoading: (loading: boolean) => void,
  setGeoError: (err: string | null) => void,
) {
  if (!navigator.geolocation) {
    setGeoError("Geolocation is not supported by your browser");
    return;
  }
  setGeoLoading(true);
  setGeoError(null);
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = Math.round(pos.coords.latitude * 100) / 100;
      const lon = Math.round(pos.coords.longitude * 100) / 100;
      onSelect({ name: `Current Location (${lat}°, ${lon}°)`, lat, lon, timezone: "Asia/Kolkata" });
      setGeoLoading(false);
    },
    () => {
      setGeoError("Location permission denied or unavailable.");
      setGeoLoading(false);
    },
    { timeout: 8000 },
  );
}

/** Debounced geocoding search and device geolocation hook with AbortController cleanup. */
export function usePlaceSearch(onSelect: (place: Place) => void) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const places = await searchPlaces(trimmed, controller.signal);
        if (!controller.signal.aborted) setResults(places);
      } catch {
        if (!controller.signal.aborted) setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query]);

  return {
    query,
    shown: query.trim() ? results : [],
    loading,
    geoLoading,
    geoError,
    reset: () => {
      setQuery("");
      setResults([]);
      setGeoError(null);
      setLoading(false);
    },
    handleQueryChange: (val: string) => {
      setQuery(val);
      if (!val.trim()) setLoading(false);
    },
    handleUseLocation: () => requestBrowserPlace(onSelect, setGeoLoading, setGeoError),
  };
}
