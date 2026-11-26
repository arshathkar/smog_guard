import type { StateCreator } from "zustand";
import type { Preferences } from "@/domain/schema";
import type { PreferencesSliceActions, SmogGuardStore } from "@/domain/slices/types";
import { DEFAULT_STATE } from "@/domain/slices/defaults";

export type PreferencesSlice = Pick<
  SmogGuardStore,
  "preferences" | "setupComplete" | "sampleMode"
> &
  PreferencesSliceActions;

/** Zustand slice for visual/accessibility preferences, sample mode, and setup status. */
export const createPreferencesSlice: StateCreator<SmogGuardStore, [], [], PreferencesSlice> = (
  set,
  get,
) => ({
  preferences: DEFAULT_STATE.preferences,
  setupComplete: DEFAULT_STATE.setupComplete,
  sampleMode: DEFAULT_STATE.sampleMode,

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
});
