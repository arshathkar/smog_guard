import { z } from "zod";

export const ActionSchema = z.object({
  id: z.string().min(1),
  group: z.enum(["routine", "indoor", "switch", "community"]),
  title: z.string().min(1),
  effect: z.enum(["exposure", "emissions", "qualitative"]),
  effort: z.number().min(0).max(1),
  cost: z.number().min(0).max(1),
  confidence: z.enum(["high", "medium", "low"]).nullable(),
  evidence: z.array(z.string().regex(/^B-\d{2}$/)).min(1),
  gate: z.string().nullable(),
});

export type Action = z.infer<typeof ActionSchema>;
