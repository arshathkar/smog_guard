"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore, createId } from "@/domain/store";
import { searchPlaces } from "@/air/client";
import type { Lifestyle, Member, Place, Room } from "@/domain/schema";
import {
  DEFAULT_PLACE,
  applySetupOpsToState,
  extractHeuristicSetup,
  type ExtractedOp,
} from "@/features/setup/setupExtract";
import { t } from "@/copy/en";

export type SetupStep = 1 | 2 | 3 | 4;

const DEFAULT_MEMBER: Member = {
  id: "m-1",
  name: "You",
  ageBand: "adult_21_40",
  sensitive: { breathing: false, heart: false, pregnancy: false, extraCare: false },
  blocks: [],
};

const DEFAULT_ROOM: Room = {
  id: "room-main",
  name: "Living Room",
  kind: "living",
  length: 4.0,
  width: 4.0,
  height: 3.0,
  tightness: "average",
  purifierCadr: 240,
  purifierWatts: 40,
  purifierOnHours: [18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5, 6, 7],
  windowsOpenHours: [12, 13],
  isMain: true,
  indoorSources: [],
};

export function useSetupForm() {
  const router = useRouter();
  const storePlace = useStore((s) => s.place);
  const storeMembers = useStore((s) => s.members);
  const storeRooms = useStore((s) => s.rooms);
  const storeLifestyle = useStore((s) => s.lifestyle);

  const setPlace = useStore((s) => s.setPlace);
  const setMembersInStore = useStore((s) => s.setMembers);
  const setRoomsInStore = useStore((s) => s.setRooms);
  const setLifestyle = useStore((s) => s.setLifestyle);
  const setSampleMode = useStore((s) => s.setSampleMode);
  const setSetupComplete = useStore((s) => s.setSetupComplete);

  const [step, setStep] = useState<SetupStep>(1);
  const [aiSentence, setAiSentence] = useState("");
  const [aiExtracting, setAiExtracting] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [currentPlace, setCurrentPlace] = useState<Place | null>(storePlace ?? DEFAULT_PLACE);
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeResults, setPlaceResults] = useState<Place[]>([]);
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [members, setMembers] = useState<Member[]>(storeMembers.length > 0 ? storeMembers : [DEFAULT_MEMBER]);
  const [rooms, setRooms] = useState<Room[]>(storeRooms.length > 0 ? storeRooms : [DEFAULT_ROOM]);
  const [lifestyle, setLocalLifestyle] = useState<Lifestyle>(storeLifestyle);

  const handlePlaceSearch = async (q: string) => {
    setPlaceQuery(q);
    if (!q.trim()) {
      setPlaceResults([]);
      return;
    }
    setSearchingPlace(true);
    try {
      setPlaceResults(await searchPlaces(q));
    } catch {
      setPlaceResults([]);
    } finally {
      setSearchingPlace(false);
    }
  };

  const addMember = () => {
    if (members.length >= 8) return;
    setMembers([
      ...members,
      {
        id: createId("m"),
        name: `Member ${members.length + 1}`,
        ageBand: "adult_21_40",
        sensitive: { breathing: false, heart: false, pregnancy: false, extraCare: false },
        blocks: [],
      },
    ]);
  };

  const removeMember = (id: string) => {
    if (members.length <= 1) return;
    setMembers(members.filter((m) => m.id !== id));
  };

  const updateMember = (id: string, updates: Partial<Member>) => {
    setMembers(members.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  };

  const updateRoomField = (id: string, updates: Partial<Room>) => {
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  };

  const meterLevel = (() => {
    if (currentPlace && members.length > 0 && rooms.length > 0 && (rooms[0].purifierCadr ?? 0) > 0 && lifestyle.commute) {
      return { label: t("setup.meter.detailed"), pct: 100, textCls: "text-[var(--success-text)]", fill: "var(--success-text)" };
    }
    if (currentPlace && members.length > 0 && rooms.length > 0) {
      return { label: t("setup.meter.good"), pct: 66, textCls: "text-[var(--brand)]", fill: "var(--brand)" };
    }
    return { label: t("setup.meter.basic"), pct: 33, textCls: "text-[var(--warning-text)]", fill: "var(--warning-text)" };
  })();

  const handleAiExtract = async () => {
    if (!aiSentence.trim()) return;
    setAiExtracting(true);
    setAiFeedback(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: "profile_extract@v1", input: aiSentence }),
      });
      if (!res.ok) {
        setAiFeedback("Could not reach AI extractor. Please enter details using the form below.");
        return;
      }
      const json = await res.json();
      const ops: ExtractedOp[] = Array.isArray(json.output?.ops) ? json.output.ops : [];
      if (ops.length > 0 || json.output?.place_query) {
        const applied = applySetupOpsToState(ops, members, rooms);
        setMembers(applied.members);
        setRooms(applied.rooms);
        if (typeof json.output?.place_query === "string") {
          void handlePlaceSearch(json.output.place_query);
        }
        const memberNote = applied.addedMembers > 0 ? ` (${applied.addedMembers} member(s) added)` : "";
        setAiFeedback(`Applied ${ops.length} setup suggestions${memberNote}.`);
      } else {
        const heuristic = extractHeuristicSetup(aiSentence, members);
        if (heuristic.place) setCurrentPlace(heuristic.place);
        setMembers(heuristic.members);
        setAiFeedback(
          heuristic.hits > 0
            ? `Extracted ${heuristic.hits} initial setting(s). Review and adjust below.`
            : "Could not extract specific parameters. Fill the details manually below.",
        );
      }
    } catch {
      setAiFeedback("AI assistant unavailable. Please enter details using the form below.");
    } finally {
      setAiExtracting(false);
    }
  };

  const handleFinish = () => {
    if (currentPlace) setPlace(currentPlace);
    setMembersInStore(members);
    setRoomsInStore(rooms);
    setLifestyle(lifestyle);
    setSampleMode(false);
    setSetupComplete(true);
    router.push("/today");
  };

  return {
    step,
    setStep,
    aiSentence,
    setAiSentence,
    aiExtracting,
    aiFeedback,
    handleAiExtract,
    currentPlace,
    setCurrentPlace,
    placeQuery,
    placeResults,
    setPlaceResults,
    setPlaceQuery,
    searchingPlace,
    handlePlaceSearch,
    members,
    addMember,
    removeMember,
    updateMember,
    rooms,
    updateRoomField,
    lifestyle,
    setLocalLifestyle,
    meterLevel,
    handleFinish,
  };
}
