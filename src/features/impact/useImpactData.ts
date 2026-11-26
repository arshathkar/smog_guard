"use client";

import { useState, useMemo } from "react";
import { useStore } from "@/domain/store";
import { SAMPLE_MEMBERS, SAMPLE_ROOM, SAMPLE_ROOM_VOLUME } from "@/data/sample-household";
import { SAMPLE_PM25 } from "@/data/sample-day";
import { simulateIndoor, simulateIndoorAllSets, type IndoorConfig } from "@/engines/indoor";
import { compareMemberDose } from "@/engines/exposure";
import { transportSaving, carpoolSaving, burningSaving } from "@/engines/emissions";
import type { Member } from "@/domain/schema";

function computeExposureForMember(params: {
  member: Member;
  room: typeof SAMPLE_ROOM;
  roomVol: number;
  hasRespirator: boolean;
  fitChecked: boolean;
}) {
  const { member, room, roomVol, hasRespirator, fitChecked } = params;
  const todayPM25 = [...SAMPLE_PM25.today];
  const indoorConfig: IndoorConfig = {
    volumeM3: roomVol,
    tightness: room.tightness,
    purifierCadr: room.purifierCadr ?? 240,
  };
  const beforeConfig: IndoorConfig = { ...indoorConfig, purifierCadr: 0 };
  const indoorBeforeCentral = simulateIndoor(
    todayPM25,
    room.windowsOpenHours,
    [],
    beforeConfig,
    "central",
  );
  const indoorAfterSets = simulateIndoorAllSets(todayPM25, [], room.purifierOnHours, indoorConfig);
  const blocks =
    member.blocks && member.blocks.length > 0 ? member.blocks : SAMPLE_MEMBERS[0].blocks;

  return compareMemberDose({
    member,
    blocks,
    outdoorPM25: todayPM25,
    indoorBeforeCentral,
    indoorAfterSets,
    hasRespirator,
    fitChecked,
  });
}

/** Compute personal exposure-dose comparisons and city emissions savings for the active household. */
export function useImpactData() {
  const storeMembers = useStore((s) => s.members);
  const storeRooms = useStore((s) => s.rooms);
  const lifestyle = useStore((s) => s.lifestyle);

  const members: Member[] = storeMembers.length > 0 ? storeMembers : SAMPLE_MEMBERS;
  const room = storeRooms[0] ?? SAMPLE_ROOM;
  const roomVol = room ? room.length * room.width * room.height : SAMPLE_ROOM_VOLUME;

  const [selectedMemberId, setSelectedMemberId] = useState<string>(members[0]?.id ?? "aarav");
  const [activeTab, setActiveTab] = useState<"air" | "city">("air");
  const [ledgerChecked, setLedgerChecked] = useState<Record<string, boolean>>({
    clean_air_room: true,
    metro_commute: true,
    no_wood_burn: true,
  });

  const member = members.find((m) => m.id === selectedMemberId) ?? members[0];
  const exposureData = useMemo(
    () =>
      computeExposureForMember({
        member,
        room,
        roomVol,
        hasRespirator: lifestyle.hasRespirator,
        fitChecked: lifestyle.fitChecked,
      }),
    [member, room, roomVol, lifestyle.hasRespirator, lifestyle.fitChecked],
  );

  const emissionsData = useMemo(() => {
    const kmPerWeek = lifestyle.commute?.km
      ? lifestyle.commute.km * 2 * (lifestyle.commute.daysPerWeek ?? 5)
      : 150;
    return {
      metro: transportSaving("car", "metro", kmPerWeek),
      carpool: carpoolSaving(kmPerWeek, 1, 3),
      woodBurn: burningSaving("wood", 3),
    };
  }, [lifestyle]);

  return {
    members,
    member,
    selectedMemberId,
    setSelectedMemberId,
    activeTab,
    setActiveTab,
    ledgerChecked,
    toggleLedger: (key: string) => setLedgerChecked((prev) => ({ ...prev, [key]: !prev[key] })),
    exposureData,
    emissionsData,
  };
}
