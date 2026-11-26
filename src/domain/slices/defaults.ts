import { createJSONStorage } from "zustand/middleware";
import { AppStateSchema, STORAGE_KEY, type AppState } from "@/domain/schema";
import type { SmogGuardStore } from "@/domain/slices/types";

export const DEFAULT_STATE: AppState = {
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

/** Extract serializable AppState fields without slice action closures or undo history. */
export function extractAppState(store: SmogGuardStore): AppState {
  const snapshot: Record<string, unknown> = {};
  for (const key of Object.keys(store)) {
    if (!ACTION_KEYS.has(key)) {
      snapshot[key] = store[key as keyof SmogGuardStore];
    }
  }
  return snapshot as AppState;
}

/** Return SSR-safe localStorage adapter with Zod validation and corrupt backup recovery. */
export function getValidatedStorage() {
  if (typeof window === "undefined") {
    return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  }

  const base = createJSONStorage(() => localStorage);
  if (!base) {
    return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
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
            localStorage.setItem(`${STORAGE_KEY}.backup`, raw);
            localStorage.removeItem(name);
            return null;
          }
        }
        return base.getItem(name);
      } catch {
        const raw = localStorage.getItem(name);
        if (raw) {
          localStorage.setItem(`${STORAGE_KEY}.backup`, raw);
          localStorage.removeItem(name);
        }
        return null;
      }
    },
    setItem: base.setItem,
    removeItem: base.removeItem,
  };
}
