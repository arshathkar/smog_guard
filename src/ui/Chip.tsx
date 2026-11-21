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
  { range: string; bg: string; text: string; shape: React.ReactNode }
> = {
  Good: {
    range: "0–50",
    bg: "var(--aqi-good-bg)",
    text: "var(--aqi-good-text)",
    shape: <circle cx="7" cy="7" r="5" fill="currentColor" />,
  },
  Satisfactory: {
    range: "51–100",
    bg: "var(--aqi-satisfactory-bg)",
    text: "var(--aqi-satisfactory-text)",
    shape: <rect x="2" y="2" width="10" height="10" rx="2" fill="currentColor" />,
  },
  Moderate: {
    range: "101–200",
    bg: "var(--aqi-moderate-bg)",
    text: "var(--aqi-moderate-text)",
    shape: (
      <polygon points="7,1 13,7 7,13 1,7" fill="currentColor" />
    ),
  },
  Poor: {
    range: "201–300",
    bg: "var(--aqi-poor-bg)",
    text: "var(--aqi-poor-text)",
    shape: (
      <polygon points="7,1 13,4 12,11 2,11 1,4" fill="currentColor" />
    ),
  },
  "Very Poor": {
    range: "301–400",
    bg: "var(--aqi-verypoor-bg)",
    text: "var(--aqi-verypoor-text)",
    shape: <polygon points="7,1 13,5 10,13 4,13 1,5" fill="currentColor" />,
  },
  Severe: {
    range: "401–500",
    bg: "var(--aqi-severe-bg)",
    text: "var(--aqi-severe-text)",
    shape: (
      <polygon
        points="5,1 9,1 13,5 13,9 9,13 5,13 1,9 1,5"
        fill="currentColor"
      />
    ),
  },
};

/** AQI category chip with text, shape icon, index range, and 1.5px border */
export function CategoryChip({ category, showRange = true, className = "" }: CategoryChipProps) {
  const config = CATEGORY_CONFIG[category];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-semibold rounded-full ${className}`}
      style={{
        backgroundColor: config.bg,
        color: config.text,
        border: `1.5px solid ${config.text}`,
      }}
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
      {showRange && (
        <span className="opacity-80 text-xs">({config.range})</span>
      )}
    </span>
  );
}

/** Confidence label chip */
export function ConfidenceChip({
  level,
}: {
  level: "high" | "medium" | "low";
}) {
  const colors = {
    high: { bg: "var(--success-bg)", text: "var(--success-text)" },
    medium: { bg: "var(--warning-bg)", text: "var(--warning-text)" },
    low: { bg: "var(--danger-bg)", text: "var(--danger-text)" },
  };
  const labels = { high: "High confidence", medium: "Medium confidence", low: "Low confidence" };
  const c = colors[level];

  return (
    <span
      className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full"
      style={{ backgroundColor: c.bg, color: c.text }}
    >
      {labels[level]}
    </span>
  );
}
