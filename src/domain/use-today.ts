// @req R-004, R-005, R-030, R-032
// Domain hook: compute today's data from the sample/store day and engines
"use client";

import { useMemo } from "react";
import { SAMPLE_PM25, SAMPLE_PM10, SAMPLE_HOUR, TODAY_OFFSET, getSamplePM25Flat } from "@/data/sample-day";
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

export interface PurifierInfo {
  eACH: number;
  tier: string;
  neededCadr: number;
  maxVolume: number;
}

// ─── Hook ───────────────────────────────────────────────────────────

export function useTodayData(): TodayData {
  const storeMembers = useStore((s) => s.members);
  const storeRooms = useStore((s) => s.rooms);
  const storeCalibration = useStore((s) => s.calibration);
  const storePlace = useStore((s) => s.place);
  const sampleMode = useStore((s) => s.sampleMode);

  return useMemo(() => {
    // Build 48h+ PM2.5/PM10 arrays for rolling mean
    let flatPM25 = getSamplePM25Flat();
    const nowIdx = TODAY_OFFSET + SAMPLE_HOUR;

    let isCalibrated = false;
    let calibrationScale = 1;
    let calibrationClamped = false;

    // Apply calibration if active
    if (storeCalibration && storeCalibration.pm25 > 0) {
      const calRes = calibratePM25(flatPM25, nowIdx, storeCalibration.pm25);
      flatPM25 = calRes.calibratedPM25;
      isCalibrated = true;
      calibrationScale = calRes.scale;
      calibrationClamped = calRes.clamped;
    }

    const m24pm25 = mean24(flatPM25, nowIdx) ?? 0;
    const flatPM10 = [...SAMPLE_PM10.yesterday, ...SAMPLE_PM10.today, ...SAMPLE_PM10.tomorrow];
    const m24pm10 = mean24(flatPM10, nowIdx) ?? 0;

    const aqiResult = computeAqi(m24pm25, m24pm10);
    const catInfo = CATEGORY_INFO[aqiResult.category];

    // Advisory
    const advisoryGeneral = ADVISORY_TEXT[aqiResult.category].general;
    const advisorySensitive = ADVISORY_TEXT[aqiResult.category].sensitive;
    const levelGeneral = getAdviceLevel(aqiResult.category, false);
    const levelSensitive = getAdviceLevel(aqiResult.category, true);

    // Members from store or sample
    const activeMembers = storeMembers.length > 0 ? storeMembers : SAMPLE_MEMBERS;
    const members: MemberToday[] = activeMembers.map((m) => {
      const sens = isSensitive(m);
      return {
        member: m,
        isSensitive: sens,
        adviceLevel: getAdviceLevel(aqiResult.category, sens),
      };
    });

    // Sliced today and tomorrow PM2.5
    const todayPM25 = flatPM25.slice(TODAY_OFFSET, TODAY_OFFSET + 24);
    const tomorrowPM25 = flatPM25.slice(TODAY_OFFSET + 24, TODAY_OFFSET + 48);

    // Outdoor windows
    const outdoorWindow = findWindow(todayPM25, 6, 20, 0.75, true, "prolonged_light");
    const tomorrowWindow = findWindow(tomorrowPM25, 6, 20, 0.75, true, "prolonged_light");

    // 5-day outlook
    const todayMean25 = todayPM25.reduce((a, b) => a + b, 0) / 24;
    const todayMean10 = SAMPLE_PM10.today.reduce((a, b) => a + b, 0) / 24;
    const scales = [1.0, 0.78, 0.59, 0.43, 0.37];
    const dayLabels = ["Today", "Fri", "Sat", "Sun", "Mon"];
    const outlook: OutlookDay[] = scales.map((s, i) => {
      const r = computeAqi(todayMean25 * s, todayMean10 * s);
      return { label: dayLabels[i], aqi: r.index, category: r.category };
    });

    // Purifier
    const activeRoom = storeRooms.length > 0 ? storeRooms[0] : SAMPLE_ROOM;
    const vol = roomVolume(activeRoom);
    const purResult = purifierSizing(activeRoom.purifierCadr ?? 0, vol);

    const placeName = storePlace ? storePlace.name : (sampleMode ? "Delhi (Sample)" : "Delhi, India");

    return {
      aqi: aqiResult.index,
      rawIndex: aqiResult.rawIndex,
      category: aqiResult.category,
      categoryLabel: catInfo.label,
      dominant: aqiResult.dominant,
      whoMultiple: aqiResult.whoMultiple,
      currentHour: SAMPLE_HOUR,
      advisoryGeneral,
      advisorySensitive,
      adviceLevelGeneral: levelGeneral,
      adviceLevelSensitive: levelSensitive,
      members,
      outdoorWindow,
      tomorrowWindow,
      hourlyPM25Today: todayPM25,
      hourlyPM25Tomorrow: tomorrowPM25,
      outlook,
      purifier: {
        eACH: purResult.eACH,
        tier: purResult.tier,
        neededCadr: purResult.neededCADR4_8,
        maxVolume: purResult.maxVolumeFor4_8,
      },
      isCalibrated,
      calibrationScale,
      calibrationClamped,
      placeName,
    };
  }, [storeMembers, storeRooms, storeCalibration, storePlace, sampleMode]);
}
