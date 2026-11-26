// @req R-002, R-046

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  AppStateSchema,
  type AppState,
  type Member,
  type Room,
  type Lifestyle,
  type Place,
  type AirSeries,
  type Calibration,
  type Community,
  type Preferences,
  STORAGE_KEY,
} from "@/domain/schema";

/* ------------------------------------------------------------------ */
/*  Store interface                                                    */
/* ------------------------------------------------------------------ */

export function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

interface SmogGuardStore extends AppState {
  addMember: (member: Omit<Member, "id">) => void;
  removeMember: (id: string) => void;
  updateMember: (id: string, updates: Partial<Member>) => void;
  setMembers: (members: Member[]) => void;
  addRoom: (room: Room) => void;
  updateRoom: (id: string, updates: Partial<Room>) => void;
  removeRoom: (id: string) => void;
  setRooms: (rooms: Room[]) => void;
  setLifestyle: (updates: Partial<Lifestyle>) => void;
  setPlace: (place: Place | null) => void;
  setAir: (air: AirSeries | null) => void;
  setCalibration: (cal: Calibration) => void;
  setCommunity: (updates: Partial<Community>) => void;
  setPreferences: (updates: Partial<Preferences>) => void;
  setSampleMode: (on: boolean) => void;
  setSetupComplete: (done: boolean) => void;
  undo: () => void;
  canUndo: boolean;
  _undoStack: AppState[];
  _pushUndo: () => void;
}

/* ------------------------------------------------------------------ */
/*  Default state                                                      */
/* ------------------------------------------------------------------ */

const DEFAULT_STATE: AppState = {
  version: 1 as const,
  members: [],
  rooms: [],
  lifestyle: {
    cookingFuel: "lpg",
    heating: "none",
    waste: "collected",
    scheduleFlex: "flexible",
    hasRespirator: false,
    fitChecked: false,
  },
  place: null,
  air: null,
  calibration: null,
  community: {
    enabled: false,
    type: null,
    units: 1,
    outdoorWorkers: 0,
    sources: [],
    sharedRooms: [],
  },
  preferences: {
    theme: "system",
    glassReduced: false,
    contrastHigh: false,
    textSize: "normal",
    motionReduced: false,
    aiEnabled: true,
  },
  setupComplete: false,
  sampleMode: false,
};

/* ------------------------------------------------------------------ */
/*  Custom storage with Zod validation                                 */
/* ------------------------------------------------------------------ */

function getValidatedStorage() {
  if (typeof window === "undefined") {
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    };
  }

  const base = createJSONStorage(() => localStorage);
  if (!base) {
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    };
  }

  return {
    getItem: (name: string) => {
      try {
        const raw = localStorage.getItem(name);
        if (raw === null) return null;
        const parsed = JSON.parse(raw) as { state?: unknown };
        if (parsed.state !== undefined) {
          const result = AppStateSchema.safeParse(parsed.state);
          if (!result.success) {
            console.warn("[SmogGuard] State validation failed, backing up.", result.error.issues);
            localStorage.setItem(STORAGE_KEY + ".backup", raw);
            localStorage.removeItem(name);
            return null;
          }
        }
        return base.getItem(name);
      } catch {
        const raw = localStorage.getItem(name);
        if (raw) {
          localStorage.setItem(STORAGE_KEY + ".backup", raw);
          localStorage.removeItem(name);
        }
        return null;
      }
    },
    setItem: base.setItem,
    removeItem: base.removeItem,
  };
}

/* ------------------------------------------------------------------ */
/*  Helper: extract plain AppState from the store                      */
/* ------------------------------------------------------------------ */

const ACTION_KEYS: ReadonlySet<string> = new Set<string>([
  "addMember",
  "removeMember",
  "updateMember",
  "setMembers",
  "addRoom",
  "updateRoom",
  "removeRoom",
  "setRooms",
  "setLifestyle",
  "setPlace",
  "setAir",
  "setCalibration",
  "setCommunity",
  "setPreferences",
  "setSampleMode",
  "setSetupComplete",
  "undo",
  "canUndo",
  "_undoStack",
  "_pushUndo",
]);

function extractAppState(store: SmogGuardStore): AppState {
  const snapshot: Record<string, unknown> = {};
  for (const key of Object.keys(store)) {
    if (!ACTION_KEYS.has(key)) {
      snapshot[key] = store[key as keyof SmogGuardStore];
    }
  }
  return snapshot as AppState;
}

/* ------------------------------------------------------------------ */
/*  Store                                                              */
/* ------------------------------------------------------------------ */

export const useStore = create<SmogGuardStore>()(
  persist(
    (set, get) => ({
      /* ---- state ---- */
      ...DEFAULT_STATE,

      /* ---- undo internals ---- */
      _undoStack: [] as AppState[],
      canUndo: false,

      _pushUndo: () => {
        const current = extractAppState(get());
        set((s) => {
          const stack = [...s._undoStack, current].slice(-10);
          return { _undoStack: stack, canUndo: stack.length > 0 };
        });
      },

      /* ---- actions ---- */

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
          members: s.members.map((m) =>
            m.id === id ? { ...m, ...updates } : m,
          ),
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
          rooms: s.rooms.map((r) =>
            r.id === id ? { ...r, ...updates } : r,
          ),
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

      setPlace: (place: Place | null) => {
        get()._pushUndo();
        set({ place });
      },

      setAir: (air: AirSeries | null) => {
        get()._pushUndo();
        set({ air });
      },

      setCalibration: (cal: Calibration) => {
        get()._pushUndo();
        set({ calibration: cal });
      },

      setCommunity: (updates: Partial<Community>) => {
        get()._pushUndo();
        set((s) => ({ community: { ...s.community, ...updates } }));
      },

      setPreferences: (updates: Partial<Preferences>) => {
        get()._pushUndo();
        set((s) => ({ preferences: { ...s.preferences, ...updates } }));
      },

      setSampleMode: (on: boolean) => {
        get()._pushUndo();
        set({ sampleMode: on });
      },

      setSetupComplete: (done: boolean) => {
        get()._pushUndo();
        set({ setupComplete: done });
      },

      undo: () => {
        const { _undoStack } = get();
        if (_undoStack.length === 0) return;
        const prev = _undoStack[_undoStack.length - 1];
        const remaining = _undoStack.slice(0, -1);
        set({ ...prev, _undoStack: remaining, canUndo: remaining.length > 0 });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: getValidatedStorage(),
      partialize: (state) => extractAppState(state) as unknown as SmogGuardStore,
    },
  ),
);
