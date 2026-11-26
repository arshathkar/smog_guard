import type { GuardCheckResult } from "@/ai/guard/types";

export const BLOCKED_BRANDS = [
  /\bdyson\b/i,
  /\bphilips\b/i,
  /\bxiaomi\b/i,
  /\bhoneywell\b/i,
  /\bsharp\b/i,
  /\bcoway\b/i,
  /\bblueair\b/i,
  /\biqair\b/i,
  /\beureka forbes\b/i,
  /\bkent\b/i,
  /\bhavells\b/i,
  /\batomberg\b/i,
  /\bamazon\b/i,
  /\bflipkart\b/i,
  /[₹]\s*\d+/,
  /\b(rs\.?|rupees?)\s*\d+/i,
  /\b\d+\s*rupees?\b/i,
];

/** CG-4: Block commercial brands, marketplaces, and currency price patterns. */
export function checkBrandsAndPrices(text: string): GuardCheckResult | null {
  for (const brand of BLOCKED_BRANDS) {
    if (brand.test(text)) {
      return { passed: false, code: "CG-4" };
    }
  }
  return null;
}
