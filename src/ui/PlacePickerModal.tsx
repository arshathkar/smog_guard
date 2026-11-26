// @req R-008, F1.1
"use client";

import { GlassCard } from "@/ui/Glass";
import { useStore } from "@/domain/store";
import { usePlaceSearch } from "@/ui/usePlaceSearch";
import {
  CommonCitiesList,
  PlaceSearchInputGroup,
  SearchResultsList,
} from "@/ui/PlacePickerSections";
import type { Place } from "@/domain/schema";

interface PlacePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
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
      onKeyDown={(e) => e.key === "Escape" && handleClose()}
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
