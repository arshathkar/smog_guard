// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { STORAGE_KEY } from "@/domain/schema";
import { createId, useStore } from "@/domain/store";
import { DEFAULT_STATE, getValidatedStorage } from "@/domain/slices/defaults";

function resetStoreState() {
  localStorage.clear();
  useStore.setState({ ...DEFAULT_STATE, _undoStack: [], canUndo: false });
}

describe("Store member and room/preference slices", () => {
  beforeEach(resetStoreState);

  it("assigns prefixed unique IDs via createId and addMember/updateMember/removeMember", () => {
    const id1 = createId("m");
    const id2 = createId("m");
    expect(id1.startsWith("m-")).toBe(true);
    expect(id1).not.toBe(id2);

    useStore.getState().addMember({
      name: "Meera",
      ageBand: "adult_21_40",
      sensitive: { breathing: false, heart: false, pregnancy: false, extraCare: false },
      blocks: [],
    });
    const added = useStore.getState().members[0];
    expect(added.id.startsWith("m-")).toBe(true);
    useStore.getState().updateMember(added.id, { name: "Meera K" });
    expect(useStore.getState().members[0].name).toBe("Meera K");
    useStore.getState().removeMember(added.id);
    expect(useStore.getState().members).toHaveLength(0);
  });

  it("updates rooms, place, preferences, calibration, and lifestyle slices", () => {
    const s = useStore.getState();
    s.addRoom({
      id: "main",
      name: "Living",
      kind: "living",
      length: 4,
      width: 4,
      height: 3,
      tightness: "average",
      purifierWatts: 40,
      purifierOnHours: [20],
      windowsOpenHours: [12],
      isMain: true,
      indoorSources: [],
    });
    s.updateRoom("main", { purifierCadr: 240 });
    s.setLifestyle({ cookingFuel: "electric", heating: "electric" });
    s.setCommunity({ enabled: true, units: 40 });
    s.setPlace({ name: "Delhi", lat: 28.61, lon: 77.23, timezone: "Asia/Kolkata" });
    s.setCalibration({ pm25: 310, timestamp: 1000 });
    s.setPreferences({ glassReduced: true, theme: "dark" });
    s.setSampleMode(true);
    s.setSetupComplete(true);

    const state = useStore.getState();
    expect(state.rooms[0].purifierCadr).toBe(240);
    expect(state.lifestyle.cookingFuel).toBe("electric");
    expect(state.place?.name).toBe("Delhi");
    expect(state.preferences.theme).toBe("dark");
    expect(state.setupComplete).toBe(true);
  });
});

describe("Store undo cap and backup storage recovery", () => {
  beforeEach(resetStoreState);

  it("caps undo history at 10 frames and recovers from corrupt primary localStorage", () => {
    const store = useStore.getState();
    for (let i = 1; i <= 12; i++) {
      store.setCalibration({ pm25: 100 + i, timestamp: i });
    }
    expect(useStore.getState()._undoStack).toHaveLength(10);
    expect(useStore.getState().canUndo).toBe(true);
    store.undo();
    expect(useStore.getState().calibration?.pm25).toBe(111);

    localStorage.setItem(STORAGE_KEY, "{corrupt-json");
    expect(getValidatedStorage().getItem(STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem(`${STORAGE_KEY}.backup`)).toBe("{corrupt-json");
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

    const validRaw = JSON.stringify({ state: DEFAULT_STATE, version: 1 });
    localStorage.setItem(STORAGE_KEY, validRaw);
    expect(getValidatedStorage().getItem(STORAGE_KEY)).toEqual({
      state: DEFAULT_STATE,
      version: 1,
    });
  });
});
