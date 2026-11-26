import type { Place } from "@/domain/schema";

const COMMON_CITIES: Place[] = [
  {
    name: "Delhi, National Capital Territory of Delhi",
    lat: 28.61,
    lon: 77.23,
    timezone: "Asia/Kolkata",
  },
  { name: "Noida, Uttar Pradesh", lat: 28.57, lon: 77.33, timezone: "Asia/Kolkata" },
  { name: "Gurugram, Haryana", lat: 28.46, lon: 77.03, timezone: "Asia/Kolkata" },
  { name: "Lucknow, Uttar Pradesh", lat: 26.85, lon: 80.95, timezone: "Asia/Kolkata" },
  { name: "Patna, Bihar", lat: 25.61, lon: 85.14, timezone: "Asia/Kolkata" },
  { name: "Mumbai, Maharashtra", lat: 19.08, lon: 72.88, timezone: "Asia/Kolkata" },
  { name: "Kolkata, West Bengal", lat: 22.57, lon: 88.36, timezone: "Asia/Kolkata" },
];

/** Render matching geocoding search results inside the place picker modal. */
export function SearchResultsList({
  results,
  onSelect,
}: {
  results: Place[];
  onSelect: (place: Place) => void;
}) {
  if (results.length === 0) return null;
  return (
    <div className="space-y-1">
      <p className="text-xs font-semibold text-[var(--muted)]">Search Results</p>
      <div className="space-y-1 max-h-48 overflow-y-auto">
        {results.map((r, i) => (
          <button
            key={`${r.lat}-${r.lon}-${i}`}
            onClick={() => onSelect(r)}
            className="w-full text-left px-3 py-2 rounded-[var(--r-control)] text-sm text-[var(--ink)] hover:bg-[var(--glass-2)] transition-colors flex flex-col"
          >
            <span className="font-medium">{r.name}</span>
            <span className="text-xs text-[var(--muted)]">
              {r.lat.toFixed(2)}°, {r.lon.toFixed(2)}°
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Render one-click common northern and metro Indian city chips inside the place picker modal. */
export function CommonCitiesList({ onSelect }: { onSelect: (place: Place) => void }) {
  return (
    <div className="space-y-1 pt-2 border-t border-[var(--glass-border)]">
      <p className="text-xs font-semibold text-[var(--muted)]">Common cities</p>
      <div className="flex flex-wrap gap-1.5">
        {COMMON_CITIES.map((c) => (
          <button
            key={c.name}
            onClick={() => onSelect(c)}
            className="px-2.5 py-1 text-xs rounded-full border border-[var(--glass-border)] text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand-strong)] transition-colors min-h-[32px]"
          >
            {c.name.split(",")[0]}
          </button>
        ))}
      </div>
    </div>
  );
}

function GeoLocateButton({
  geoLoading,
  onUseLocation,
}: {
  geoLoading: boolean;
  onUseLocation: () => void;
}) {
  return (
    <button
      onClick={onUseLocation}
      disabled={geoLoading}
      className="w-full py-2 px-3 rounded-[var(--r-control)] border border-[var(--brand)] text-[var(--brand-strong)] text-sm font-medium hover:bg-[var(--glass-2)] transition-colors flex items-center justify-center gap-2 min-h-[40px]"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="3 11 22 2 13 21 11 13 3 11" />
      </svg>
      {geoLoading ? "Detecting location..." : "Use device location"}
    </button>
  );
}

/** Render the city search input and device geolocation trigger inside the place picker modal. */
export function PlaceSearchInputGroup({
  query,
  loading,
  geoLoading,
  onQueryChange,
  onUseLocation,
}: {
  query: string;
  loading: boolean;
  geoLoading: boolean;
  onQueryChange: (val: string) => void;
  onUseLocation: () => void;
}) {
  return (
    <>
      <div className="space-y-2">
        <label
          htmlFor="place-search"
          className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]"
        >
          Search city or locality
        </label>
        <div className="relative">
          <input
            id="place-search"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="e.g. Lucknow, Noida, Patna..."
            className="w-full px-3 py-2 rounded-[var(--r-control)] border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] text-sm"
          />
          {loading && (
            <span className="absolute right-3 top-2.5 text-xs text-[var(--muted)] animate-pulse">
              Searching...
            </span>
          )}
        </div>
      </div>
      <GeoLocateButton geoLoading={geoLoading} onUseLocation={onUseLocation} />
    </>
  );
}
