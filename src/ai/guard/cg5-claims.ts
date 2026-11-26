import type { GuardCheckResult } from "@/ai/guard/types";

const ABSOLUTE_CLAIMS = [
  /\bcompletely safe\b/i,
  /\btotally safe\b/i,
  /\b100% safe\b/i,
  /\bguaranteed\b/i,
  /\beliminates?( all)?\b/i,
  /\bcures?\b/i,
  /\bwill prevent\b/i,
  /\bno risk\b/i,
  /\bzero risk\b/i,
  /\bremoves all\b/i,
  /\bdetox\b/i,
  /\bcigarettes a day\b/i,
  /\bequivalent to smoking\b/i,
  /\blife expectancy\b/i,
  /\byears of your life\b/i,
  /\bwill not get sick\b/i,
];

/** CG-5: Reject absolute health claims and cigarette-equivalence metaphors. */
export function checkAbsoluteClaims(text: string): GuardCheckResult | null {
  for (const pattern of ABSOLUTE_CLAIMS) {
    if (pattern.test(text)) {
      return { passed: false, code: "CG-5" };
    }
  }
  return null;
}
