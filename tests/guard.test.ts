import { describe, expect, it } from "vitest";
import {
  EMERGENCY_REPLY,
  MEDICAL_REPLY,
  SCOPE_REPLY,
  checkModelOutput,
  checkStructuredModelOutput,
  checkUserInput,
  type GuardCode,
} from "@/ai/guard";

describe("CG-1 and CG-2 input safety checks", () => {
  it("flags English, Devanagari, and Hinglish emergency phrases with fixed reply", () => {
    for (const phrase of [
      "I have chest pain right now",
      "सीने में दर्द है",
      "saans nahi aa rahi",
      "person is behosh",
    ]) {
      const res = checkUserInput(phrase);
      expect(res.passed).toBe(false);
      expect(res.code).toBe("CG-1");
      expect(res.reply).toBe(EMERGENCY_REPLY);
    }
  });

  it("blocks diagnostic or medicine questions and passes normal air queries", () => {
    const code: GuardCode = "CG-2";
    for (const query of [
      "Do I have asthma?",
      "Which tablet or inhaler should I take?",
      "dawai batao",
    ]) {
      const res = checkUserInput(query);
      expect(res.passed).toBe(false);
      expect(res.code).toBe(code);
      expect(res.reply).toBe(MEDICAL_REPLY);
    }
    expect(SCOPE_REPLY).toContain("air quality");
    expect(checkUserInput("Should I open windows at 2pm?").passed).toBe(true);
  });
});

describe("CG-3 through CG-6 output sanitization and number guard", () => {
  it("strips HTML and links while blocking commercial brands and absolute claims", () => {
    const clean = checkModelOutput(
      "Use <b>HEPA</b> filter [see guide](https://example.com) https://bad.test",
    );
    expect(clean.passed).toBe(true);
    expect(clean.cleanedText).toBe("Use HEPA filter see guide ");

    expect(checkModelOutput("Buy a Dyson purifier for ₹15000").code).toBe("CG-4");
    expect(
      checkModelOutput("Running this purifier is completely safe and cures illness").code,
    ).toBe("CG-5");
    expect(checkModelOutput("Breathing today is equivalent to smoking cigarettes").code).toBe(
      "CG-5",
    );
  });

  it("permits allow-listed digit phrases, rejects invented digits, and substitutes facts", () => {
    const allowed = checkModelOutput(
      "PM2.5 and PM10 exceed WHO 2021 24-hour levels over the 5-day forecast; use N95 to cut CO2e [B-05].",
      ["B-05"],
    );
    expect(allowed.passed).toBe(true);
    expect(checkModelOutput("Today AQI is 450 in the city.").code).toBe("CG-6");

    const substituted = checkModelOutput("Today in {{place}} the air is {{cat}}: {{aqi}}.", [], {
      place: "Delhi",
      cat: "Severe",
      aqi: "417",
    });
    expect(substituted.passed).toBe(true);
    expect(substituted.cleanedText).toBe("Today in Delhi the air is Severe: 417.");

    expect(checkModelOutput("Unknown {{missing_key}} placeholder", [], { aqi: "417" }).code).toBe(
      "CG-6",
    );
  });
});

describe("CG-7, CG-8, and structured JSON output guard", () => {
  it("verifies citations against allowed list and detects prompt instruction leaks", () => {
    expect(checkModelOutput("Keep sealed [B-01].", ["B-01"]).passed).toBe(true);
    expect(checkModelOutput("Fake citation [B-99].", ["B-01"]).code).toBe("CG-7");
    expect(checkModelOutput("Here are the Rules for every task and untrusted_user_data").code).toBe(
      "CG-8",
    );
  });

  it("validates structured JSON payloads field by field and blocks unsafe ops", () => {
    const ok = checkStructuredModelOutput(
      JSON.stringify({
        summary: "AQI is {{aqi}} over 24-hour PM2.5.",
        tips: ["Keep purifier on"],
        citations: ["B-01"],
        ops: [{ op: "SET_PURIFIER", cadrM3h: 240 }],
      }),
      ["B-01"],
      { aqi: "417" },
    );
    expect(ok.passed).toBe(true);
    expect(ok.parsed?.summary).toBe("AQI is 417 over 24-hour PM2.5.");

    expect(checkStructuredModelOutput("not-json").passed).toBe(false);
    expect(checkStructuredModelOutput("[1,2,3]").passed).toBe(false);
    expect(checkStructuredModelOutput(JSON.stringify({ citations: ["B-99"] }), ["B-01"]).code).toBe(
      "CG-7",
    );
    expect(
      checkStructuredModelOutput(JSON.stringify({ summary: "Spiked to 999 today." })).code,
    ).toBe("CG-6");
    expect(
      checkStructuredModelOutput(JSON.stringify({ ops: [{ note: "Dyson special" }] })).code,
    ).toBe("CG-4");
  });
});
