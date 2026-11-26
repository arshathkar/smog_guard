// Step 1 verification tests for wired features (guard CG-6, fallback evidence cards, store IDs & setup)

import { checkModelOutput, checkStructuredModelOutput } from "@/ai/guard";
import { fallbackAsk } from "@/ai/fallback";
import { useStore } from "@/domain/store";
import { evidenceCards, EvidenceCardSchema } from "@/data/evidence";
import { ACTIONS, ActionSchema } from "@/data/actions";

let passed = 0;
let failed = 0;

function assert(desc: string, condition: boolean, detail?: string) {
  if (condition) {
    console.log(`  ✓ ${desc}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${desc} ${detail ? `(${detail})` : ""}`);
    failed++;
  }
}

console.log("\n[STEP 1 WIRING VERIFICATION]");

// 1. Claims Guard CG-6 + ALLOWED_DIGIT_PHRASES + substitutedFacts
{
  const allowed = checkModelOutput(
    "PM2.5 and PM10 exceed WHO 2021 24-hour levels over the 5-day forecast; use N95 outdoors to cut exposure and CO2e [B-05].",
    ["B-05"],
  );
  assert("ALLOWED_DIGIT_PHRASES pass CG-6", allowed.passed, `code=${allowed.code}`);

  const invented = checkModelOutput("Today AQI is 450 in the city.");
  assert("Invented raw digit triggers CG-6", !invented.passed && invented.code === "CG-6");

  const substituted = checkModelOutput(
    "Today in {{place}} the air is {{cat}}: {{aqi}}.",
    [],
    { place: "Delhi", cat: "Severe", aqi: "417" },
  );
  assert(
    "substitutedFacts replaces placeholders cleanly",
    substituted.passed && substituted.cleanedText === "Today in Delhi the air is Severe: 417.",
    `got=${substituted.cleanedText}`,
  );

  const structuredOk = checkStructuredModelOutput(
    JSON.stringify({
      summary: "AQI is {{aqi}} over 24-hour PM2.5.",
      tips: ["Keep purifier on"],
    }),
    [],
    { aqi: "417" },
  );
  assert(
    "checkStructuredModelOutput applies substitutedFacts to JSON fields",
    structuredOk.passed && structuredOk.parsed?.summary === "AQI is 417 over 24-hour PM2.5.",
  );

  const structuredBad = checkStructuredModelOutput(
    JSON.stringify({ summary: "AQI spiked to 999 today." }),
    [],
    { aqi: "417" },
  );
  assert(
    "checkStructuredModelOutput rejects unsupported digits in prose",
    !structuredBad.passed && structuredBad.code === "CG-6",
  );
}

// 2. Fallback uses retrieved availableCardIds
{
  const res = fallbackAsk("diesel generator exhaust dust nearby", ["B-30"]);
  assert(
    "fallbackAsk cites retrieved evidence card B-30",
    res.citations.includes("B-30") && res.answer.includes("[B-30]"),
    `got citations=${JSON.stringify(res.citations)}`,
  );
}

// 3. Store addMember generates ID and saves lifestyle + members cleanly
{
  useStore.getState().setMembers([]);
  useStore.getState().addMember({
    name: "Tester",
    ageBand: "child_6_10",
    sensitive: { breathing: true, heart: false, pregnancy: false, extraCare: false },
    blocks: [],
  });
  useStore.getState().setLifestyle({ cookingFuel: "electric", heating: "electric" });

  const state = useStore.getState();
  assert(
    "addMember assigns unique non-empty id starting with m-",
    state.members.length === 1 && state.members[0].id.startsWith("m-"),
  );
  assert(
    "setLifestyle persists updated lifestyle choices",
    state.lifestyle.cookingFuel === "electric" && state.lifestyle.heating === "electric",
  );
}

// 4. Evidence & Actions datasets validate against Zod schemas and cross-references
{
  const validCards = evidenceCards.every((c) => EvidenceCardSchema.safeParse(c).success);
  assert("All 30 evidence cards pass EvidenceCardSchema", validCards && evidenceCards.length === 30);

  const validActions = ACTIONS.every((a) => ActionSchema.safeParse(a).success);
  const cardIds = new Set(evidenceCards.map((c) => c.id));
  const refsValid = ACTIONS.every((a) => a.evidence.every((id) => cardIds.has(id)));
  assert("All actions pass ActionSchema and cite valid evidence IDs", validActions && refsValid);
}

console.log(`WIRING RESULTS: ${passed} PASSED, ${failed} FAILED\n`);
if (failed > 0) process.exit(1);
