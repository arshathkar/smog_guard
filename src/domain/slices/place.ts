import type { StateCreator } from "zustand";
import type { AirSeries, Calibration, Place } from "@/domain/schema";
import type { PlaceSliceActions, SmogGuardStore } from "@/domain/slices/types";
import { DEFAULT_STATE } from "@/domain/slices/defaults";

export type PlaceSlice = Pick<SmogGuardStore, "place" | "air" | "calibration"> & PlaceSliceActions;

/** Zustand slice for user location, cached air series, and monitor calibration. */
export const createPlaceSlice: StateCreator<SmogGuardStore, [], [], PlaceSlice> = (set, get) => ({
  place: DEFAULT_STATE.place,
  air: DEFAULT_STATE.air,
  calibration: DEFAULT_STATE.calibration,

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
});
