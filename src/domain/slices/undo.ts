import type { StateCreator } from "zustand";
import type { AppState } from "@/domain/schema";
import type { SmogGuardStore, UndoSliceState } from "@/domain/slices/types";
import { extractAppState } from "@/domain/slices/defaults";

const MAX_UNDO_FRAMES = 10;

/** Zustand slice maintaining up to 10 undo snapshots of AppState. */
export const createUndoSlice: StateCreator<SmogGuardStore, [], [], UndoSliceState> = (
  set,
  get,
) => ({
  _undoStack: [] as AppState[],
  canUndo: false,

  _pushUndo: () => {
    const current = extractAppState(get());
    set((s) => {
      const stack = [...s._undoStack, current].slice(-MAX_UNDO_FRAMES);
      return { _undoStack: stack, canUndo: stack.length > 0 };
    });
  },

  undo: () => {
    const { _undoStack } = get();
    if (_undoStack.length === 0) return;
    const prev = _undoStack[_undoStack.length - 1];
    const remaining = _undoStack.slice(0, -1);
    set({ ...prev, _undoStack: remaining, canUndo: remaining.length > 0 });
  },
});
