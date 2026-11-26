// @req R-008, F1.1
"use client";

import { GlassCard } from "@/ui/Glass";
import { useStore } from "@/domain/store";
import { usePlaceSearch } from "@/ui/usePlaceSearch";
import type { Place } from "@/domain/schema";

interface PlacePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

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

function SearchResultsList({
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

function CommonCitiesList({ onSelect }: { onSelect: (place: Place) => void }) {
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

function PlaceSearchInputGroup({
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

function PlacePickerContent({ onClose }: { onClose: () => void }) {
  const setPlace = useStore((s) => s.setPlace);
  const search = usePlaceSearch((place) => {
    setPlace(place);
    onClose();
  });
  const selectPlace = (place: Place) => {
    setPlace(place);
    search.reset();
    onClose();
  };
  const handleClose = () => {
    search.reset();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Select location"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <GlassCard className="space-y-4 !bg-[var(--surface-solid)] shadow-2xl border-2 border-[var(--brand)]/30">
          <div className="flex items-center justify-between pb-1 border-b border-[var(--glass-border)]">
            <h2 className="text-lg font-bold text-[var(--ink)]">Select Location</h2>
            <button
              onClick={handleClose}
              className="p-1 rounded-full text-[var(--muted)] hover:text-[var(--ink)] min-h-[36px] min-w-[36px] flex items-center justify-center"
              aria-label="Close dialog"
            >
              ✕
            </button>
          </div>
          <PlaceSearchInputGroup
            query={search.query}
            loading={search.loading}
            geoLoading={search.geoLoading}
            onQueryChange={search.handleQueryChange}
            onUseLocation={search.handleUseLocation}
          />
          {search.geoError && (
            <p className="text-xs text-[var(--danger-text)] font-medium">{search.geoError}</p>
          )}
          <SearchResultsList results={search.shown} onSelect={selectPlace} />
          <CommonCitiesList onSelect={selectPlace} />
        </GlassCard>
      </div>
    </div>
  );
}

/** Modal dialog for searching localities, picking common cities, or detecting device coordinates. */
export function PlacePickerModal({ isOpen, onClose }: PlacePickerModalProps) {
  if (!isOpen) return null;
  return <PlacePickerContent onClose={onClose} />;
}
