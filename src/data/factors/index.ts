// @req R-037
// Factor tables — Appendix C of the PRD
// Every number an engine uses that is not a user input

import { AIR_BURNING_FACTORS } from "@/data/factors/air-burning";
import { TRANSPORT_FACTOR_ROWS } from "@/data/factors/transport";
import { INDOOR_MODEL_FACTORS } from "@/data/factors/indoor";
import { PURIFIER_EXPOSURE_FACTORS } from "@/data/factors/purifier-exposure";
import { RANKER_FACTORS } from "@/data/factors/ranker";
import type { Factor } from "@/data/factors/schema";

export { FactorSchema, type Factor } from "@/data/factors/schema";

/** Complete registry of empirical model factors across AQI, indoor, exposure, emissions, and ranking. */
export const FACTORS: Factor[] = [
  ...AIR_BURNING_FACTORS,
  ...TRANSPORT_FACTOR_ROWS,
  ...INDOOR_MODEL_FACTORS,
  ...PURIFIER_EXPOSURE_FACTORS,
  ...RANKER_FACTORS,
];

/** Look up a modeling factor by id (e.g. "FC-GRID-CO2"). Returns `undefined` when missing. */
export function findFactor(id: string): Factor | undefined {
  return FACTORS.find((f) => f.id === id);
}
