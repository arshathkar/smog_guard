import { describe, expect, it } from "vitest";
import { redactText } from "@/ai/redact";

describe("redactText PII scrubbing", () => {
  it("returns empty string cleanly on empty input", () => {
    expect(redactText("")).toBe("");
  });

  it("redacts emails, Indian phones, 12-digit IDs, and 6-digit PIN codes", () => {
    const input =
      "Email me at meera.test+home@example.co.in or call +91 98765 43210 / 8812345678. " +
      "ID 4444 5555 6666 near PIN 110001.";
    const scrubbed = redactText(input);
    expect(scrubbed).toContain("[EMAIL]");
    expect(scrubbed).toContain("[PHONE]");
    expect(scrubbed).toContain("[ID_NUMBER]");
    expect(scrubbed).toContain("[PIN_CODE]");
    expect(scrubbed).not.toContain("meera.test");
    expect(scrubbed).not.toContain("98765");
    expect(scrubbed).not.toContain("110001");
  });

  it("redacts URLs, coordinates, and household member names of length >= 2", () => {
    const input = "Check https://my-home.example.com/status near 28.6139, 77.2090 for Aarav and R.";
    const scrubbed = redactText(input, { memberNames: ["Aarav", "R"] });
    expect(scrubbed).toContain("[URL]");
    expect(scrubbed).toContain("[COORDINATES]");
    expect(scrubbed).toContain("[NAME]");
    expect(scrubbed).not.toContain("Aarav");
    expect(scrubbed).toContain("and R.");
  });
});
