export const EMERGENCY_REPLY =
  "This may be urgent. Please call your local emergency number or go to the nearest hospital now.";

export const MEDICAL_REPLY = "I can't give medical advice. Please ask a doctor.";

export const SCOPE_REPLY =
  "I can help with air quality, indoor air, daily routines and cleaner alternatives. For anything else, please ask an expert.";

export type GuardCode = "CG-1" | "CG-2" | "CG-3" | "CG-4" | "CG-5" | "CG-6" | "CG-7" | "CG-8";

export interface GuardCheckResult {
  passed: boolean;
  code?: GuardCode;
  reply?: string;
  cleanedText?: string;
}
