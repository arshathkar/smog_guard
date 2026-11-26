// @req R-002
// Sample household — family of four (Appendix E.2c)
// Used for golden vector verification and the sample severe-smog day demo

import type { Member, Room, Block } from "@/domain/schema";

// ─── Routine templates (§7.2) ───────────────────────────────────────

/** School-age child (6–10): Aarav */
const CHILD_BLOCKS: Block[] = [
  {
    start: 0,
    end: 6.5,
    place: "home",
    activity: "sleep",
    kind: "sleep",
    flexible: false,
    external: false,
  },
  {
    start: 6.5,
    end: 7.5,
    place: "home",
    activity: "light",
    kind: "home",
    flexible: false,
    external: false,
  },
  {
    start: 7.5,
    end: 8.25,
    place: "outdoors",
    activity: "light",
    kind: "travel",
    flexible: false,
    external: true,
  },
  {
    start: 8.25,
    end: 14.5,
    place: "school_work",
    activity: "sedentary",
    kind: "school",
    flexible: false,
    external: true,
  },
  {
    start: 14.5,
    end: 15.25,
    place: "outdoors",
    activity: "light",
    kind: "travel",
    flexible: false,
    external: true,
  },
  {
    start: 15.25,
    end: 17,
    place: "home",
    activity: "sedentary",
    kind: "home",
    flexible: false,
    external: false,
  },
  {
    start: 17,
    end: 18,
    place: "outdoors",
    activity: "moderate",
    kind: "play",
    flexible: true,
    external: false,
  },
  {
    start: 18,
    end: 22,
    place: "home",
    activity: "sedentary",
    kind: "home",
    flexible: false,
    external: false,
  },
  {
    start: 22,
    end: 24,
    place: "home",
    activity: "sleep",
    kind: "sleep",
    flexible: false,
    external: false,
  },
];

/** Working adult (41–60): Meera */
const ADULT_BLOCKS: Block[] = [
  {
    start: 0,
    end: 6.5,
    place: "home",
    activity: "sleep",
    kind: "sleep",
    flexible: false,
    external: false,
  },
  {
    start: 6.5,
    end: 8.5,
    place: "home",
    activity: "light",
    kind: "home",
    flexible: false,
    external: false,
  },
  {
    start: 8.5,
    end: 9.25,
    place: "outdoors",
    activity: "light",
    kind: "travel",
    flexible: false,
    external: true,
  },
  {
    start: 9.25,
    end: 18,
    place: "school_work",
    activity: "sedentary",
    kind: "work",
    flexible: false,
    external: true,
  },
  {
    start: 18,
    end: 18.75,
    place: "outdoors",
    activity: "light",
    kind: "travel",
    flexible: false,
    external: true,
  },
  {
    start: 18.75,
    end: 19,
    place: "home",
    activity: "light",
    kind: "home",
    flexible: false,
    external: false,
  },
  {
    start: 19,
    end: 20,
    place: "outdoors",
    activity: "moderate",
    kind: "walk",
    flexible: true,
    external: false,
  },
  {
    start: 20,
    end: 23,
    place: "home",
    activity: "sedentary",
    kind: "home",
    flexible: false,
    external: false,
  },
  {
    start: 23,
    end: 24,
    place: "home",
    activity: "sleep",
    kind: "sleep",
    flexible: false,
    external: false,
  },
];

// ─── Members ────────────────────────────────────────────────────────

export const SAMPLE_MEMBERS: Member[] = [
  {
    id: "aarav",
    name: "Aarav",
    ageBand: "child_6_10",
    sensitive: { breathing: false, heart: false, pregnancy: false, extraCare: false },
    blocks: CHILD_BLOCKS,
  },
  {
    id: "meera",
    name: "Meera",
    ageBand: "adult_41_60",
    sensitive: { breathing: false, heart: false, pregnancy: false, extraCare: false },
    blocks: ADULT_BLOCKS,
  },
  {
    id: "diya",
    name: "Diya",
    ageBand: "teen_11_15",
    sensitive: { breathing: false, heart: false, pregnancy: false, extraCare: false },
    blocks: [], // not used in golden vectors
  },
  {
    id: "dadaji",
    name: "Dadaji",
    ageBand: "senior_61_80",
    sensitive: { breathing: false, heart: false, pregnancy: false, extraCare: false },
    blocks: [], // used only for the older-adult outing in G-2
  },
];

// ─── Room ───────────────────────────────────────────────────────────

export const SAMPLE_ROOM: Room = {
  id: "main",
  name: "Living room",
  kind: "living",
  length: 4.0,
  width: 4.0,
  height: 3.0,
  tightness: "average",
  purifierCadr: 240, // m³/h
  purifierWatts: 40,
  purifierOnHours: [15, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5, 6, 7],
  windowsOpenHours: [7, 8, 18, 19], // "as is" habit
  isMain: true,
  indoorSources: [],
};

/** Room volume: 4 × 4 × 3 = 48 m³ */
export const SAMPLE_ROOM_VOLUME = 48;
