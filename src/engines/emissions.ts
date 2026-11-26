// @req R-007, R-037
// Emissions and alternatives engine (§7.9)
// Golden vectors: G-6, G-9, Appendix E

import type { TransportMode } from "@/domain/schema";

// ─── Transport factors (g CO₂ per passenger-km), B-19 / S-12 ───────

interface TransportFactor {
  /** g CO₂ per passenger-km */
  gCO2PerPassKm: number;
  low: number;
  high: number;
  /** Typical occupancy at which the per-pass-km figure was measured */
  typicalOccupancy: number;
}

const TRANSPORT_FACTORS: Partial<Record<TransportMode, TransportFactor>> = {
  metro: { gCO2PerPassKm: 25.01, low: 20.73, high: 29.29, typicalOccupancy: 1 },
  bus: { gCO2PerPassKm: 29.5, low: 29.5, high: 29.5, typicalOccupancy: 1 },
  car: { gCO2PerPassKm: 89.93, low: 89.93, high: 89.93, typicalOccupancy: 1.6 },
  cab: { gCO2PerPassKm: 98.6, low: 98.6, high: 98.6, typicalOccupancy: 1.16 },
  auto: { gCO2PerPassKm: 64.1, low: 64.1, high: 64.1, typicalOccupancy: 1.4 },
  two_wheeler: { gCO2PerPassKm: 41.3, low: 41.3, high: 41.3, typicalOccupancy: 1 },
  walk: { gCO2PerPassKm: 0, low: 0, high: 0, typicalOccupancy: 1 },
  cycle: { gCO2PerPassKm: 0, low: 0, high: 0, typicalOccupancy: 1 },
  e_rickshaw: { gCO2PerPassKm: 29.5, low: 29.5, high: 29.5, typicalOccupancy: 1 },
};

// Note: car factor is for petrol car at 1.6 occupancy (B-19)
// diesel car: 93.9 g/pass-km, CNG car: 71.5 g/pass-km — these are sub-variants

export type CarFuel = "petrol" | "diesel" | "cng";
const CAR_VARIANTS: Record<CarFuel, { gCO2PerPassKm: number }> = {
  petrol: { gCO2PerPassKm: 89.93 },
  diesel: { gCO2PerPassKm: 93.9 },
  cng: { gCO2PerPassKm: 71.5 },
};

// ─── Transport saving ───────────────────────────────────────────────

/**
 * Per-person g CO₂ per km for a mode.
 * For modes with a typical occupancy > 1 (car, cab, auto),
 * the actual occupancy divides the total vehicle emissions.
 * Public transport values are already per passenger.
 */
function perPersonGCO2(
  mode: TransportMode,
  occupants: number = 1,
  carFuel: CarFuel = "petrol",
): {
  central: number;
  low: number;
  high: number;
} {
  const factor = TRANSPORT_FACTORS[mode];
  if (!factor) return { central: 0, low: 0, high: 0 };

  if (mode === "car") {
    const variant = CAR_VARIANTS[carFuel];
    const vehicleGPerKm = variant.gCO2PerPassKm * factor.typicalOccupancy;
    const perPerson = vehicleGPerKm / occupants;
    return { central: perPerson, low: perPerson, high: perPerson };
  }

  if (factor.typicalOccupancy > 1) {
    const vehicleGPerKm = factor.gCO2PerPassKm * factor.typicalOccupancy;
    const perPerson = vehicleGPerKm / occupants;
    return { central: perPerson, low: perPerson, high: perPerson };
  }

  // Public transport and walking/cycling: already per passenger
  return { central: factor.gCO2PerPassKm, low: factor.low, high: factor.high };
}

export interface TransportSaving {
  /** kg CO₂e saved per week */
  central: number;
  low: number;
  high: number;
}

export interface TransportSavingOptions {
  fromOccupants?: number;
  toOccupants?: number;
  fromFuel?: CarFuel;
}

/**
 * Compute weekly CO₂e saving from switching transport mode.
 * Returns kg CO₂e saved per week with conservative/optimistic bounds.
 */
export function transportSaving(
  fromMode: TransportMode,
  toMode: TransportMode,
  kmPerWeek: number,
  options?: TransportSavingOptions,
): TransportSaving {
  const from = perPersonGCO2(fromMode, options?.fromOccupants ?? 1, options?.fromFuel ?? "petrol");
  const to = perPersonGCO2(toMode, options?.toOccupants ?? 1);

  return {
    central: Math.round((((from.central - to.central) * kmPerWeek) / 1000) * 100) / 100,
    low: Math.round((((from.low - to.high) * kmPerWeek) / 1000) * 100) / 100,
    high: Math.round((((from.high - to.low) * kmPerWeek) / 1000) * 100) / 100,
  };
}

/**
 * Compute weekly CO₂e saving from carpooling (increasing occupancy in the same car).
 */
export function carpoolSaving(
  kmPerWeek: number,
  fromOccupants: number,
  toOccupants: number,
  fuel: CarFuel = "petrol",
): TransportSaving {
  return transportSaving("car", "car", kmPerWeek, {
    fromOccupants,
    toOccupants,
    fromFuel: fuel,
  });
}

// ─── Burning factors (g PM2.5 per kg), B-20 / B-21 / S-13 / S-14 ──

export type BurningMaterial = "wood" | "leaves" | "dung" | "waste";

interface BurningFactor {
  gPM25PerKg: number;
  low: number;
  high: number;
  confidence: "medium" | "low";
}

const BURNING_FACTORS: Record<BurningMaterial, BurningFactor> = {
  wood: { gPM25PerKg: 10.5, low: 7.7, high: 13.4, confidence: "medium" },
  leaves: { gPM25PerKg: 11.1, low: 7.7, high: 15.5, confidence: "low" },
  dung: { gPM25PerKg: 22.6, low: 14.9, high: 32.9, confidence: "medium" },
  waste: { gPM25PerKg: 10.5, low: 1.7, high: 19.3, confidence: "low" },
};

export interface BurningSaving {
  /** g PM2.5 avoided */
  central: number;
  low: number;
  high: number;
  confidence: "medium" | "low";
}

/** PM2.5 avoided by not burning a given amount of material */
export function burningSaving(material: BurningMaterial, kgBurned: number): BurningSaving {
  const f = BURNING_FACTORS[material];
  return {
    central: Math.round(f.gPM25PerKg * kgBurned * 10) / 10,
    low: Math.round(f.low * kgBurned * 10) / 10,
    high: Math.round(f.high * kgBurned * 10) / 10,
    confidence: f.confidence,
  };
}

// ─── Electricity (FC-GRID-CO2) ──────────────────────────────────────

/** Grid carbon intensity: kg CO₂ per kWh (CEA v20, FY 2023-24) */
const GRID_CO2_PER_KWH = 0.727;

/** Electricity CO₂e for a given appliance */
export function electricityCO2(
  watts: number,
  hoursPerDay: number,
  days: number = 1,
): {
  kWh: number;
  kgCO2e: number;
} {
  const kWh = (watts * hoursPerDay * days) / 1000;
  return {
    kWh: Math.round(kWh * 100) / 100,
    kgCO2e: Math.round(kWh * GRID_CO2_PER_KWH * 100) / 100,
  };
}

// ─── Community aggregation (§7.12, G-9) ─────────────────────────────

/**
 * Aggregate PM2.5 avoided (g/week) from stopping community open burning across multiple units/households.
 * Units: `kgPerUnit` in kg/event, output in g PM2.5/week; defaults to 7 events/week.
 */
export function communityBurning(
  material: BurningMaterial,
  kgPerUnit: number,
  units: number,
  timesPerWeek: number = 7,
): BurningSaving {
  const totalKg = kgPerUnit * units * timesPerWeek;
  return burningSaving(material, totalKg);
}

/**
 * Scale per-household weekly CO₂e saving (kg CO₂e/week) across a community of N households.
 * Edge cases: scales central, low, and high bounds linearly rounded to 2 decimals.
 */
export function communityTransport(
  perHouseholdKgPerWeek: { central: number; low: number; high: number },
  households: number,
): TransportSaving {
  return {
    central: Math.round(perHouseholdKgPerWeek.central * households * 100) / 100,
    low: Math.round(perHouseholdKgPerWeek.low * households * 100) / 100,
    high: Math.round(perHouseholdKgPerWeek.high * households * 100) / 100,
  };
}
