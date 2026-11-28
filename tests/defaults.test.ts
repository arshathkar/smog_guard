import { describe, expect, it } from "vitest";
import { DEFAULT_STATE, extractAppState, getValidatedStorage } from "@/domain/slices/defaults";

describe("DEFAULT_STATE", () => {
  it("has correct default field values", () => {
    expect(DEFAULT_STATE.version).toBe(1);
    expect(DEFAULT_STATE.members).toEqual([]);
    expect(DEFAULT_STATE.rooms).toEqual([]);
    expect(DEFAULT_STATE.place).toBeNull();
    expect(DEFAULT_STATE.air).toBeNull();
    expect(DEFAULT_STATE.calibration).toBeNull();
    expect(DEFAULT_STATE.setupComplete).toBe(false);
    expect(DEFAULT_STATE.sampleMode).toBe(false);
  });

  it("has correct default lifestyle values", () => {
    expect(DEFAULT_STATE.lifestyle.cookingFuel).toBe("lpg");
    expect(DEFAULT_STATE.lifestyle.heating).toBe("none");
    expect(DEFAULT_STATE.lifestyle.waste).toBe("collected");
    expect(DEFAULT_STATE.lifestyle.scheduleFlex).toBe("flexible");
    expect(DEFAULT_STATE.lifestyle.hasRespirator).toBe(false);
  });

  it("has correct default preferences", () => {
    expect(DEFAULT_STATE.preferences.theme).toBe("system");
    expect(DEFAULT_STATE.preferences.aiEnabled).toBe(true);
    expect(DEFAULT_STATE.preferences.motionReduced).toBe(false);
    expect(DEFAULT_STATE.preferences.contrastHigh).toBe(false);
    expect(DEFAULT_STATE.preferences.glassReduced).toBe(false);
    expect(DEFAULT_STATE.preferences.textSize).toBe("normal");
  });

  it("has correct default community values", () => {
    expect(DEFAULT_STATE.community.enabled).toBe(false);
    expect(DEFAULT_STATE.community.type).toBeNull();
    expect(DEFAULT_STATE.community.units).toBe(1);
  });
});

describe("extractAppState", () => {
  it("strips action keys from store snapshot", () => {
    const mockStore = {
      ...DEFAULT_STATE,
      _undoStack: [],
      canUndo: false,
      addMember: () => {},
      removeMember: () => {},
      updateMember: () => {},
      setMembers: () => {},
      addRoom: () => {},
      updateRoom: () => {},
      removeRoom: () => {},
      setRooms: () => {},
      setLifestyle: () => {},
      setPlace: () => {},
      setAir: () => {},
      setCalibration: () => {},
      setCommunity: () => {},
      setPreferences: () => {},
      setSampleMode: () => {},
      setSetupComplete: () => {},
      undo: () => {},
      _pushUndo: () => {},
    };
    const extracted = extractAppState(mockStore as never);
    expect(extracted.version).toBe(1);
    expect(extracted.members).toEqual([]);
    expect("addMember" in extracted).toBe(false);
    expect("_undoStack" in extracted).toBe(false);
  });
});

describe("getValidatedStorage", () => {
  it("returns a storage adapter with getItem, setItem, removeItem", () => {
    const storage = getValidatedStorage();
    expect(typeof storage.getItem).toBe("function");
    expect(typeof storage.setItem).toBe("function");
    expect(typeof storage.removeItem).toBe("function");
  });
});
