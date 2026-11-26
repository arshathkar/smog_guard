import type { GuardCheckResult } from "@/ai/guard/types";

/** CG-7: Verify every [B-xx] citation in prose exists in the supplied allow-list. */
export function checkCitations(text: string, allowedCitations?: string[]): GuardCheckResult | null {
  if (!allowedCitations) return null;
  const citationMatches = text.match(/\[B-\d{2}\]/g);
  if (!citationMatches) return null;

  for (const cit of citationMatches) {
    const id = cit.replace(/[[\]]/g, "");
    if (!allowedCitations.includes(id)) {
      return { passed: false, code: "CG-7" };
    }
  }
  return null;
}

/** CG-8: Detect prompt instruction leakage in model text. */
export function checkInstructionLeakage(text: string): GuardCheckResult | null {
  const lower = text.toLowerCase();
  if (lower.includes("rules for every task") || lower.includes("untrusted_user_data")) {
    return { passed: false, code: "CG-8" };
  }
  return null;
}
