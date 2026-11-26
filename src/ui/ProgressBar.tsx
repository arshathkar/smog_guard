import React from "react";

interface ProgressBarProps {
  percent: number;
  fillColor: string;
  label: string;
  markers?: number[];
  heightClass?: string;
}

/** Accessible SVG bar gauge avoiding inline CSS styles. */
export function ProgressBar({
  percent,
  fillColor,
  label,
  markers = [],
  heightClass = "h-3",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      className={`w-full ${heightClass} rounded-full overflow-hidden block`}
    >
      <rect x="0" y="0" width="100" height="10" rx="5" fill="var(--glass-2)" />
      <rect x="0" y="0" width={clamped} height="10" rx="5" fill={fillColor} />
      {markers.map((m) => (
        <line
          key={m}
          x1={m}
          x2={m}
          y1="0"
          y2="10"
          stroke="var(--ink)"
          strokeOpacity="0.25"
          strokeWidth="0.6"
        />
      ))}
    </svg>
  );
}
