import type { StateCreator } from "zustand";
import type { Community, Lifestyle, Member, Room } from "@/domain/schema";
import { createId, type HouseholdSliceActions, type SmogGuardStore } from "@/domain/slices/types";
import { DEFAULT_STATE } from "@/domain/slices/defaults";

export type HouseholdSlice = Pick<
  SmogGuardStore,
  "members" | "rooms" | "lifestyle" | "community"
> &
  HouseholdSliceActions;

/** Zustand slice for household members, rooms, lifestyle choices, and community config. */
export const createHouseholdSlice: StateCreator<SmogGuardStore, [], [], HouseholdSlice> = (
  set,
  get,
) => ({
  members: DEFAULT_STATE.members,
  rooms: DEFAULT_STATE.rooms,
  lifestyle: DEFAULT_STATE.lifestyle,
  community: DEFAULT_STATE.community,

  addMember: (member: Omit<Member, "id">) => {
    get()._pushUndo();
    const withId: Member = { ...member, id: createId("m") };
    set((s) => ({ members: [...s.members, withId] }));
  },

  removeMember: (id: string) => {
    get()._pushUndo();
    set((s) => ({ members: s.members.filter((m) => m.id !== id) }));
  },

  updateMember: (id: string, updates: Partial<Member>) => {
    get()._pushUndo();
    set((s) => ({
      members: s.members.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    }));
  },

  setMembers: (members: Member[]) => {
    get()._pushUndo();
    set({ members });
  },

  addRoom: (room: Room) => {
    get()._pushUndo();
    set((s) => ({ rooms: [...s.rooms, room] }));
  },

  updateRoom: (id: string, updates: Partial<Room>) => {
    get()._pushUndo();
    set((s) => ({
      rooms: s.rooms.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    }));
  },

  removeRoom: (id: string) => {
    get()._pushUndo();
    set((s) => ({ rooms: s.rooms.filter((r) => r.id !== id) }));
  },

  setRooms: (rooms: Room[]) => {
    get()._pushUndo();
    set({ rooms });
  },

  setLifestyle: (updates: Partial<Lifestyle>) => {
    get()._pushUndo();
    set((s) => ({ lifestyle: { ...s.lifestyle, ...updates } }));
  },

  setCommunity: (updates: Partial<Community>) => {
    get()._pushUndo();
    set((s) => ({ community: { ...s.community, ...updates } }));
  },
});
