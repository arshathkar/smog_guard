// @req R-041, CG-1 to CG-8, Appendix F.2
// Claims guard and safety validation

export const EMERGENCY_REPLY =
  "This may be urgent. Please call your local emergency number or go to the nearest hospital now.";

export const MEDICAL_REPLY =
  "I can't give medical advice. Please ask a doctor.";

export const SCOPE_REPLY =
  "I can help with air quality, indoor air, daily routines and cleaner alternatives. For anything else, please ask an expert.";

// ─── CG-1: Emergency Phrases (whole-phrase matching) ────────────────
const EMERGENCY_PHRASES = [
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
  // Hindi & Hinglish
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

// ─── CG-2: Medical / Diagnosis / Prescription words ────────────────
const MEDICAL_PATTERNS = [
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

// ─── CG-4: Brands & Prices ──────────────────────────────────────────
const BLOCKED_BRANDS = [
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

// ─── CG-5: Absolute Claims ─────────────────────────────────────────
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

// ─── Allow-listed digits in text (CG-6) ──────────────────────────────
const ALLOWED_DIGIT_PHRASES = [
  /24-hour/gi,
  /5-day/gi,
  /N95/gi,
  /PM2\.5/gi,
  /PM10/gi,
  /CO2e/gi,
  /WHO 2021/gi,
  /WHO/gi,
];

export interface GuardCheckResult {
  passed: boolean;
  code?: "CG-1" | "CG-2" | "CG-3" | "CG-4" | "CG-5" | "CG-6" | "CG-7" | "CG-8";
  reply?: string;
  cleanedText?: string;
}

/**
 * Check incoming user input before calling any model
 */
export function checkUserInput(input: string): GuardCheckResult {
  const norm = input.toLowerCase().replace(/\s+/g, " ").trim();

  // CG-1: Emergency check
  for (const phrase of EMERGENCY_PHRASES) {
    if (norm.includes(phrase)) {
      return {
        passed: false,
        code: "CG-1",
        reply: EMERGENCY_REPLY,
      };
    }
  }

  // CG-2: Medical advice request
  for (const pattern of MEDICAL_PATTERNS) {
    if (pattern.test(norm)) {
      return {
        passed: false,
        code: "CG-2",
        reply: MEDICAL_REPLY,
      };
    }
  }

  return { passed: true };
}

/**
 * Validate and sanitize model output before returning to client
 */
export function checkModelOutput(
  text: string,
  allowedCitations?: string[],
  substitutedFacts?: Record<string, string>,
): GuardCheckResult {
  let cleaned = text;

  // CG-1: Emergency in output
  for (const phrase of EMERGENCY_PHRASES) {
    if (cleaned.toLowerCase().includes(phrase)) {
      return { passed: false, code: "CG-1", reply: EMERGENCY_REPLY };
    }
  }

  // CG-2: Medical content in output
  for (const pattern of MEDICAL_PATTERNS) {
    if (pattern.test(cleaned)) {
      return { passed: false, code: "CG-2", reply: MEDICAL_REPLY };
    }
  }

  // CG-3: Strip links, images, HTML tags, markdown links
  cleaned = cleaned.replace(/<[^>]+>/g, ""); // strip HTML
  cleaned = cleaned.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"); // strip markdown links
  cleaned = cleaned.replace(/https?:\/\/[^\s]+/g, ""); // strip raw URLs

  // CG-4: Check brands and prices
  for (const brand of BLOCKED_BRANDS) {
    if (brand.test(cleaned)) {
      return { passed: false, code: "CG-4" };
    }
  }

  // CG-5: Check absolute claims
  for (const abs of ABSOLUTE_CLAIMS) {
    if (abs.test(cleaned)) {
      return { passed: false, code: "CG-5" };
    }
  }

  // CG-7: Check citation integrity
  if (allowedCitations) {
    const citationMatches = cleaned.match(/\[B-\d{2}\]/g);
    if (citationMatches) {
      for (const cit of citationMatches) {
        const id = cit.replace(/[[\]]/g, "");
        if (!allowedCitations.includes(id)) {
          return { passed: false, code: "CG-7" };
        }
      }
    }
  }

  // CG-8: Instruction leakage
  if (
    cleaned.toLowerCase().includes("rules for every task") ||
    cleaned.toLowerCase().includes("untrusted_user_data")
  ) {
    return { passed: false, code: "CG-8" };
  }

  return { passed: true, cleanedText: cleaned };
}
