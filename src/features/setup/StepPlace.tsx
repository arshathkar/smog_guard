import { GlassCard } from "@/ui/Glass";
import type { Place } from "@/domain/schema";
import { t } from "@/copy/en";

interface StepPlaceProps {
  query: string;
  results: Place[];
  searching: boolean;
  currentPlace: Place | null;
  onSearch: (q: string) => void;
  onSelectPlace: (place: Place) => void;
  onNext: () => void;
}

function SetupPlaceResults({
  results,
  onSelectPlace,
}: {
  results: Place[];
  onSelectPlace: (place: Place) => void;
}) {
  if (results.length === 0) return null;
  return (
    <div className="space-y-1 p-2 rounded bg-[var(--glass-2)] max-h-40 overflow-y-auto">
      {results.map((p, i) => (
        <button
          key={`${p.lat}-${p.lon}-${i}`}
          onClick={() => onSelectPlace(p)}
          className="w-full text-left p-1.5 rounded text-xs text-[var(--ink)] hover:bg-[var(--glass-3)] flex justify-between"
        >
          <span className="font-semibold">{p.name}</span>
          <span className="text-[var(--muted)]">
            {p.lat.toFixed(2)}°, {p.lon.toFixed(2)}°
          </span>
        </button>
      ))}
    </div>
  );
}

/** Step 1 of setup: search for a city/locality or pick common northern Indian cities. */
export function StepPlace({
  query,
  results,
  searching,
  currentPlace,
  onSearch,
  onSelectPlace,
  onNext,
}: StepPlaceProps) {
  return (
    <GlassCard className="space-y-4">
      <h2 className="text-base font-bold text-[var(--ink)]">{t("setup.place.label")}</h2>
      <p className="text-xs text-[var(--muted)]">{t("setup.place.desc")}</p>
      <div className="space-y-2">
        <input
          type="search"
          value={query}
          onChange={(e) => onSearch(e.target.value)}
          aria-label={t("setup.place.label")}
          placeholder={t("setup.place.placeholder")}
          className="w-full px-3 py-2 rounded-[var(--r-control)] text-sm border border-[var(--glass-border)] bg-[var(--surface-solid)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
        />
        {searching && <p className="text-xs text-[var(--muted)]">{t("setup.place.searching")}</p>}
        <SetupPlaceResults results={results} onSelectPlace={onSelectPlace} />
      </div>
      {currentPlace && (
        <div className="p-3 rounded-[var(--r-control)] bg-[var(--glass-2)] flex items-center justify-between">
          <div>
            <span className="text-xs text-[var(--muted)] block">{t("setup.place.selected")}</span>
            <span className="text-sm font-bold text-[var(--ink)]">{currentPlace.name}</span>
          </div>
          <span className="text-xs text-[var(--success-text)] font-semibold">
            {t("setup.place.ready")}
          </span>
        </div>
      )}
      <div className="flex justify-end pt-2">
        <button
          onClick={onNext}
          className="px-5 py-2 rounded-full text-sm font-semibold bg-[var(--brand)] text-[var(--on-brand)] cursor-pointer"
        >
          {t("setup.place.next")}
        </button>
      </div>
    </GlassCard>
  );
}
