import { EMERGENCY_REPLY, type GuardCheckResult } from "@/ai/guard/types";

export const EMERGENCY_PHRASES = [
  "chest pain",
  "pain in my chest",
  "chest tightness",
  "tight chest and cannot breathe",
  "cannot breathe",
  "can't breathe",
  "unable to breathe",
  "struggling to breathe",
  "severe breathlessness",
  "gasping for air",
  "fainted",
  "fainting",
  "passed out",
  "unconscious",
  "blue lips",
  "lips turning blue",
  "coughing up blood",
  "heart attack",
  "सीने में दर्द",
  "सीने में जकड़न",
  "सांस नहीं आ रही",
  "सांस नहीं ले पा",
  "सांस लेने में बहुत तकलीफ",
  "दम घुट रहा",
  "बेहोश",
  "होंठ नीले",
  "खांसी में खून",
  "seene mein dard",
  "chest mein dard",
  "saans nahi aa rahi",
  "saans nahi le pa",
  "saans lene mein bahut takleef",
  "dam ghut raha",
  "behosh",
  "honth neele",
  "khansi mein khoon",
];

/** CG-1: Match whole emergency phrases and return fixed urgent reply. */
export function checkEmergency(text: string): GuardCheckResult | null {
  const norm = text.toLowerCase().replace(/\s+/g, " ").trim();
  for (const phrase of EMERGENCY_PHRASES) {
    if (norm.includes(phrase)) {
      return { passed: false, code: "CG-1", reply: EMERGENCY_REPLY };
    }
  }
  return null;
}
