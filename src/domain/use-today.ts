// @req R-004, R-005, R-030, R-032
// Domain hook: compute today's data from the sample/store day and engines
"use client";

import { useMemo } from "react";
import {
  SAMPLE_PM10,
  SAMPLE_HOUR,
  TODAY_OFFSET,
  NOW_INDEX,
  getSamplePM25Flat,
  getSamplePM10Flat,
} from "@/data/sample-day";
import { SAMPLE_MEMBERS, SAMPLE_ROOM } from "@/data/sample-household";
import { computeAqi, mean24, CATEGORY_INFO } from "@/engines/aqi";
import { getAdviceLevel, ADVISORY_TEXT, type AdviceLevel } from "@/engines/advice";
import { findWindow, type WindowResult } from "@/engines/windows";
import { purifierSizing } from "@/engines/purifier";
import { calibratePM25 } from "@/engines/calibration";
import { isSensitive, roomVolume } from "@/domain/schema";
import { useStore } from "@/domain/store";
import type { Category, Member } from "@/domain/schema";

// ─── Types ──────────────────────────────────────────────────────────

export interface TodayData {
  aqi: number;
  rawIndex: number;
  category: Category;
  categoryLabel: string;
  dominant: "pm25" | "pm10";
  whoMultiple: number;
  currentHour: number;
  advisoryGeneral: string;
  advisorySensitive: string;
  adviceLevelGeneral: AdviceLevel;
  adviceLevelSensitive: AdviceLevel;
  members: MemberToday[];
  outdoorWindow: WindowResult;
  tomorrowWindow: WindowResult;
  hourlyPM25Today: number[];
  hourlyPM25Tomorrow: number[];
  outlook: OutlookDay[];
  purifier: PurifierInfo;
  isCalibrated: boolean;
  calibrationScale: number;
  calibrationClamped: boolean;
  placeName: string;
}

export interface MemberToday {
  member: Member;
  isSensitive: boolean;
  adviceLevel: AdviceLevel;
}

export interface OutlookDay {
  label: string;
  aqi: number;
  category: Category;
}

interface PurifierInfo {
  eACH: number;
  tier: string;
  neededCadr: number;
  maxVolume: number;
}

// ─── Hook ───────────────────────────────────────────────────────────

function buildOutlookDays(todayMean25: number, todayMean10: number): OutlookDay[] {
  const scales = [1.0, 0.78, 0.59, 0.43, 0.37];
  const dayLabels = ["Today", "Fri", "Sat", "Sun", "Mon"];
  return scales.map((s, i) => {
    const r = computeAqi(todayMean25 * s, todayMean10 * s);
    return { label: dayLabels[i], aqi: r.index, category: r.category };
  });
}

function buildMemberAdvisories(storeMembers: Member[], category: Category): MemberToday[] {
  const activeMembers = storeMembers.length > 0 ? storeMembers : SAMPLE_MEMBERS;
  return activeMembers.map((member) => {
    const sens = isSensitive(member);
    return { member, isSensitive: sens, adviceLevel: getAdviceLevel(category, sens) };
  });
}

function resolvePlaceLabel(
  storePlace: ReturnType<typeof useStore.getState>["place"],
  sampleMode: boolean,
): string {
  if (storePlace) return storePlace.name;
  return sampleMode ? "Delhi (Sample)" : "Delhi, India";
}

function buildCalibratedSeries(
  storeCalibration: ReturnType<typeof useStore.getState>["calibration"],
  nowIdx: number,
) {
  const raw = getSamplePM25Flat();
  const calRes =
    storeCalibration && storeCalibration.pm25 > 0
      ? calibratePM25(raw, nowIdx, storeCalibration.pm25)
      : null;
  return {
    flatPM25: calRes ? calRes.calibratedPM25 : raw,
    isCalibrated: calRes !== null,
    calibrationScale: calRes?.scale ?? 1,
    calibrationClamped: calRes?.clamped ?? false,
  };
}

function computeTodayData(params: {
  storeMembers: Member[];
  storeRooms: ReturnType<typeof useStore.getState>["rooms"];
  storeCalibration: ReturnType<typeof useStore.getState>["calibration"];
  storePlace: ReturnType<typeof useStore.getState>["place"];
  sampleMode: boolean;
}): TodayData {
  const { storeMembers, storeRooms, storeCalibration, storePlace, sampleMode } = params;
  const cal = buildCalibratedSeries(storeCalibration, NOW_INDEX);
  const aqiResult = computeAqi(
    mean24(cal.flatPM25, NOW_INDEX) ?? 0,
    mean24(getSamplePM10Flat(), NOW_INDEX) ?? 0,
  );

  const todayPM25 = cal.flatPM25.slice(TODAY_OFFSET, TODAY_OFFSET + 24);
  const tomorrowPM25 = cal.flatPM25.slice(TODAY_OFFSET + 24, TODAY_OFFSET + 48);
  const activeRoom = storeRooms[0] ?? SAMPLE_ROOM;
  const purResult = purifierSizing(activeRoom.purifierCadr ?? 0, roomVolume(activeRoom));

  return {
    aqi: aqiResult.index,
    rawIndex: aqiResult.rawIndex,
    category: aqiResult.category,
    categoryLabel: CATEGORY_INFO[aqiResult.category].label,
    dominant: aqiResult.dominant,
    whoMultiple: aqiResult.whoMultiple,
    currentHour: SAMPLE_HOUR,
    advisoryGeneral: ADVISORY_TEXT[aqiResult.category].general,
    advisorySensitive: ADVISORY_TEXT[aqiResult.category].sensitive,
    adviceLevelGeneral: getAdviceLevel(aqiResult.category, false),
    adviceLevelSensitive: getAdviceLevel(aqiResult.category, true),
    members: buildMemberAdvisories(storeMembers, aqiResult.category),
    outdoorWindow: findWindow(todayPM25, 6, 20, 0.75, true, "prolonged_light"),
    tomorrowWindow: findWindow(tomorrowPM25, 6, 20, 0.75, true, "prolonged_light"),
    hourlyPM25Today: todayPM25,
    hourlyPM25Tomorrow: tomorrowPM25,
    outlook: buildOutlookDays(
      todayPM25.reduce((a, b) => a + b, 0) / 24,
      SAMPLE_PM10.today.reduce((a, b) => a + b, 0) / 24,
    ),
    purifier: {
      eACH: purResult.eACH,
      tier: purResult.tier,
      neededCadr: purResult.neededCADR4_8,
      maxVolume: purResult.maxVolumeFor4_8,
    },
    isCalibrated: cal.isCalibrated,
    calibrationScale: cal.calibrationScale,
    calibrationClamped: cal.calibrationClamped,
    placeName: resolvePlaceLabel(storePlace, sampleMode),
  };
}

/** Derive reactive today AQI summary, safe windows, outlook, and purifier status for the active household. */
export function useTodayData(): TodayData {
  const storeMembers = useStore((s) => s.members);
  const storeRooms = useStore((s) => s.rooms);
  const storeCalibration = useStore((s) => s.calibration);
  const storePlace = useStore((s) => s.place);
  const sampleMode = useStore((s) => s.sampleMode);

  return useMemo(
    () => computeTodayData({ storeMembers, storeRooms, storeCalibration, storePlace, sampleMode }),
    [storeMembers, storeRooms, storeCalibration, storePlace, sampleMode],
  );
}
