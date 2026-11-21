// @req R-002, R-009, R-030
// Core data model — Zod schemas and TypeScript types
import { z } from "zod";

// ─── Enums ──────────────────────────────────────────────────────────

export const AGE_BANDS = [
  "infant", "toddler", "child_3_5", "child_6_10", "teen_11_15",
  "teen_16_20", "adult_21_40", "adult_41_60", "senior_61_80", "senior_81_plus",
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
  "walk", "cycle", "two_wheeler", "auto", "e_rickshaw",
  "bus", "metro", "car", "cab", "school_bus", "none",
] as const;
export const TransportModeSchema = z.enum(TRANSPORT_MODES);
export type TransportMode = z.infer<typeof TransportModeSchema>;

export const COOKING_FUELS = ["lpg", "png", "electric", "biomass", "other"] as const;
export const HEATING_TYPES = ["none", "electric", "gas", "wood_coal", "other"] as const;
export const WASTE_TYPES = ["collected", "sometimes_burned", "composted"] as const;
export const SCHEDULE_FLEX = ["fixed", "flexible"] as const;

// ─── Block (one chunk of a daily routine) ───────────────────────────

export const BlockSchema = z.object({
  start: z.number().min(0).max(24),
  end: z.number().min(0).max(24),
  place: z.enum(["home", "school_work", "outdoors"]),
  activity: ActivityLevelSchema,
  kind: z.enum(["sleep", "home", "travel", "school", "work", "walk", "play", "exercise", "errand"]),
  mode: TransportModeSchema.optional(),
  flexible: z.boolean().default(false),
  external: z.boolean().default(false),
});
export type Block = z.infer<typeof BlockSchema>;

// ─── Member ─────────────────────────────────────────────────────────

export const SensitiveFlagsSchema = z.object({
  breathing: z.boolean().default(false),
  heart: z.boolean().default(false),
  pregnancy: z.boolean().default(false),
  extraCare: z.boolean().default(false),
});
export type SensitiveFlags = z.infer<typeof SensitiveFlagsSchema>;

export const MemberSchema = z.object({
  id: z.string(),
  name: z.string().max(40),
  ageBand: AgeBandSchema,
  sensitive: SensitiveFlagsSchema,
  blocks: z.array(BlockSchema).default([]),
});
export type Member = z.infer<typeof MemberSchema>;

// ─── Room ───────────────────────────────────────────────────────────

export const RoomSchema = z.object({
  id: z.string(),
  name: z.string().max(40),
  kind: z.enum(["living", "bedroom", "kitchen", "other"]).default("living"),
  length: z.number().positive(),
  width: z.number().positive(),
  height: z.number().positive(),
  tightness: TightnessSchema.default("average"),
  purifierCadr: z.number().min(0).optional(),
  purifierWatts: z.number().min(0).default(40),
  purifierOnHours: z.array(z.number().int().min(0).max(23)).default([]),
  windowsOpenHours: z.array(z.number().int().min(0).max(23)).default([]),
  isMain: z.boolean().default(false),
  indoorSources: z.array(z.string()).default([]),
});
export type Room = z.infer<typeof RoomSchema>;

// ─── Commute / School run ───────────────────────────────────────────

export const CommuteSchema = z.object({
  mode: TransportModeSchema.default("none"),
  km: z.number().min(0).default(0),
  daysPerWeek: z.number().min(0).max(7).default(5),
  occupants: z.number().min(1).max(10).default(1),
});
export type Commute = z.infer<typeof CommuteSchema>;

// ─── Lifestyle ──────────────────────────────────────────────────────

export const LifestyleSchema = z.object({
  cookingFuel: z.enum(COOKING_FUELS).default("lpg"),
  heating: z.enum(HEATING_TYPES).default("none"),
  waste: z.enum(WASTE_TYPES).default("collected"),
  scheduleFlex: z.enum(SCHEDULE_FLEX).default("flexible"),
  commute: CommuteSchema.optional(),
  schoolRun: CommuteSchema.optional(),
  hasRespirator: z.boolean().default(false),
  fitChecked: z.boolean().default(false),
});
export type Lifestyle = z.infer<typeof LifestyleSchema>;

// ─── Place ──────────────────────────────────────────────────────────

export const PlaceSchema = z.object({
  name: z.string(),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  timezone: z.string().default("Asia/Kolkata"),
});
export type Place = z.infer<typeof PlaceSchema>;

// ─── Air data ───────────────────────────────────────────────────────

export const AirHourSchema = z.object({
  pm25: z.number().nullable(),
  pm10: z.number().nullable(),
});
export type AirHour = z.infer<typeof AirHourSchema>;

export const AirSeriesSchema = z.object({
  hours: z.array(AirHourSchema),
  startUtc: z.string(),
  source: z.enum(["api", "sample", "manual"]),
  fetchedAt: z.number().optional(),
});
export type AirSeries = z.infer<typeof AirSeriesSchema>;

// ─── Calibration ────────────────────────────────────────────────────

export const CalibrationSchema = z
  .object({
    pm25: z.number().min(1).max(2000),
    timestamp: z.number(),
  })
  .nullable();
export type Calibration = z.infer<typeof CalibrationSchema>;

// ─── Community ──────────────────────────────────────────────────────

export const SharedRoomSchema = z.object({
  name: z.string(),
  length: z.number().positive(),
  width: z.number().positive(),
  height: z.number().positive(),
  unitCadr: z.number().min(0).default(240),
});

export const CommunitySchema = z.object({
  enabled: z.boolean().default(false),
  type: z.enum(["housing", "school", "workplace"]).nullable().default(null),
  units: z.number().min(1).default(1),
  outdoorWorkers: z.number().min(0).default(0),
  sources: z.array(z.string()).default([]),
  sharedRooms: z.array(SharedRoomSchema).default([]),
});
export type Community = z.infer<typeof CommunitySchema>;

// ─── Preferences ────────────────────────────────────────────────────

export const PreferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).default("system"),
  glassReduced: z.boolean().default(false),
  contrastHigh: z.boolean().default(false),
  textSize: z.enum(["normal", "large", "larger"]).default("normal"),
  motionReduced: z.boolean().default(false),
  aiEnabled: z.boolean().default(true),
});
export type Preferences = z.infer<typeof PreferencesSchema>;

// ─── Full persisted state ───────────────────────────────────────────

export const AppStateSchema = z.object({
  version: z.literal(1),
  members: z.array(MemberSchema).default([]),
  rooms: z.array(RoomSchema).default([]),
  lifestyle: LifestyleSchema,
  place: PlaceSchema.nullable().default(null),
  air: AirSeriesSchema.nullable().default(null),
  calibration: CalibrationSchema.default(null),
  community: CommunitySchema,
  preferences: PreferencesSchema,
  setupComplete: z.boolean().default(false),
  sampleMode: z.boolean().default(false),
});
export type AppState = z.infer<typeof AppStateSchema>;

export const STORAGE_KEY = "smogguard.state.v1";

// ─── Helpers ────────────────────────────────────────────────────────

const SENSITIVE_BANDS: ReadonlySet<AgeBand> = new Set([
  "infant", "toddler", "child_3_5", "child_6_10", "teen_11_15",
  "senior_61_80", "senior_81_plus",
]);

export function isSensitiveByAge(band: AgeBand): boolean {
  return SENSITIVE_BANDS.has(band);
}

export function isSensitive(member: Member): boolean {
  return (
    isSensitiveByAge(member.ageBand) ||
    member.sensitive.breathing ||
    member.sensitive.heart ||
    member.sensitive.pregnancy ||
    member.sensitive.extraCare
  );
}

export function roomVolume(room: Room): number {
  return room.length * room.width * room.height;
}
