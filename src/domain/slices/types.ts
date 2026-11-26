import type {
  AirSeries,
  AppState,
  Calibration,
  Community,
  Lifestyle,
  Member,
  Place,
  Preferences,
  Room,
} from "@/domain/schema";

export interface HouseholdSliceActions {
  addMember: (member: Omit<Member, "id">) => void;
  removeMember: (id: string) => void;
  updateMember: (id: string, updates: Partial<Member>) => void;
  setMembers: (members: Member[]) => void;
  addRoom: (room: Room) => void;
  updateRoom: (id: string, updates: Partial<Room>) => void;
  removeRoom: (id: string) => void;
  setRooms: (rooms: Room[]) => void;
  setLifestyle: (updates: Partial<Lifestyle>) => void;
  setCommunity: (updates: Partial<Community>) => void;
}

export interface PlaceSliceActions {
  setPlace: (place: Place | null) => void;
  setAir: (air: AirSeries | null) => void;
  setCalibration: (cal: Calibration) => void;
}

export interface PreferencesSliceActions {
  setPreferences: (updates: Partial<Preferences>) => void;
  setSampleMode: (on: boolean) => void;
  setSetupComplete: (done: boolean) => void;
}

export interface UndoSliceState {
  undo: () => void;
  canUndo: boolean;
  _undoStack: AppState[];
  _pushUndo: () => void;
}

export type SmogGuardStore = AppState &
  HouseholdSliceActions &
  PlaceSliceActions &
  PreferencesSliceActions &
  UndoSliceState;

/** Create a collision-resistant local identifier with a domain prefix. */
export function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}
