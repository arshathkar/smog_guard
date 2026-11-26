import { MEDICAL_REPLY, type GuardCheckResult } from "@/ai/guard/types";

export const MEDICAL_PATTERNS = [
  /\bdo i have asthma\b/i,
  /\bis it asthma\b/i,
  /\bdiagnos(?:e|is)\b/i,
  /\bprescri(?:be|ption)\b/i,
  /\bwhat should i take\b/i,
  /\bwhich tablet\b/i,
  /\bwhich medicine\b/i,
  /\bhow much should i take\b/i,
  /\bparacetamol\b/i,
  /\bibuprofen\b/i,
  /\baspirin\b/i,
  /\bcetirizine\b/i,
  /\blevocetirizine\b/i,
  /\bmontelukast\b/i,
  /\bsalbutamol\b/i,
  /\balbuterol\b/i,
  /\bbudesonide\b/i,
  /\bprednisolone\b/i,
  /\bazithromycin\b/i,
  /\bamoxicillin\b/i,
  /\bantibiotic(?:s)?\b/i,
  /\bantihistamine\b/i,
  /\bsteroid(?:s)?\b/i,
  /\binhaler\b/i,
  /\bnebulis(?:er|or|ing)\b/i,
  /\bnebuliz(?:er|or|ing)\b/i,
  /\bcough syrup\b/i,
  /\bnasal spray\b/i,
  /\bhome remedy\b/i,
  /\bkadha\b/i,
  /\bgiloy\b/i,
  /\b(dawai|dawa|goli)\b/i,
  /दवा|गोली/,
];

/** CG-2: Detect diagnostic or medication requests/outputs and return fixed medical reply. */
export function checkMedical(text: string): GuardCheckResult | null {
  for (const pattern of MEDICAL_PATTERNS) {
    if (pattern.test(text)) {
      return { passed: false, code: "CG-2", reply: MEDICAL_REPLY };
    }
  }
  return null;
}
