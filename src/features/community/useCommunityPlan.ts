"use client";

import { useMemo, useState } from "react";
import { SAMPLE_PM25, SAMPLE_PM10 } from "@/data/sample-day";
import { computeAqi, CATEGORY_INFO } from "@/engines/aqi";
import { dayMean } from "@/engines/indoor";
import { schoolDecision, SCHOOL_ACTIVITIES, getAdviceLevel } from "@/engines/advice";
import { communityBurning } from "@/engines/emissions";
import { unitsNeeded } from "@/engines/purifier";

export type CommunityType = "housing" | "school" | "workplace";
export type BurnMaterial = "wood" | "leaves" | "waste";

const COMMUNITY_PLAN_ITEMS = [
  "No night fires: provide electric heaters for guards and staff",
  "Indoor assembly and physical education only",
  "Cancel morning and late-evening outdoor group walks",
  "Keep windows closed except for brief afternoon airing (12:00–16:00)",
  "Open the clean-air community room",
  "Provide fitted N95 respirators for outdoor maintenance staff",
  "Send automated smog advisory notice to residents",
];

function fallbackNoticeTemplate(communityType: CommunityType, catLabel: string, aqiIndex: number) {
  const actions = COMMUNITY_PLAN_ITEMS.slice(0, 5)
    .map((p) => `• ${p}`)
    .join("\n");
  return {
    title: `Air Quality Advisory Notice — ${communityType.toUpperCase()}`,
    body: [
      "Date: Today",
      `Air Quality: ${catLabel} (AQI ${aqiIndex})`,
      "",
      "Requested Community Actions:",
      actions,
      "",
      "General guidance; not medical advice.",
    ].join("\n"),
    whatsapp: `Smog Notice: Air is ${catLabel} (${aqiIndex}). Please avoid open burning, keep windows closed, and use the clean-air room. Stay safe.`,
  };
}

async function fetchCommunityNotice(
  communityType: CommunityType,
  catLabel: string,
  aqiIndex: number,
) {
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        task: "community_notice@v1",
        facts: {
          community_type: communityType,
          date: "Today",
          cat: catLabel,
          aqi: aqiIndex,
          source_label: "CPCB NAQI scale",
          plans: COMMUNITY_PLAN_ITEMS.slice(0, 5),
        },
      }),
    });
    if (res.ok) {
      const json = (await res.json()) as {
        output?: { title?: string; body?: string; whatsapp?: string };
      };
      if (json.output?.title && json.output?.body && json.output?.whatsapp) {
        return { title: json.output.title, body: json.output.body, whatsapp: json.output.whatsapp };
      }
    }
    return fallbackNoticeTemplate(communityType, catLabel, aqiIndex);
  } catch {
    return {
      title: `Air Quality Advisory — ${communityType.toUpperCase()}`,
      body: [
        "Date: Today",
        `Air today: ${catLabel} (AQI ${aqiIndex})`,
        "",
        "Please follow community precautions: keep windows shut and cancel open burning.",
      ].join("\n"),
      whatsapp: `Air Alert: Air is ${catLabel} (${aqiIndex}). Follow indoor precautions today.`,
    };
  }
}

/** Manage community planning state, clean-air room calculation, and notice drafting. */
export function useCommunityPlan() {
  const [communityType, setCommunityType] = useState<CommunityType>("housing");
  const [households, setHouseholds] = useState(50);
  const [burnMaterial, setBurnMaterial] = useState<BurnMaterial>("wood");
  const [noticeDrafting, setNoticeDrafting] = useState(false);
  const [notice, setNotice] = useState<{ title: string; body: string; whatsapp: string } | null>(
    null,
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const data = useMemo(() => {
    const aqi = computeAqi(dayMean(SAMPLE_PM25.today), dayMean(SAMPLE_PM10.today));
    const level = getAdviceLevel(aqi.category, true);
    const schoolRows = SCHOOL_ACTIVITIES.map((sa) => ({
      activity: sa.activity,
      decision: schoolDecision(sa.activityClass, level),
    }));
    const kgPerUnit = burnMaterial === "wood" ? 3 : burnMaterial === "leaves" ? 5 : 2;
    return {
      aqi,
      schoolRows,
      burning: communityBurning(burnMaterial, kgPerUnit, households, 7),
      roomPlan: unitsNeeded(4.8, 240, 100),
      kgPerUnit,
    };
  }, [households, burnMaterial]);

  const catLabel = CATEGORY_INFO[data.aqi.category].label;
  const handleDraftNotice = async () => {
    setNoticeDrafting(true);
    setNotice(await fetchCommunityNotice(communityType, catLabel, data.aqi.index));
    setNoticeDrafting(false);
  };
  const handleCopy = (text: string, key: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return {
    communityType,
    setCommunityType,
    households,
    setHouseholds,
    burnMaterial,
    setBurnMaterial,
    noticeDrafting,
    notice,
    copiedKey,
    data,
    catLabel,
    handleDraftNotice,
    handleCopy,
  };
}
