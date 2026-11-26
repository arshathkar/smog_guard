import { z } from "zod";

export const FactorSchema = z.object({
  id: z.string(),
  name: z.string(),
  value: z.number(),
  low: z.number(),
  high: z.number(),
  unit: z.string(),
  source: z.string(),
  status: z.enum(["verified", "secondary", "seed"]),
  confidence: z.enum(["high", "medium", "low"]),
  note: z.string(),
});

export type Factor = z.infer<typeof FactorSchema>;
