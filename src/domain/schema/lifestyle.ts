import { z } from "zod";
import {
  COOKING_FUELS,
  HEATING_TYPES,
  SCHEDULE_FLEX,
  TransportModeSchema,
  WASTE_TYPES,
} from "@/domain/schema/enums";

export const CommuteSchema = z.object({
  mode: TransportModeSchema.default("none"),
  km: z.number().min(0).default(0),
  daysPerWeek: z.number().min(0).max(7).default(5),
  occupants: z.number().min(1).max(10).default(1),
});
export type Commute = z.infer<typeof CommuteSchema>;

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
