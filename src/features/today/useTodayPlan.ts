"use client";

import { useState, useMemo } from "react";
import { useTodayData } from "@/domain/use-today";
import { useStore } from "@/domain/store";
import { buildTodayRankInputs, rankActions } from "@/engines/ranker";

export interface RankedActionItem {
  rank: number;
  id: string;
  score: number;
  title: string;
  air: string;
  city: string | null;
  conf: "high" | "medium" | "low";
  explanation: string;
}

const ACTION_METADATA: Record<
  string,
  {
    title: string;
    air: string;
    city: string | null;
    conf: "high" | "medium" | "low";
    explanation: string;
  }
> = {
  "indoor.seal_and_filter": {
    title: "Close up and clean the air in the main room",
    air: "≈ 40% lower (35–45%)",
    city: "none",
    conf: "medium",
    explanation:
      "Running the purifier with windows closed brings particulate infiltration down to a minimum.",
  },
  "routine.n95_commute": {
    title: "Wear a fitted N95 respirator on outdoor trips",
    air: "≈ 30% lower (15–45%)",
    city: null,
    conf: "low",
    explanation:
      "Fitted N95 respirators filter out fine aerosol. Credit applies only for adult members with confirmed fit.",
  },
  "routine.play_indoors": {
    title: "Move outdoor play indoors",
    air: "≈ 15% lower (5–20%)",
    city: null,
    conf: "medium",
    explanation:
      "Children inhale up to twice as much air per kg body weight during moderate outdoor play.",
  },
  "routine.walk_indoors": {
    title: "Do the evening walk indoors",
    air: "≈ 12% lower (5–15%)",
    city: null,
    conf: "medium",
    explanation: "Smog traps pollutants near ground level during inversion hours in the evening.",
  },
  "community.stop_wood_burning": {
    title: "Keep warm without burning wood or waste",
    air: "Direct smoke avoided",
    city: "150 g PM2.5/wk",
    conf: "medium",
    explanation: "Open biomass fires produce dense ground-level smoke at human breathing height.",
  },
  "alt.metro_3_days": {
    title: "Take the metro 3 days a week",
    air: "Less traffic exposure",
    city: "8.6 kg CO₂e/wk",
    conf: "high",
    explanation:
      "Replacing solo car trips with electric rail avoids tailpipe exhaust and carbon emissions.",
  },
  "indoor.windows_closed_only": {
    title: "Keep windows closed all day",
    air: "≈ 6% lower",
    city: null,
    conf: "medium",
    explanation:
      "Keeping windows shut reduces natural ventilation ingress when outdoor air is severe.",
  },
};

/** Manage Today screen state: member filter, ranked action ranking/toggles, and PM2.5 monitor calibration. */
export function useTodayPlan() {
  const data = useTodayData();
  const sampleMode = useStore((s) => s.sampleMode);
  const calibration = useStore((s) => s.calibration);
  const setCalibration = useStore((s) => s.setCalibration);

  const [selectedMemberIdx, setSelectedMemberIdx] = useState(0);
  const [addedActions, setAddedActions] = useState<Record<string, boolean>>({});
  const [manualInput, setManualInput] = useState("");
  const [showCalibForm, setShowCalibForm] = useState(false);

  const selectedMember = selectedMemberIdx === 0 ? null : data.members[selectedMemberIdx - 1];
  const isMemberSensitive = selectedMember ? selectedMember.isSensitive : true;

  const rankedActions: RankedActionItem[] = useMemo(() => {
    const ranked = rankActions(buildTodayRankInputs(isMemberSensitive));
    return ranked.map((r, i) => ({
      rank: i + 1,
      id: r.actionId,
      score: r.score,
      ...ACTION_METADATA[r.actionId],
    }));
  }, [isMemberSensitive]);

  const toggleAddToDay = (id: string) => {
    setAddedActions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleApplyCalibration = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(manualInput);
    if (!Number.isNaN(val) && val >= 1 && val <= 2000) {
      setCalibration({ pm25: val, timestamp: Date.now() });
      setShowCalibForm(false);
    }
  };

  const handleRemoveCalibration = () => {
    setCalibration(null);
    setManualInput("");
  };

  return {
    data,
    sampleMode,
    calibration,
    selectedMemberIdx,
    setSelectedMemberIdx,
    addedActions,
    toggleAddToDay,
    manualInput,
    setManualInput,
    showCalibForm,
    setShowCalibForm,
    handleApplyCalibration,
    handleRemoveCalibration,
    topActions: rankedActions.slice(0, 3),
    moreActions: rankedActions.slice(3),
  };
}
