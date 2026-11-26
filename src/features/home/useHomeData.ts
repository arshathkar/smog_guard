"use client";

import { useMemo } from "react";
import { SAMPLE_PM25 } from "@/data/sample-day";
import { SAMPLE_ROOM } from "@/data/sample-household";
import { purifierSizing } from "@/engines/purifier";
import {
  dayMean,
  simulateIndoor,
  simulateScenarioRange,
  type IndoorConfig,
} from "@/engines/indoor";
import { ventilationAdvisor } from "@/engines/windows";
import { useStore } from "@/domain/store";
import { roomVolume } from "@/domain/schema";
import { t } from "@/copy/en";

/** Compute indoor air simulation scenarios, purifier sizing, and afternoon ventilation advice for the main room. */
export function useHomeData() {
  const storeRooms = useStore((s) => s.rooms);

  return useMemo(() => {
    const room = storeRooms.length > 0 ? storeRooms[0] : SAMPLE_ROOM;
    const vol = roomVolume(room);
    const pur = purifierSizing(room.purifierCadr ?? 0, vol);
    const todayPM25 = [...SAMPLE_PM25.today];

    const indoorConfig: IndoorConfig = {
      volumeM3: vol,
      tightness: room.tightness,
      purifierCadr: room.purifierCadr ?? 0,
    };
    const noPurConfig: IndoorConfig = { ...indoorConfig, purifierCadr: 0 };

    const asIs = simulateScenarioRange(
      todayPM25,
      room.windowsOpenHours,
      room.purifierOnHours,
      indoorConfig,
    );
    const closed = simulateScenarioRange(todayPM25, [], [], noPurConfig);
    const purified = simulateScenarioRange(todayPM25, [], room.purifierOnHours, indoorConfig);
    const closedHourly = simulateIndoor(todayPM25, [], [], noPurConfig, "central");

    return {
      room,
      vol,
      pur,
      outdoorMean: Math.round(dayMean(todayPM25)),
      scenarios: [
        {
          label: t("home.scenario.asIs"),
          central: asIs.central,
          range: `${asIs.high}–${asIs.low}`,
        },
        {
          label: t("home.scenario.closed"),
          central: closed.central,
          range: `${closed.high}–${closed.low}`,
        },
        {
          label: t("home.scenario.purified"),
          central: purified.central,
          range: `${purified.high}–${purified.low}`,
        },
      ],
      vent: ventilationAdvisor(todayPM25, closedHourly),
    };
  }, [storeRooms]);
}
