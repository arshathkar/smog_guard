import { describe, expect, it } from "vitest";
import {
  computeSetupMeter,
  createBlankMember,
  DEFAULT_SETUP_MEMBER,
  DEFAULT_SETUP_ROOM,
} from "@/features/setup/setupHelpers";
import type { Room, Lifestyle, Place } from "@/domain/schema";

const PLACE: Place = { name: "Delhi, India", lat: 28.6, lon: 77.2, timezone: "Asia/Kolkata" };

const LIFESTYLE_FULL: Lifestyle = {
  cookingFuel: "lpg",
  heating: "electric",
  waste: "collected",
  scheduleFlex: "flexible",
  hasRespirator: false,
  fitChecked: false,
  commute: { mode: "metro", km: 15, daysPerWeek: 5, occupants: 1 },
};

const LIFESTYLE_MINIMAL: Lifestyle = {
  cookingFuel: "lpg",
  heating: "none",
  waste: "collected",
  scheduleFlex: "flexible",
  hasRespirator: false,
  fitChecked: false,
};

describe("computeSetupMeter", () => {
  it("returns basic when missing place, members, or rooms", () => {
    const result = computeSetupMeter({
      place: null,
      members: [],
      rooms: [],
      lifestyle: LIFESTYLE_MINIMAL,
    });
    expect(result.pct).toBe(33);
    expect(result.label).toBeTruthy();
  });

  it("returns good when core items present but no purifier or commute", () => {
    const rooms: Room[] = [{ ...DEFAULT_SETUP_ROOM, purifierCadr: 0 }];
    const result = computeSetupMeter({
      place: PLACE,
      members: [DEFAULT_SETUP_MEMBER],
      rooms,
      lifestyle: LIFESTYLE_MINIMAL,
    });
    expect(result.pct).toBe(66);
  });

  it("returns detailed when purifier and commute are configured", () => {
    const result = computeSetupMeter({
      place: PLACE,
      members: [DEFAULT_SETUP_MEMBER],
      rooms: [DEFAULT_SETUP_ROOM],
      lifestyle: LIFESTYLE_FULL,
    });
    expect(result.pct).toBe(100);
  });
});

describe("createBlankMember", () => {
  it("creates a member with unique ID and default adult age band", () => {
    const m1 = createBlankMember(1);
    const m2 = createBlankMember(2);
    expect(m1.id).toMatch(/^m-/);
    expect(m2.id).toMatch(/^m-/);
    expect(m1.id).not.toBe(m2.id);
    expect(m1.ageBand).toBe("adult_21_40");
    expect(m1.name).toBe("Member 1");
    expect(m2.name).toBe("Member 2");
  });
});

describe("DEFAULT_SETUP_MEMBER and DEFAULT_SETUP_ROOM", () => {
  it("has valid default member fields", () => {
    expect(DEFAULT_SETUP_MEMBER.ageBand).toBe("adult_21_40");
    expect(DEFAULT_SETUP_MEMBER.sensitive.breathing).toBe(false);
    expect(DEFAULT_SETUP_MEMBER.blocks).toEqual([]);
  });

  it("has valid default room fields with purifier", () => {
    expect(DEFAULT_SETUP_ROOM.kind).toBe("living");
    expect(DEFAULT_SETUP_ROOM.purifierCadr).toBe(240);
    expect(DEFAULT_SETUP_ROOM.tightness).toBe("average");
    const vol = DEFAULT_SETUP_ROOM.length * DEFAULT_SETUP_ROOM.width * DEFAULT_SETUP_ROOM.height;
    expect(vol).toBe(48);
  });
});
