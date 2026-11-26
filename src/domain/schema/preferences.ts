import { z } from "zod";
import { MemberSchema, RoomSchema } from "@/domain/schema/household";
import { CommunitySchema, LifestyleSchema } from "@/domain/schema/lifestyle";
import { AirSeriesSchema, CalibrationSchema, PlaceSchema } from "@/domain/schema/environment";

export const PreferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).default("system"),
  glassReduced: z.boolean().default(false),
  contrastHigh: z.boolean().default(false),
  textSize: z.enum(["normal", "large", "larger"]).default("normal"),
  motionReduced: z.boolean().default(false),
  aiEnabled: z.boolean().default(true),
});
export type Preferences = z.infer<typeof PreferencesSchema>;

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
