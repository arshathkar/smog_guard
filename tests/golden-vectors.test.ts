// @req R-020, Appendix E
// Golden Vector Test Suite (G-1 through G-10)

import { computeAqi, mean24, hourlyLevel, subIndexPM25, subIndexPM10 } from "@/engines/aqi";
import { findWindow, ventilationAdvisor } from "@/engines/windows";
import { simulateIndoor, type IndoorConfig } from "@/engines/indoor";
import { computeDose, percentChange, formatPercentDisplay } from "@/engines/exposure";
import {
  transportSaving,
  carpoolSaving,
  burningSaving,
  electricityCO2,
  communityBurning,
} from "@/engines/emissions";
import { purifierSizing, unitsNeeded } from "@/engines/purifier";
import { calibratePM25 } from "@/engines/calibration";
import { rankActions, type RankInput } from "@/engines/ranker";
import {
  SAMPLE_PM25,
  SAMPLE_PM10,
  TODAY_OFFSET,
  SAMPLE_HOUR,
  getSamplePM25Flat,
} from "@/data/sample-day";
import { SAMPLE_MEMBERS, SAMPLE_ROOM } from "@/data/sample-household";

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

function approx(actual: number, expected: number, tol = 0.5): boolean {
  return Math.abs(actual - expected) <= tol;
}

console.log("\n========================================================");
console.log("   SMOGGUARD GOLDEN TEST VECTOR VERIFICATION SUITE       ");
console.log("========================================================\n");

// ─── G-1 AQI & Category ─────────────────────────────────────────────
console.log("[G-1] AQI & Category Verification (UT-AQI)");
{
  const flatPM25 = getSamplePM25Flat();
  const flatPM10 = [...SAMPLE_PM10.yesterday, ...SAMPLE_PM10.today, ...SAMPLE_PM10.tomorrow];
  const nowIdx = TODAY_OFFSET + SAMPLE_HOUR;

  const m24pm25 = mean24(flatPM25, nowIdx) ?? 0;
  const m24pm10 = mean24(flatPM10, nowIdx) ?? 0;
  assert("Trailing 24h PM2.5 mean is ~271.7", approx(m24pm25, 271.7, 0.2), `got ${m24pm25}`);
  assert("Trailing 24h PM10 mean is ~407.7", approx(m24pm10, 407.7, 0.2), `got ${m24pm10}`);

  const aqi = computeAqi(m24pm25, m24pm10);
  assert("AQI Index is 417", aqi.index === 417, `got ${aqi.index}`);
  assert("Category is severe", aqi.category === "severe", `got ${aqi.category}`);
  assert("Dominant pollutant is pm25", aqi.dominant === "pm25");
  assert("WHO multiple is ~18.1", approx(aqi.whoMultiple, 18.1, 0.1), `got ${aqi.whoMultiple}`);

  // Conversion edge cases
  assert("PM2.5 30 -> 50 Good", subIndexPM25(30) === 50);
  assert("PM2.5 30.01 -> 50.02", approx(subIndexPM25(30.01), 50.02, 0.01));
  assert("PM2.5 60 -> 100", subIndexPM25(60) === 100);
  assert("PM2.5 90 -> 200", subIndexPM25(90) === 200);
  assert("PM2.5 120 -> 300", subIndexPM25(120) === 300);
  assert("PM2.5 250 -> 400", subIndexPM25(250) === 400);

  // PM10 sub-index breakpoints & hourly level vectors
  assert("PM10 50 -> 50 Good", subIndexPM10(50) === 50);
  assert("PM10 100 -> 100 Satisfactory", subIndexPM10(100) === 100);
  assert("PM10 250 -> 200 Moderate", subIndexPM10(250) === 200);
  assert("PM10 350 -> 300 Poor", subIndexPM10(350) === 300);
  assert("PM10 430 -> 400 Very Poor", subIndexPM10(430) === 400);
  const hlClean = hourlyLevel(25);
  assert("Hourly PM2.5 25 is good (42)", hlClean.index === 42 && hlClean.category === "good");
  const hlHour15 = hourlyLevel(149);
  assert(
    "Hourly PM2.5 149 is very_poor (322)",
    hlHour15.index === 322 && hlHour15.category === "very_poor",
  );
}

// ─── G-2 Outdoor Windows ────────────────────────────────────────────
console.log("\n[G-2] Outdoor Windows (UT-WIN)");
{
  const todayPM25 = [...SAMPLE_PM25.today];
  const tomorrowPM25 = [...SAMPLE_PM25.tomorrow];

  // Adult 45-min walk today: none
  const adultWalkToday = findWindow(todayPM25, 6, 20, 0.75, false, "prolonged_light");
  assert(
    "Adult walk today: state is not_today or no allowed window",
    adultWalkToday.allowedHours.length === 0,
  );
  assert("Cleanest hour today is 15:00", adultWalkToday.leastBadHour === 15);
  assert("Cleanest hour PM2.5 is 149", adultWalkToday.leastBadMean === 149);

  // Adult 45-min walk tomorrow: 14, 15, 16
  const adultWalkTmrw = findWindow(tomorrowPM25, 6, 20, 0.75, false, "prolonged_light");
  assert("Adult walk tomorrow best hour is 15:00", adultWalkTmrw.bestHour === 15);
  assert("Adult walk tomorrow mean at best hour is 82", adultWalkTmrw.bestMean === 82);
}

// ─── G-3 Ventilation Advisor ────────────────────────────────────────
console.log("\n[G-3] Ventilation Advisor (UT-WIN)");
{
  const todayPM25 = [...SAMPLE_PM25.today];
  const indoorPM25 = new Array(24).fill(90.7);

  const vent = ventilationAdvisor(todayPM25, indoorPM25);
  assert("Ventilation state for today is only_if_needed", vent.state === "only_if_needed");
  assert("Best hour to air today is 15:00", vent.hour === 15);
}

// ─── G-4 Indoor Air Model ───────────────────────────────────────────
console.log("\n[G-4] Indoor Mass Balance Model (UT-IND)");
{
  const todayPM25 = [...SAMPLE_PM25.today];
  const indoorConfig: IndoorConfig = {
    volumeM3: 48,
    tightness: "average",
    purifierCadr: 240,
  };

  // As-is: windows open 07 to 09, 18 to 20; no purifier
  const asIsCentral = simulateIndoor(
    todayPM25,
    [7, 8, 18, 19],
    [],
    { ...indoorConfig, purifierCadr: 0 },
    "central",
  );
  const closedCentral = simulateIndoor(
    todayPM25,
    [],
    [],
    { ...indoorConfig, purifierCadr: 0 },
    "central",
  );
  const purCentral = simulateIndoor(
    todayPM25,
    [],
    [15, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5, 6, 7],
    indoorConfig,
    "central",
  );

  const mean = (arr: number[]) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);

  assert(
    "As-is central daily mean is ~174",
    approx(mean(asIsCentral), 174, 5),
    `got ${mean(asIsCentral)}`,
  );
  assert(
    "Closed windows central daily mean is ~159",
    approx(mean(closedCentral), 159, 5),
    `got ${mean(closedCentral)}`,
  );
  assert(
    "Purified central daily mean is ~60",
    approx(mean(purCentral), 60, 5),
    `got ${mean(purCentral)}`,
  );

  const sampleVol = SAMPLE_ROOM.length * SAMPLE_ROOM.width * SAMPLE_ROOM.height;
  const sampleAsIs = simulateIndoor(
    todayPM25,
    SAMPLE_ROOM.windowsOpenHours,
    SAMPLE_ROOM.purifierOnHours,
    {
      volumeM3: sampleVol,
      tightness: SAMPLE_ROOM.tightness,
      purifierCadr: SAMPLE_ROOM.purifierCadr ?? 0,
    },
    "central",
  );
  assert(
    "SAMPLE_ROOM dimensions equal 48 m³ with 240 CADR",
    sampleVol === 48 && SAMPLE_ROOM.purifierCadr === 240,
  );
  assert(
    "SAMPLE_ROOM default day mean is lower with night purifier",
    mean(sampleAsIs) < mean(asIsCentral),
  );
}

// ─── G-5 Inhaled Dose ───────────────────────────────────────────────
console.log("\n[G-5] Inhaled Dose (UT-EXP)");
{
  const todayPM25 = [...SAMPLE_PM25.today];
  const indoorConfig: IndoorConfig = { volumeM3: 48, tightness: "average", purifierCadr: 240 };
  const indoorBefore = simulateIndoor(
    todayPM25,
    [7, 8, 18, 19],
    [],
    { ...indoorConfig, purifierCadr: 0 },
    "central",
  );
  const indoorAfter = simulateIndoor(
    todayPM25,
    [],
    [15, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5, 6, 7],
    indoorConfig,
    "central",
  );

  const child = SAMPLE_MEMBERS[0]; // Aarav
  const beforeBlocks = child.blocks;
  // Plan moves outdoor play (17:00-18:00) indoors to home light
  const afterBlocks = child.blocks.map((b) =>
    b.start === 17 && b.end === 18
      ? { ...b, place: "home" as const, activity: "light" as const }
      : b,
  );

  const before = computeDose(child, beforeBlocks, {
    outdoorPM25: todayPM25,
    indoorPM25: indoorBefore,
    nonHomeRatio: 0.55,
  });
  const after = computeDose(child, afterBlocks, {
    outdoorPM25: todayPM25,
    indoorPM25: indoorAfter,
    nonHomeRatio: 0.55,
  });

  assert(
    "Child before dose is ~1609 µg",
    approx(before.totalDose, 1609, 15),
    `got ${before.totalDose}`,
  );
  assert("Child after dose is ~665 µg", approx(after.totalDose, 665, 15), `got ${after.totalDose}`);

  const pct = percentChange(before.totalDose, after.totalDose);
  assert("Percent dose reduction is ~58.7%", approx(pct, 58.7, 1.0), `got ${pct.toFixed(1)}%`);

  const formatted = formatPercentDisplay(58.7, 56.3, 58.7);
  assert("Displayed percent is 60%", formatted.central === 60);
  assert("Displayed range is 55 to 60", formatted.range[0] === 55 && formatted.range[1] === 60);
}

// ─── G-6 Emissions ──────────────────────────────────────────────────
console.log("\n[G-6] Emissions Savings (UT-EMI)");
{
  const metroSaving = transportSaving("car", "metro", 72);
  assert(
    "Car to metro 72 km saves ~8.56 kg CO2e",
    approx(metroSaving.central, 8.56, 0.1),
    `got ${metroSaving.central}`,
  );

  const carpool3 = carpoolSaving(72, 1, 3);
  assert(
    "Carpool 3 people saves ~6.91 kg CO2e",
    approx(carpool3.central, 6.91, 0.2),
    `got ${carpool3.central}`,
  );

  const wood = burningSaving("wood", 3);
  assert(
    "Not burning 3 kg wood saves 31.5 g PM2.5",
    approx(wood.central, 31.5, 0.1),
    `got ${wood.central}`,
  );

  const leaves = burningSaving("leaves", 5);
  assert(
    "Not burning 5 kg leaves saves 55.5 g PM2.5",
    approx(leaves.central, 55.5, 0.1),
    `got ${leaves.central}`,
  );

  const waste = burningSaving("waste", 2);
  assert(
    "Not burning 2 kg waste saves 21.0 g PM2.5",
    approx(waste.central, 21.0, 0.1),
    `got ${waste.central}`,
  );

  const purElec = electricityCO2(40, 24);
  assert("40W purifier for 24h is 0.96 kWh", approx(purElec.kWh, 0.96, 0.01), `got ${purElec.kWh}`);
  assert(
    "Purifier emissions ~0.7 kg CO2e",
    approx(purElec.kgCO2e, 0.7, 0.1),
    `got ${purElec.kgCO2e}`,
  );
}

// ─── G-7 Purifier Sizing ────────────────────────────────────────────
console.log("\n[G-7] Purifier Sizing (UT-PUR)");
{
  const living = purifierSizing(240, 48);
  assert(
    "Living room 48m³ with 240 CADR gives 5.0 eACH",
    approx(living.eACH, 5.0, 0.05),
    `got ${living.eACH}`,
  );
  assert("Tier is recommended", living.tier === "recommended");
  assert("CADR needed for 4.8 is 230", living.neededCADR4_8 === 230);
  assert("CADR needed for 7.5 is 360", living.neededCADR7_5 === 360);

  const classroom = purifierSizing(240, 168);
  assert(
    "Classroom 168m³ with 240 CADR gives 1.43 eACH",
    approx(classroom.eACH, 1.43, 0.05),
    `got ${classroom.eACH}`,
  );
  assert("Tier is too_small", classroom.tier === "too_small");
  assert("CADR needed for 4.8 is 806", classroom.neededCADR4_8 === 806);

  const classUnits = unitsNeeded(4.8, 240, 168);
  assert("Classroom needs 4 units of 240 CADR", classUnits.units === 4);
  assert("4 units reach 5.71 eACH", approx(classUnits.eACH, 5.71, 0.05));
}

// ─── G-8 Calibration ────────────────────────────────────────────────
console.log("\n[G-8] Calibration (UT-CAL)");
{
  const flatPM25 = getSamplePM25Flat();
  const nowIdx = TODAY_OFFSET + SAMPLE_HOUR;
  const cal = calibratePM25(flatPM25, nowIdx, 310);

  assert("Scale factor is ~1.148", approx(cal.scale, 1.148, 0.005), `got ${cal.scale.toFixed(4)}`);
  assert("Clamped is false for 310", !cal.clamped);

  const m24 = mean24(cal.calibratedPM25, nowIdx) ?? 0;
  assert(
    "Calibrated trailing 24h PM2.5 is ~312.0",
    approx(m24, 312.0, 1.0),
    `got ${m24.toFixed(1)}`,
  );

  const aqi = computeAqi(m24, 407.7);
  assert("Calibrated AQI is 448", aqi.index === 448, `got ${aqi.index}`);

  const clampLow = calibratePM25(flatPM25, nowIdx, 100);
  assert("Reading 100 clamps to 0.5", clampLow.scale === 0.5 && clampLow.clamped);

  const clampHigh = calibratePM25(flatPM25, nowIdx, 900);
  assert("Reading 900 clamps to 2.5", clampHigh.scale === 2.5 && clampHigh.clamped);
}

// ─── G-9 Community Aggregation ──────────────────────────────────────
console.log("\n[G-9] Community Aggregation (UT-EMI)");
{
  const wood = communityBurning("wood", 2, 4, 7); // 4 guards * 2 kg * 7 nights = 56 kg
  assert(
    "4 guards 2 kg wood 7 nights saves 588 g PM2.5",
    approx(wood.central, 588, 5),
    `got ${wood.central}`,
  );
  assert("Low range is ~431 g", approx(wood.low, 431, 5), `got ${wood.low}`);
  assert("High range is ~750 g", approx(wood.high, 750, 5), `got ${wood.high}`);
}

// ─── G-10 Action Ranker ─────────────────────────────────────────────
console.log("\n[G-10] Action Ranker (UT-RNK)");
{
  const inputs: RankInput[] = [
    {
      actionId: "indoor.seal_and_filter",
      exposureChangePercent: 42.37,
      sensitiveMemberAffected: true,
      kgCo2ePerWeek: 0,
      gPm25PerWeek: 0,
      effort: 0.25,
      cost: 0,
      confidence: "medium",
    },
    {
      actionId: "routine.n95_commute",
      exposureChangePercent: 29.18,
      sensitiveMemberAffected: false,
      kgCo2ePerWeek: 0,
      gPm25PerWeek: 0,
      effort: 0.25,
      cost: 0.25,
      confidence: "low",
    },
    {
      actionId: "routine.play_indoors",
      exposureChangePercent: 13.04,
      sensitiveMemberAffected: true,
      kgCo2ePerWeek: 0,
      gPm25PerWeek: 0,
      effort: 0.25,
      cost: 0,
      confidence: "medium",
    },
    {
      actionId: "routine.walk_indoors",
      exposureChangePercent: 17.37,
      sensitiveMemberAffected: false,
      kgCo2ePerWeek: 0,
      gPm25PerWeek: 0,
      effort: 0.5,
      cost: 0,
      confidence: "medium",
    },
    {
      actionId: "community.stop_wood_burning",
      exposureChangePercent: 0,
      sensitiveMemberAffected: false,
      kgCo2ePerWeek: 0,
      gPm25PerWeek: 588,
      effort: 0.5,
      cost: 0.25,
      confidence: "medium",
    },
    {
      actionId: "alt.metro_3_days",
      exposureChangePercent: 0,
      sensitiveMemberAffected: false,
      kgCo2ePerWeek: 8.56,
      gPm25PerWeek: 0,
      effort: 0.75,
      cost: 0.25,
      confidence: "high",
    },
    {
      actionId: "indoor.windows_closed_only",
      exposureChangePercent: 3.88,
      sensitiveMemberAffected: true,
      kgCo2ePerWeek: 0,
      gPm25PerWeek: 0,
      effort: 0.25,
      cost: 0,
      confidence: "medium",
    },
  ];

  const ranked = rankActions(inputs);

  assert("Rank 1 is indoor.seal_and_filter", ranked[0].actionId === "indoor.seal_and_filter");
  assert(
    "Score 1 is ~0.6375",
    approx(ranked[0].score, 0.6375, 0.005),
    `got ${ranked[0].score.toFixed(4)}`,
  );

  assert("Rank 2 is routine.n95_commute", ranked[1].actionId === "routine.n95_commute");
  assert(
    "Score 2 is ~0.4195",
    approx(ranked[1].score, 0.4195, 0.005),
    `got ${ranked[1].score.toFixed(4)}`,
  );

  assert("Rank 3 is routine.play_indoors", ranked[2].actionId === "routine.play_indoors");
  assert(
    "Score 3 is ~0.4138",
    approx(ranked[2].score, 0.4138, 0.005),
    `got ${ranked[2].score.toFixed(4)}`,
  );

  assert("Rank 4 is routine.walk_indoors", ranked[3].actionId === "routine.walk_indoors");
  assert(
    "Score 4 is ~0.3673",
    approx(ranked[3].score, 0.3673, 0.005),
    `got ${ranked[3].score.toFixed(4)}`,
  );

  assert(
    "Rank 5 is community.stop_wood_burning",
    ranked[4].actionId === "community.stop_wood_burning",
  );
  assert(
    "Score 5 is ~0.3325",
    approx(ranked[4].score, 0.3325, 0.005),
    `got ${ranked[4].score.toFixed(4)}`,
  );

  assert("Rank 6 is alt.metro_3_days", ranked[5].actionId === "alt.metro_3_days");
  assert(
    "Score 6 is ~0.3040",
    approx(ranked[5].score, 0.304, 0.005),
    `got ${ranked[5].score.toFixed(4)}`,
  );

  assert(
    "Rank 7 is indoor.windows_closed_only",
    ranked[6].actionId === "indoor.windows_closed_only",
  );
  assert(
    "Score 7 is ~0.2426",
    approx(ranked[6].score, 0.2426, 0.005),
    `got ${ranked[6].score.toFixed(4)}`,
  );
}

console.log("\n========================================================");
console.log(`RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log("========================================================\n");

if (failed > 0) {
  process.exit(1);
}
