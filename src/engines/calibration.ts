// @req R-030, R-034
// Calibration engine (§7.5, Golden vector G-8)

export interface CalibrationResult {
  scale: number;
  clamped: boolean;
  calibratedPM25: number[];
}

/**
 * Clamp a number between min and max
 */
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Calibrate an hourly PM2.5 series (µg/m³) using a reference reading at index `nowIdx`.
 * Units: PM2.5 in µg/m³. Edge cases: returns identity scale 1 when model value <= 0; clamps scale to [0.5, 2.5].
 */
export function calibratePM25(
  modelPM25: number[],
  nowIdx: number,
  userReading: number,
): CalibrationResult {
  const modelNow = modelPM25[nowIdx] ?? 0;
  if (modelNow <= 0) {
    return { scale: 1, clamped: false, calibratedPM25: [...modelPM25] };
  }

  const rawScale = userReading / modelNow;
  const scale = clamp(rawScale, 0.5, 2.5);
  const clamped = rawScale < 0.5 || rawScale > 2.5;

  const calibratedPM25 = modelPM25.map((pm, i) => {
    let weight = 0;
    if (i < nowIdx - 23) {
      weight = 0;
    } else if (i <= nowIdx + 24) {
      weight = 1;
    } else if (i <= nowIdx + 48) {
      weight = 1 - (i - (nowIdx + 24)) / 24;
    } else {
      weight = 0;
    }

    return pm * (1 + (scale - 1) * weight);
  });

  return { scale, clamped, calibratedPM25 };
}
