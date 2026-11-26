// @req R-035
// Purifier sizing engine
// eACH thresholds: 4.8 and 7.5 from AHAM (S-04); 2.0 boundary is an app convention (seed)
// Golden vectors: G-7, Appendix E

// ─── Types ──────────────────────────────────────────────────────────

type PurifierTier = "too_small" | "partial" | "recommended" | "smoke_grade";

export interface PurifierResult {
  /** Effective air changes per hour, 2 decimals */
  eACH: number;
  tier: PurifierTier;
  /** Max room volume (m³) this CADR suits for 4.8 eACH, 1 decimal */
  maxVolumeFor4_8: number;
  /** CADR needed for 4.8 eACH in this room, rounded */
  neededCADR4_8: number;
  /** CADR needed for 7.5 eACH in this room, rounded */
  neededCADR7_5: number;
}

// ─── Engine ─────────────────────────────────────────────────────────

function tierFromEACH(eACH: number): PurifierTier {
  if (eACH >= 7.5) return "smoke_grade";
  if (eACH >= 4.8) return "recommended";
  if (eACH >= 2.0) return "partial";
  return "too_small";
}

/**
 * Compute purifier sizing metrics (eACH in hr⁻¹, tiers, and required CADR in m³/h) for a room volume (m³).
 * Edge cases: returns "too_small" when eACH < 2.0; expects positive `volumeM3`.
 */
export function purifierSizing(cadrM3h: number, volumeM3: number): PurifierResult {
  const eACH = cadrM3h / volumeM3;
  return {
    eACH: Math.round(eACH * 100) / 100,
    tier: tierFromEACH(eACH),
    maxVolumeFor4_8: Math.round((cadrM3h / 4.8) * 10) / 10,
    neededCADR4_8: Math.round(4.8 * volumeM3),
    neededCADR7_5: Math.round(7.5 * volumeM3),
  };
}

/**
 * Calculate integer number of purifier units of a given `unitCADR` (m³/h) required to reach `targetEACH` (hr⁻¹).
 * Edge cases: rounds unit count upward with `Math.ceil` and returns achieved eACH.
 */
export function unitsNeeded(
  targetEACH: number,
  unitCADR: number,
  volumeM3: number,
): { units: number; eACH: number } {
  const units = Math.ceil((targetEACH * volumeM3) / unitCADR);
  const achieved = Math.round(((units * unitCADR) / volumeM3) * 100) / 100;
  return { units, eACH: achieved };
}

/**
 * Compute daily purifier energy use (kWh/day) and electricity CO₂e emissions (kg CO₂e/day).
 * Units: power in watts, runtime in hours/day, grid factor in kg CO₂/kWh (default 0.727).
 */
export function purifierElectricity(
  watts: number,
  hoursPerDay: number,
  gridCO2PerKWh: number = 0.727,
): { kWhPerDay: number; kgCO2ePerDay: number } {
  const kWh = (watts * hoursPerDay) / 1000;
  return {
    kWhPerDay: Math.round(kWh * 100) / 100,
    kgCO2ePerDay: Math.round(kWh * gridCO2PerKWh * 100) / 100,
  };
}
