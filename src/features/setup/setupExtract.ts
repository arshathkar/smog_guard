import {
  AgeBandSchema,
  TightnessSchema,
  type Member,
  type Place,
  type Room,
} from "@/domain/schema";
import { createId } from "@/domain/store";

export interface ExtractedOp {
  op?: string;
  ageBand?: unknown;
  sensitive?: unknown;
  tightness?: unknown;
  cadrM3h?: unknown;
}

export const DEFAULT_PLACE: Place = {
  name: "Delhi, National Capital Territory of Delhi",
  lat: 28.61,
  lon: 77.23,
  timezone: "Asia/Kolkata",
};

/** Pure helper applying AI-extracted ops to draft setup state without mutating store. */
export function applySetupOpsToState(
  ops: ExtractedOp[],
  members: Member[],
  rooms: Room[],
): { members: Member[]; rooms: Room[]; addedMembers: number } {
  let nextMembers = [...members];
  let nextRooms = [...rooms];
  let addedMembers = 0;

  for (const op of ops) {
    if (op.op === "ADD_MEMBER") {
      const parsedBand = AgeBandSchema.safeParse(op.ageBand);
      if (parsedBand.success && nextMembers.length < 8) {
        nextMembers = [
          ...nextMembers,
          {
            id: createId("m-ai"),
            name: `Member (${parsedBand.data})`,
            ageBand: parsedBand.data,
            sensitive: {
              breathing: !!op.sensitive,
              heart: false,
              pregnancy: false,
              extraCare: false,
            },
            blocks: [],
          },
        ];
        addedMembers++;
      }
    } else if (op.op === "SET_ROOM_TIGHTNESS") {
      const parsedTight = TightnessSchema.safeParse(op.tightness);
      if (parsedTight.success) {
        nextRooms = nextRooms.map((r, i) => (i === 0 ? { ...r, tightness: parsedTight.data } : r));
      }
    } else if (op.op === "SET_PURIFIER" && typeof op.cadrM3h === "number") {
      const cadr = Math.max(0, Math.min(2000, op.cadrM3h));
      nextRooms = nextRooms.map((r, i) => (i === 0 ? { ...r, purifierCadr: cadr } : r));
    }
  }

  return { members: nextMembers, rooms: nextRooms, addedMembers };
}

/** Local heuristic extraction when AI fallback returns no ops. */
export function extractHeuristicSetup(
  sentence: string,
  members: Member[],
): { place: Place | null; members: Member[]; hits: number } {
  const lower = sentence.toLowerCase();
  let place: Place | null = null;
  let hits = 0;

  if (lower.includes("noida")) {
    place = { name: "Noida, Uttar Pradesh", lat: 28.57, lon: 77.33, timezone: "Asia/Kolkata" };
    hits++;
  } else if (lower.includes("lucknow")) {
    place = { name: "Lucknow, Uttar Pradesh", lat: 26.85, lon: 80.95, timezone: "Asia/Kolkata" };
    hits++;
  } else if (lower.includes("delhi")) {
    place = DEFAULT_PLACE;
    hits++;
  }

  let nextMembers = members;
  if (lower.includes("asthma") || lower.includes("breathing")) {
    nextMembers = members.map((m, i) =>
      i === 0 ? { ...m, sensitive: { ...m.sensitive, breathing: true } } : m,
    );
    hits++;
  }

  return { place, members: nextMembers, hits };
}
