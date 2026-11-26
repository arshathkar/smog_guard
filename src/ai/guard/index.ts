// @req R-041, CG-1 to CG-8, Appendix F.2
// Claims guard and safety validation orchestrator

import type { GuardCheckResult } from "@/ai/guard/types";
import { checkEmergency } from "@/ai/guard/cg1-emergency";
import { checkMedical } from "@/ai/guard/cg2-medical";
import { stripLinksAndHtml } from "@/ai/guard/cg3-links";
import { checkBrandsAndPrices } from "@/ai/guard/cg4-brands";
import { checkAbsoluteClaims } from "@/ai/guard/cg5-claims";
import { checkAndSubstituteNumbers } from "@/ai/guard/cg6-numbers";
import { checkCitations, checkInstructionLeakage } from "@/ai/guard/cg7-cg8-integrity";

export {
  EMERGENCY_REPLY,
  MEDICAL_REPLY,
  SCOPE_REPLY,
  type GuardCheckResult,
  type GuardCode,
} from "@/ai/guard/types";

/** Check incoming user input before calling any language model. */
export function checkUserInput(input: string): GuardCheckResult {
  const emergency = checkEmergency(input);
  if (emergency) return emergency;

  const medical = checkMedical(input);
  if (medical) return medical;

  return { passed: true };
}

/** Validate and sanitize plain model text before returning to client. */
export function checkModelOutput(
  text: string,
  allowedCitations?: string[],
  substitutedFacts?: Record<string, string>,
): GuardCheckResult {
  const preCheck = checkUserInput(text);
  if (!preCheck.passed) return preCheck;

  let cleaned = stripLinksAndHtml(text);
  const brandErr = checkBrandsAndPrices(cleaned);
  if (brandErr) return brandErr;

  const claimErr = checkAbsoluteClaims(cleaned);
  if (claimErr) return claimErr;

  const numCheck = checkAndSubstituteNumbers(cleaned, substitutedFacts);
  if (!numCheck.passed) return { passed: false, code: numCheck.code };
  cleaned = numCheck.text;

  const citationErr = checkCitations(cleaned, allowedCitations);
  if (citationErr) return citationErr;

  const leakErr = checkInstructionLeakage(cleaned);
  if (leakErr) return leakErr;

  return { passed: true, cleanedText: cleaned };
}

function validateArrayField(
  arr: unknown[],
  allowedCitations?: string[],
  substitutedFacts?: Record<string, string>,
): { passed: boolean; cleaned?: unknown[]; error?: GuardCheckResult } {
  const out: unknown[] = [];
  for (const item of arr) {
    if (typeof item === "string") {
      const res = checkModelOutput(item, allowedCitations, substitutedFacts);
      if (!res.passed) return { passed: false, error: res };
      out.push(res.cleanedText ?? item);
    } else {
      out.push(item);
    }
  }
  return { passed: true, cleaned: out };
}

function checkCitationsArray(
  citations: unknown[],
  allowedCitations?: string[],
): GuardCheckResult | null {
  for (const cit of citations) {
    if (typeof cit !== "string" || (allowedCitations && !allowedCitations.includes(cit))) {
      return { passed: false, code: "CG-7" };
    }
  }
  return null;
}

function parseJsonRecord(rawJson: string): Record<string, unknown> | null {
  try {
    const parsedUnknown: unknown = JSON.parse(rawJson);
    if (!parsedUnknown || typeof parsedUnknown !== "object" || Array.isArray(parsedUnknown)) {
      return null;
    }
    return { ...(parsedUnknown as Record<string, unknown>) };
  } catch {
    return null;
  }
}

function sanitizeParsedFields(
  parsed: Record<string, unknown>,
  allowedCitations?: string[],
  substitutedFacts?: Record<string, string>,
): GuardCheckResult | null {
  for (const key of Object.keys(parsed)) {
    const val = parsed[key];
    if (key === "citations" || key === "ops") continue;
    if (typeof val === "string") {
      const check = checkModelOutput(val, allowedCitations, substitutedFacts);
      if (!check.passed) return check;
      parsed[key] = check.cleanedText ?? val;
    } else if (Array.isArray(val)) {
      const arrRes = validateArrayField(val, allowedCitations, substitutedFacts);
      if (!arrRes.passed) return arrRes.error ?? { passed: false };
      parsed[key] = arrRes.cleaned;
    }
  }
  return null;
}

function validateStructuredOps(ops: unknown[]): GuardCheckResult | null {
  const opsText = JSON.stringify(ops);
  const inputErr = checkUserInput(opsText);
  if (!inputErr.passed) return inputErr;
  return checkBrandsAndPrices(opsText);
}

/** Validate a structured JSON model response field-by-field through Claims Guard. */
export function checkStructuredModelOutput(
  rawJson: string,
  allowedCitations?: string[],
  substitutedFacts?: Record<string, string>,
): GuardCheckResult & { parsed?: Record<string, unknown> } {
  const parsed = parseJsonRecord(rawJson);
  if (!parsed) return { passed: false };

  if (Array.isArray(parsed.citations)) {
    const citErr = checkCitationsArray(parsed.citations, allowedCitations);
    if (citErr) return citErr;
  }

  const fieldErr = sanitizeParsedFields(parsed, allowedCitations, substitutedFacts);
  if (fieldErr) return fieldErr;

  if (Array.isArray(parsed.ops)) {
    const opsErr = validateStructuredOps(parsed.ops);
    if (opsErr) return opsErr;
  }

  return { passed: true, parsed };
}
