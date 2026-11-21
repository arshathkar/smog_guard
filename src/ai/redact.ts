// @req R-018, R-043, SC-REDACT
// Redaction before any AI call (§11.4)
// Replaces personal and sensitive data with tokens:
// email, phone numbers, 12-digit identity numbers, 6-digit postal codes, URLs, coordinates, and names.

export interface RedactOptions {
  memberNames?: string[];
}

/**
 * Pure function to redact personal identifiable information (PII)
 */
export function redactText(text: string, options?: RedactOptions): string {
  if (!text) return "";

  let out = text;

  // 1. Redact Email addresses
  out = out.replace(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    "[EMAIL]"
  );

  // 2. Redact Phone numbers (Indian 10-digit, +91, with or without spaces/dashes)
  out = out.replace(
    /(?:\+91[\s-]?)?(?:[6789]\d{9}|[6789]\d{4}[\s-]?\d{5})/g,
    "[PHONE]"
  );

  // 3. Redact 12-digit identity number patterns (e.g. Aadhaar: 4444 5555 6666)
  out = out.replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, "[ID_NUMBER]");

  // 4. Redact 6-digit Indian PIN codes (e.g. 110001, 201301)
  out = out.replace(/\b[1-9]\d{5}\b/g, "[PIN_CODE]");

  // 5. Redact URLs
  out = out.replace(
    /https?:\/\/[^\s$.?#].[^\s]*/gi,
    "[URL]"
  );

  // 6. Redact explicit coordinates (e.g. 28.6139, 77.2090)
  out = out.replace(
    /\b[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)\b/g,
    "[COORDINATES]"
  );

  // 7. Redact known household member names/nicknames if supplied
  if (options?.memberNames) {
    for (const name of options.memberNames) {
      if (name && name.length >= 2) {
        const regex = new RegExp(`\\b${escapeRegExp(name)}\\b`, "gi");
        out = out.replace(regex, "[NAME]");
      }
    }
  }

  return out;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
