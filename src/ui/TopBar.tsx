"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/domain/store";
import { PlacePickerModal } from "@/ui/PlacePickerModal";

interface TopBarProps {
  placeName?: string;
  aiStatus?: "on" | "busy" | "off";
}

const AI_STATUS_STYLES = {
  on: { chipCls: "status-success", dotCls: "dot-success", label: "AI on" },
  busy: { chipCls: "status-warning", dotCls: "dot-warning", label: "AI busy" },
  off: { chipCls: "status-info", dotCls: "dot-info", label: "AI off" },
};

function LocationPickerButton({
  displayPlaceName,
  onClick,
}: {
  displayPlaceName: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink)] hover:text-[var(--brand-strong)] transition-colors min-h-[36px]"
      aria-label={`Current location: ${displayPlaceName}. Tap to change.`}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--brand)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
      <span className="truncate max-w-[160px] sm:max-w-xs">{displayPlaceName}</span>
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <polyline points="6,9 12,15 18,9" />
      </svg>
    </button>
  );
}

function SettingsNavLink() {
  return (
    <Link
      href="/settings"
      className="p-2 rounded-[var(--r-control)] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--glass-2)] transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
      aria-label="Settings and menu"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    </Link>
  );
}

/** Persistent sticky top bar showing active place selector, AI status pill, and settings link. */
export function TopBar({ placeName, aiStatus }: TopBarProps) {
  const [showPlacePicker, setShowPlacePicker] = useState(false);
  const storePlace = useStore((s) => s.place);
  const sampleMode = useStore((s) => s.sampleMode);
  const aiEnabled = useStore((s) => s.preferences.aiEnabled);

  const fallbackPlace = sampleMode ? "Delhi (Sample)" : "Select a city";
  const displayPlaceName =
    placeName ?? (storePlace ? storePlace.name.split(",")[0] : fallbackPlace);
  const ai = AI_STATUS_STYLES[aiStatus ?? (aiEnabled ? "on" : "off")];

  return (
    <>
      <header className="sticky top-0 z-40 glass-strong border-b border-[var(--glass-border)]">
        <div className="flex items-center justify-between px-[var(--sp-4)] py-[var(--sp-3)] max-w-5xl mx-auto">
          <LocationPickerButton
            displayPlaceName={displayPlaceName}
            onClick={() => setShowPlacePicker(true)}
          />
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-full ${ai.chipCls}`}
              role="status"
              aria-live="polite"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${ai.dotCls}`} aria-hidden="true" />
              {ai.label}
            </span>
            <SettingsNavLink />
          </div>
        </div>
      </header>
      <PlacePickerModal isOpen={showPlacePicker} onClose={() => setShowPlacePicker(false)} />
    </>
  );
}
