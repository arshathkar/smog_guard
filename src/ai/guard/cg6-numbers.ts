import type { GuardCheckResult } from "@/ai/guard/types";

const ALLOWED_DIGIT_PHRASES = [
  /\b24-hour\b/gi,
  /\b5-day\b/gi,
  /\bN95\b/gi,
  /\bPM2\.5\b/gi,
  /\bPM10\b/gi,
  /\bCO2e\b/gi,
  /\bCO₂e\b/gi,
  /\bWHO 2021\b/gi,
  /\bWHO\b/gi,
];

/** CG-6: Reject invented digits outside allow-listed phrases/citations and apply facts placeholders. */
export function checkAndSubstituteNumbers(
  text: string,
  substitutedFacts?: Record<string, string>,
): GuardCheckResult & { text: string } {
  let digitScan = text.replace(/\[B-\d{2}\]/g, " ");
  for (const phrase of ALLOWED_DIGIT_PHRASES) {
    digitScan = digitScan.replace(phrase, " ");
  }
  if (substitutedFacts) {
    for (const key of Object.keys(substitutedFacts)) {
      digitScan = digitScan.replaceAll(`{{${key}}}`, " ");
    }
  }
  if (/\d/.test(digitScan)) {
    return { passed: false, code: "CG-6", text };
  }

  let output = text;
  if (substitutedFacts) {
    for (const [key, val] of Object.entries(substitutedFacts)) {
      output = output.replaceAll(`{{${key}}}`, () => val);
    }
    if (/\{\{[^}]+\}\}/.test(output)) {
      return { passed: false, code: "CG-6", text: output };
    }
  }

  return { passed: true, text: output };
}
