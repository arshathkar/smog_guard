import { z } from "zod";

export const AGE_BANDS = [
  "infant",
  "toddler",
  "child_3_5",
  "child_6_10",
  "teen_11_15",
  "teen_16_20",
  "adult_21_40",
  "adult_41_60",
  "senior_61_80",
  "senior_81_plus",
] as const;
export const AgeBandSchema = z.enum(AGE_BANDS);
export type AgeBand = z.infer<typeof AgeBandSchema>;

export const ACTIVITY_LEVELS = ["sleep", "sedentary", "light", "moderate", "high"] as const;
export const ActivityLevelSchema = z.enum(ACTIVITY_LEVELS);
export type ActivityLevel = z.infer<typeof ActivityLevelSchema>;

export const CATEGORIES = ["good", "satisfactory", "moderate", "poor", "very_poor", "severe"] as const;
export const CategorySchema = z.enum(CATEGORIES);
export type Category = z.infer<typeof CategorySchema>;

export const TIGHTNESS_VALUES = ["tight", "average", "leaky"] as const;
export const TightnessSchema = z.enum(TIGHTNESS_VALUES);
export type Tightness = z.infer<typeof TightnessSchema>;

export const TRANSPORT_MODES = [
  "walk",
  "cycle",
  "two_wheeler",
  "auto",
  "e_rickshaw",
  "bus",
  "metro",
  "car",
  "cab",
  "school_bus",
  "none",
] as const;
export const TransportModeSchema = z.enum(TRANSPORT_MODES);
export type TransportMode = z.infer<typeof TransportModeSchema>;

export const COOKING_FUELS = ["lpg", "png", "electric", "biomass", "other"] as const;
export const HEATING_TYPES = ["none", "electric", "gas", "wood_coal", "other"] as const;
export const WASTE_TYPES = ["collected", "sometimes_burned", "composted"] as const;
export const SCHEDULE_FLEX = ["fixed", "flexible"] as const;
