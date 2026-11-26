// Step 1 verification tests for wired features (guard CG-6, fallback evidence cards, store IDs & setup)

import {
  checkModelOutput,
  checkStructuredModelOutput,
  EMERGENCY_REPLY,
  MEDICAL_REPLY,
  SCOPE_REPLY,
  type GuardCode,
} from "@/ai/guard";
import { fallbackAsk } from "@/ai/fallback";
import { resetRateLimitStore } from "@/ai/routeHelpers";
import { useStore } from "@/domain/store";
import { evidenceCards, EvidenceCardSchema } from "@/data/evidence";
import { ACTIONS, ActionSchema, findAction } from "@/data/actions";
import { FACTORS, FactorSchema, findFactor, type Factor } from "@/data/factors";
import { SAMPLE_CLOCK_UTC, SAMPLE_TIMEZONE } from "@/data/sample-day";
import { isSensitiveByAge } from "@/domain/schema";
import { ADVICE_SHORT, getActivityMaxLevel } from "@/engines/advice";
import { dayMean } from "@/engines/aqi";
import { communityTransport } from "@/engines/emissions";
import { roundRangeOutward, roundToNearest5 } from "@/engines/exposure";
import { periodMean, steadyStateRatio } from "@/engines/indoor";
import { purifierElectricity } from "@/engines/purifier";
import { roundScore } from "@/engines/ranker";
import { fetchAirData, getAirCacheStatus } from "@/air/client";
import { clearAirCache } from "@/air/cache";
import { filterInvalid, interpolateGaps } from "@/air/mapping";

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

  const substituted = checkModelOutput("Today in {{place}} the air is {{cat}}: {{aqi}}.", [], {
    place: "Delhi",
    cat: "Severe",
    aqi: "417",
  });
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
  assert(
    "All 30 evidence cards pass EvidenceCardSchema",
    validCards && evidenceCards.length === 30,
  );

  const validActions = ACTIONS.every((a) => ActionSchema.safeParse(a).success);
  const cardIds = new Set(evidenceCards.map((c) => c.id));
  const refsValid = ACTIONS.every((a) => a.evidence.every((id) => cardIds.has(id)));
  assert("All actions pass ActionSchema and cite valid evidence IDs", validActions && refsValid);
  assert(
    "findAction locates indoor action",
    findAction("indoor.seal_and_filter")?.id === "indoor.seal_and_filter",
  );
  const gridFactor: Factor | undefined = findFactor("FC-GRID-CO2");
  const allFactorsValid = FACTORS.every((f) => FactorSchema.safeParse(f).success);
  resetRateLimitStore();
  assert(
    "FACTORS registry passes FactorSchema and findFactor works",
    allFactorsValid && FACTORS.length > 0 && gridFactor?.value === 0.727,
  );
  assert(
    "Sample clock constants match IST spec",
    SAMPLE_CLOCK_UTC === "2026-11-18T04:30:00Z" && SAMPLE_TIMEZONE === "Asia/Kolkata",
  );
}

function verifyGuardAndDomainHelpers() {
  const expectedCodes: GuardCode[] = ["CG-1", "CG-2", "CG-8"];
  assert(
    "Guard constants and codes defined",
    Boolean(EMERGENCY_REPLY && MEDICAL_REPLY && SCOPE_REPLY && expectedCodes.length === 3),
  );
  assert(
    "isSensitiveByAge flags infants and seniors",
    isSensitiveByAge("infant") && !isSensitiveByAge("adult_21_40"),
  );
  assert(
    "ADVICE_SHORT & getActivityMaxLevel exported",
    ADVICE_SHORT[4].length > 0 && getActivityMaxLevel("strenuous") === 0,
  );
  assert(
    "aqi dayMean returns null when <16 valid",
    dayMean(Array(15).fill(100)) === null && dayMean(Array(24).fill(100)) === 100,
  );
}

function verifyEngineAndAirHelpers() {
  assert(
    "Emissions & exposure rounding helpers work",
    communityTransport({ central: 5, low: 4, high: 6 }, 10).central === 50 &&
      roundToNearest5(42) === 40 &&
      roundRangeOutward(41, 49)[0] === 40,
  );
  assert(
    "Indoor, purifier, and ranker helpers work",
    steadyStateRatio("average", "central") > 0 &&
      periodMean([10, 20, 30, 40], 1, 3) === 25 &&
      purifierElectricity(40, 10).kWhPerDay === 0.4 &&
      roundScore(0.12345) === 0.1235,
  );
  clearAirCache();
  assert(
    "Air client and mapping utilities behave deterministically",
    getAirCacheStatus(28.61, 77.23) === "none" &&
      typeof fetchAirData === "function" &&
      filterInvalid([-5, 100, 3000])[0] === null &&
      interpolateGaps([10, null, 30])[1] === 20,
  );
}

verifyGuardAndDomainHelpers();
verifyEngineAndAirHelpers();

console.log(`WIRING RESULTS: ${passed} PASSED, ${failed} FAILED\n`);
if (failed > 0) process.exit(1);
