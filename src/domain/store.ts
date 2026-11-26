// @req R-002, R-046

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_KEY } from "@/domain/schema";
import type { SmogGuardStore } from "@/domain/slices/types";
import { extractAppState, getValidatedStorage } from "@/domain/slices/defaults";
import { createHouseholdSlice } from "@/domain/slices/household";
import { createPlaceSlice } from "@/domain/slices/place";
import { createPreferencesSlice } from "@/domain/slices/preferences";
import { createUndoSlice } from "@/domain/slices/undo";

export { createId, type SmogGuardStore } from "@/domain/slices/types";

export const useStore = create<SmogGuardStore>()(
  persist(
    (set, get, store) => ({
      version: 1 as const,
      ...createHouseholdSlice(set, get, store),
      ...createPlaceSlice(set, get, store),
      ...createPreferencesSlice(set, get, store),
      ...createUndoSlice(set, get, store),
    }),
    {
      name: STORAGE_KEY,
      storage: getValidatedStorage(),
      partialize: (state) => extractAppState(state) as unknown as SmogGuardStore,
    },
  ),
);
