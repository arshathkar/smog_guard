"use client";

import { useMemo } from "react";
import { transportSaving, carpoolSaving, burningSaving, electricityCO2 } from "@/engines/emissions";
import { useStore } from "@/domain/store";

/** Compute personalized transport, open-burning, and electric heater switch comparisons. */
export function useSwitchData() {
  const lifestyle = useStore((s) => s.lifestyle);

  return useMemo(() => {
    const kmOneWay = lifestyle.commute?.km ?? 15;
    const days = lifestyle.commute?.daysPerWeek ?? 5;
    const kmPerWeek = kmOneWay * 2 * days || 150;
    const commuteMode =
      lifestyle.commute?.mode && lifestyle.commute.mode !== "none" ? lifestyle.commute.mode : "car";

    return {
      commuteMode: commuteMode.replace("_", " "),
      kmPerWeek,
      metro: transportSaving(commuteMode, "metro", kmPerWeek),
      bus: transportSaving(commuteMode, "bus", kmPerWeek),
      carpool2: carpoolSaving(kmPerWeek, 1, 2),
      carpool3: carpoolSaving(kmPerWeek, 1, 3),
      wood: burningSaving("wood", 3),
      leaves: burningSaving("leaves", 5),
      waste: burningSaving("waste", 2),
      heater: electricityCO2(1500, 4),
    };
  }, [lifestyle]);
}
