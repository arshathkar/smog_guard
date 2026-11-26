import { z } from "zod";
import {
  ActivityLevelSchema,
  AgeBandSchema,
  TightnessSchema,
  TransportModeSchema,
  type AgeBand,
} from "@/domain/schema/enums";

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

const SENSITIVE_BANDS: ReadonlySet<AgeBand> = new Set([
  "infant",
  "toddler",
  "child_3_5",
  "child_6_10",
  "teen_11_15",
  "senior_61_80",
  "senior_81_plus",
]);

/** Return whether an age band is automatically classified as sensitive. */
export function isSensitiveByAge(band: AgeBand): boolean {
  return SENSITIVE_BANDS.has(band);
}

/** Return whether a household member requires sensitive-group precautions. */
export function isSensitive(member: Member): boolean {
  return (
    isSensitiveByAge(member.ageBand) ||
    member.sensitive.breathing ||
    member.sensitive.heart ||
    member.sensitive.pregnancy ||
    member.sensitive.extraCare
  );
}

/** Calculate room volume in cubic metres (length x width x height). */
export function roomVolume(room: Room): number {
  return room.length * room.width * room.height;
}
