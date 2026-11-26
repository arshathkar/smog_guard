import React from "react";

/** AQI category names */
export type AqiCategory = "Good" | "Satisfactory" | "Moderate" | "Poor" | "Very Poor" | "Severe";

interface CategoryChipProps {
  category: AqiCategory;
  showRange?: boolean;
  className?: string;
}

const CATEGORY_CONFIG: Record<
  AqiCategory,
  { range: string; chipClass: string; shape: React.ReactNode }
> = {
  Good: {
    range: "0–50",
    chipClass: "aqi-chip-good",
    shape: <circle cx="7" cy="7" r="5" fill="currentColor" />,
  },
  Satisfactory: {
    range: "51–100",
    chipClass: "aqi-chip-satisfactory",
    shape: <rect x="2" y="2" width="10" height="10" rx="2" fill="currentColor" />,
  },
  Moderate: {
    range: "101–200",
    chipClass: "aqi-chip-moderate",
    shape: <polygon points="7,1 13,7 7,13 1,7" fill="currentColor" />,
  },
  Poor: {
    range: "201–300",
    chipClass: "aqi-chip-poor",
    shape: <polygon points="7,1 13,4 12,11 2,11 1,4" fill="currentColor" />,
  },
  "Very Poor": {
    range: "301–400",
    chipClass: "aqi-chip-very_poor",
    shape: <polygon points="7,1 13,5 10,13 4,13 1,5" fill="currentColor" />,
  },
  Severe: {
    range: "401–500",
    chipClass: "aqi-chip-severe",
    shape: <polygon points="5,1 9,1 13,5 13,9 9,13 5,13 1,9 1,5" fill="currentColor" />,
  },
};

/** AQI category chip with text, shape icon, index range, and border */
export function CategoryChip({ category, showRange = true, className = "" }: CategoryChipProps) {
  const config = CATEGORY_CONFIG[category];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-semibold rounded-full ${config.chipClass} ${className}`}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        aria-hidden="true"
        className="shrink-0"
      >
        {config.shape}
      </svg>
      <span>{category}</span>
      {showRange && <span className="opacity-80 text-xs">({config.range})</span>}
    </span>
  );
}

/** Confidence label chip */
export function ConfidenceChip({ level }: { level: "high" | "medium" | "low" }) {
  const config = {
    high: { cls: "status-success", text: "High confidence" },
    medium: { cls: "status-warning", text: "Medium confidence" },
    low: { cls: "status-info", text: "Low confidence" },
  }[level];

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ${config.cls}`}
    >
      {config.text}
    </span>
  );
}
