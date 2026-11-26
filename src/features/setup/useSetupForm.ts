"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/domain/store";
import type { Lifestyle, Member, Place, Room } from "@/domain/schema";
import { DEFAULT_PLACE } from "@/features/setup/setupExtract";
import {
  DEFAULT_SETUP_MEMBER,
  DEFAULT_SETUP_ROOM,
  computeSetupMeter,
  createBlankMember,
  fetchSetupPlaceResults,
  runSetupExtraction,
} from "@/features/setup/setupHelpers";

export type SetupStep = 1 | 2 | 3 | 4;

function useSetupEntities() {
  const storePlace = useStore((s) => s.place);
  const storeMembers = useStore((s) => s.members);
  const storeRooms = useStore((s) => s.rooms);
  const storeLifestyle = useStore((s) => s.lifestyle);

  const [currentPlace, setCurrentPlace] = useState<Place | null>(storePlace ?? DEFAULT_PLACE);
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeResults, setPlaceResults] = useState<Place[]>([]);
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [members, setMembers] = useState<Member[]>(
    storeMembers.length > 0 ? storeMembers : [DEFAULT_SETUP_MEMBER],
  );
  const [rooms, setRooms] = useState<Room[]>(
    storeRooms.length > 0 ? storeRooms : [DEFAULT_SETUP_ROOM],
  );
  const [lifestyle, setLocalLifestyle] = useState<Lifestyle>(storeLifestyle);

  const handlePlaceSearch = async (q: string) => {
    setPlaceQuery(q);
    setSearchingPlace(Boolean(q.trim()));
    setPlaceResults(await fetchSetupPlaceResults(q));
    setSearchingPlace(false);
  };

  return {
    currentPlace,
    setCurrentPlace,
    placeQuery,
    setPlaceQuery,
    placeResults,
    setPlaceResults,
    searchingPlace,
    handlePlaceSearch,
    members,
    setMembers,
    rooms,
    setRooms,
    lifestyle,
    setLocalLifestyle,
    addMember: () =>
      members.length < 8 && setMembers([...members, createBlankMember(members.length + 1)]),
    removeMember: (id: string) =>
      members.length > 1 && setMembers(members.filter((m) => m.id !== id)),
    updateMember: (id: string, updates: Partial<Member>) =>
      setMembers(members.map((m) => (m.id === id ? { ...m, ...updates } : m))),
    updateRoomField: (id: string, updates: Partial<Room>) =>
      setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r))),
  };
}

/** Manage multi-step setup wizard state, place search, AI extraction, and store commit. */
export function useSetupForm() {
  const router = useRouter();
  const entities = useSetupEntities();
  const [step, setStep] = useState<SetupStep>(1);
  const [aiSentence, setAiSentence] = useState("");
  const [aiExtracting, setAiExtracting] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);

  const handleAiExtract = async () => {
    if (!aiSentence.trim()) return;
    setAiExtracting(true);
    setAiFeedback(null);
    const out = await runSetupExtraction(aiSentence, entities.members, entities.rooms);
    if (out.members) entities.setMembers(out.members);
    if (out.rooms) entities.setRooms(out.rooms);
    if (out.place) entities.setCurrentPlace(out.place);
    if (out.placeQuery) void entities.handlePlaceSearch(out.placeQuery);
    setAiFeedback(out.feedback);
    setAiExtracting(false);
  };

  const handleFinish = () => {
    const store = useStore.getState();
    if (entities.currentPlace) store.setPlace(entities.currentPlace);
    store.setMembers(entities.members);
    store.setRooms(entities.rooms);
    store.setLifestyle(entities.lifestyle);
    store.setSampleMode(false);
    store.setSetupComplete(true);
    router.push("/today");
  };

  const meterLevel = computeSetupMeter({
    place: entities.currentPlace,
    members: entities.members,
    rooms: entities.rooms,
    lifestyle: entities.lifestyle,
  });

  return {
    ...entities,
    step,
    setStep,
    aiSentence,
    setAiSentence,
    aiExtracting,
    aiFeedback,
    handleAiExtract,
    meterLevel,
    handleFinish,
  };
}
