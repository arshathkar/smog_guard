import { searchPlaces } from "@/air/client";
import { t } from "@/copy/en";
import type { Lifestyle, Member, Place, Room } from "@/domain/schema";
import { createId } from "@/domain/store";
import {
  applySetupOpsToState,
  extractHeuristicSetup,
  type ExtractedOp,
} from "@/features/setup/setupExtract";

export const DEFAULT_SETUP_MEMBER: Member = {
  id: "m-1",
  name: "You",
  ageBand: "adult_21_40",
  sensitive: { breathing: false, heart: false, pregnancy: false, extraCare: false },
  blocks: [],
};

export const DEFAULT_SETUP_ROOM: Room = {
  id: "room-main",
  name: "Living Room",
  kind: "living",
  length: 4.0,
  width: 4.0,
  height: 3.0,
  tightness: "average",
  purifierCadr: 240,
  purifierWatts: 40,
  purifierOnHours: [18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5, 6, 7],
  windowsOpenHours: [12, 13],
  isMain: true,
  indoorSources: [],
};

/** Compute setup completeness meter label, percent, and theme color tokens. */
export function computeSetupMeter(params: {
  place: Place | null;
  members: Member[];
  rooms: Room[];
  lifestyle: Lifestyle;
}) {
  const { place, members, rooms, lifestyle } = params;
  const hasCore = Boolean(place && members.length > 0 && rooms.length > 0);
  if (hasCore && (rooms[0].purifierCadr ?? 0) > 0 && lifestyle.commute) {
    return {
      label: t("setup.meter.detailed"),
      pct: 100,
      textCls: "text-[var(--success-text)]",
      fill: "var(--success-text)",
    };
  }
  if (hasCore) {
    return {
      label: t("setup.meter.good"),
      pct: 66,
      textCls: "text-[var(--brand)]",
      fill: "var(--brand)",
    };
  }
  return {
    label: t("setup.meter.basic"),
    pct: 33,
    textCls: "text-[var(--warning-text)]",
    fill: "var(--warning-text)",
  };
}

interface SetupExtractOutcome {
  members?: Member[];
  rooms?: Room[];
  place?: Place;
  placeQuery?: string;
  feedback: string;
}

function interpretExtractionPayload(
  json: { output?: { ops?: unknown; place_query?: unknown } },
  sentence: string,
  members: Member[],
  rooms: Room[],
): SetupExtractOutcome {
  const ops: ExtractedOp[] = Array.isArray(json.output?.ops) ? json.output.ops : [];
  const placeQuery =
    typeof json.output?.place_query === "string" ? json.output.place_query : undefined;

  if (ops.length > 0 || placeQuery) {
    const applied = applySetupOpsToState(ops, members, rooms);
    const memberNote = applied.addedMembers > 0 ? ` (${applied.addedMembers} member(s) added)` : "";
    return {
      members: applied.members,
      rooms: applied.rooms,
      placeQuery,
      feedback: `Applied ${ops.length} setup suggestions${memberNote}.`,
    };
  }

  const heuristic = extractHeuristicSetup(sentence, members);
  return {
    members: heuristic.members,
    place: heuristic.place ?? undefined,
    feedback:
      heuristic.hits > 0
        ? `Extracted ${heuristic.hits} initial setting(s). Review and adjust below.`
        : "Could not extract specific parameters. Fill the details manually below.",
  };
}

/** Call profile extraction API and apply returned ops or local heuristics to draft state. */
export async function runSetupExtraction(
  sentence: string,
  members: Member[],
  rooms: Room[],
): Promise<SetupExtractOutcome> {
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task: "profile_extract@v1", input: sentence }),
    });
    if (!res.ok) {
      return {
        feedback: "Could not reach AI extractor. Please enter details using the form below.",
      };
    }
    const json = (await res.json()) as { output?: { ops?: unknown; place_query?: unknown } };
    return interpretExtractionPayload(json, sentence, members, rooms);
  } catch {
    return { feedback: "AI assistant unavailable. Please enter details using the form below." };
  }
}

/** Create a new blank adult household member draft with a unique prefix ID. */
export function createBlankMember(index: number): Member {
  return {
    id: createId("m"),
    name: `Member ${index}`,
    ageBand: "adult_21_40",
    sensitive: { breathing: false, heart: false, pregnancy: false, extraCare: false },
    blocks: [],
  };
}

/** Query Open-Meteo geocoding places safely, returning an empty list on blank or failed requests. */
export async function fetchSetupPlaceResults(q: string): Promise<Place[]> {
  if (!q.trim()) return [];
  try {
    return await searchPlaces(q);
  } catch {
    return [];
  }
}
