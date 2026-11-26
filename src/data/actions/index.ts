// @req R-005, R-009

import { ROUTINE_ACTIONS } from "@/data/actions/routine";
import { INDOOR_ACTIONS } from "@/data/actions/indoor";
import { SWITCH_ACTIONS } from "@/data/actions/switch";
import { COMMUNITY_ACTIONS } from "@/data/actions/community";
import type { Action } from "@/data/actions/schema";

export { ActionSchema, type Action } from "@/data/actions/schema";

export const ACTIONS: Action[] = [
  ...ROUTINE_ACTIONS,
  ...INDOOR_ACTIONS,
  ...SWITCH_ACTIONS,
  ...COMMUNITY_ACTIONS,
];

/** Look up an action by its id. Returns `undefined` if not found. */
export function findAction(id: string): Action | undefined {
  return ACTIONS.find((a) => a.id === id);
}
