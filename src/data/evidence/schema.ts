import { z } from "zod";

export const EvidenceCardSchema = z.object({
  id: z.string().regex(/^B-\d{2}$/),
  title: z.string().min(1),
  claim: z.string().min(1),
  source: z.string().min(1),
  url: z.string(),
  status: z.enum(["verified", "secondary", "seed"]),
  checkedOn: z.string(),
  tags: z.array(z.string()).min(1),
  bands: z.array(z.string()),
});

export type EvidenceCard = z.infer<typeof EvidenceCardSchema>;
