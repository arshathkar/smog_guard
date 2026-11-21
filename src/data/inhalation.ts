// @req R-036
// EPA Exposure Factors Handbook (2011), Table 6-2
// Recommended short-term inhalation rates, means for males and females combined
// Converted to m³ per hour (original × 60). Bands that span two EPA groups are averaged.
// Source: S-06, verified 18 Nov 2026. Activity-name mapping is an app convention (seed).

import type { AgeBand, ActivityLevel } from "@/domain/schema";

/**
 * Inhalation rate in m³ per hour, indexed by [AgeBand][ActivityLevel].
 * Values from Appendix C.4 of the PRD.
 */
export const INHALATION_RATES: Record<AgeBand, Record<ActivityLevel, number>> = {
  infant:         { sleep: 0.180, sedentary: 0.186, light: 0.456, moderate: 0.840, high: 1.560 },
  toddler:        { sleep: 0.273, sedentary: 0.285, light: 0.720, moderate: 1.260, high: 2.310 },
  child_3_5:      { sleep: 0.258, sedentary: 0.270, light: 0.660, moderate: 1.260, high: 2.220 },
  child_6_10:     { sleep: 0.270, sedentary: 0.288, light: 0.660, moderate: 1.320, high: 2.520 },
  teen_11_15:     { sleep: 0.300, sedentary: 0.324, light: 0.780, moderate: 1.500, high: 2.940 },
  teen_16_20:     { sleep: 0.294, sedentary: 0.318, light: 0.720, moderate: 1.560, high: 2.940 },
  adult_21_40:    { sleep: 0.267, sedentary: 0.255, light: 0.720, moderate: 1.590, high: 2.970 },
  adult_41_60:    { sleep: 0.306, sedentary: 0.294, light: 0.780, moderate: 1.710, high: 3.150 },
  senior_61_80:   { sleep: 0.315, sedentary: 0.297, light: 0.720, moderate: 1.530, high: 2.820 },
  senior_81_plus: { sleep: 0.312, sedentary: 0.294, light: 0.720, moderate: 1.500, high: 2.880 },
};
