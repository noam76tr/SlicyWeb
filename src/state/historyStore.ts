/**
 * SlicyWeb
 * History Store Definition
 *
 * Undo and redo stacks (UNDO_REDO_SPEC.md, History Architecture):
 * - record(): a new action goes on the undo stack (at most
 *   MAX_HISTORY_SIZE, the oldest is dropped) and clears the redo stack
 *   (Redo Clearing Rule);
 * - takeUndo() / takeRedo(): remove the last action of a stack; the
 *   caller restores it, then puts it on the other stack (pushRedo /
 *   pushUndo);
 * - clear(): empties both stacks (project closed or opened, Phase 13).
 *
 * Actions are recorded by TransformService (Phase 6: transforms only,
 * decision of Noam; Phase 11 lot 98: the orientations applied by the
 * optimization, one action OPTIMIZATION) and by ObjectEditService (lot 100:
 * Delete and Duplicate, actions DELETE and DUPLICATE; lot 101: Arrange,
 * one action ARRANGE) and by ObjectStateService (lot 106: Rename, Hide
 * and Show, Lock and Unlock, actions RENAME, VISIBILITY, LOCK). The
 * toolbar and the
 * Edit menu read canUndo and canRedo.
 *
 * No business logic.
 *
 * Based on:
 * - UNDO_REDO_SPEC.md (History Architecture, History Entry Schema,
 *   Action Types, Redo Clearing Rule, Maximum History Size; 2.3.0:
 *   Orientation Optimization; 2.4.0: Delete Actions, Duplicate Actions,
 *   Geometry Storage Rules; 2.5.0: Arrange Objects; 2.6.0: Rename, Hide
 *   And Show, Lock And Unlock)
 */

import { create } from "zustand";

import { MAX_HISTORY_SIZE } from "../constants/HistoryConstants";

import type { BufferGeometry } from "three";

import type { Analysis, SupportZone } from "../types/Analysis";
import type { FaceAreas } from "../types/CostEstimation";
import type { Object3D, Transform } from "../types/Object3D";

/**
 * Action types of a transform (UNDO_REDO_SPEC.md, Action Types; Phase 6;
 * OPTIMIZATION: Orientation Optimization, 2.3.0; ARRANGE: Arrange Objects,
 * 2.5.0, lot 101)
 */
export type TransformActionType =
  "MOVE" | "ROTATE" | "SCALE" | "OPTIMIZATION" | "ARRANGE";

/**
 * Action types of the objects of the scene (UNDO_REDO_SPEC.md 2.4.0,
 * Delete Actions, Duplicate Actions; lot 100)
 */
export type SceneActionType = "DELETE" | "DUPLICATE";

/**
 * Action types of the name, the visibility and the lock of objects
 * (UNDO_REDO_SPEC.md 2.6.0; lot 106, decision 112 of Noam, Q17 A)
 */
/**
 * RENAME, VISIBILITY, LOCK (lot 106); PRINT_SETTINGS (Phase 15, lot 123,
 * ADR-041, decision 135 Q14 A: a preset chosen, a value changed, the
 * values reset, an optimization applied)
 */
/**
 * SUPPORT_ZONES (Phase 19, lot 182, decision 187, Q24 A): a zone of
 * support added or removed by a click, or the zones reset
 */
/**
 * FILAMENT (Phase 20, lot 190, ADR-050, Q17 A): the slot of the
 * filaments of objects or of a part chosen
 */
export type ObjectStateActionType =
  | "RENAME"
  | "VISIBILITY"
  | "LOCK"
  | "PRINT_SETTINGS"
  | "SUPPORT_ZONES"
  | "FILAMENT";

export type HistoryActionType =
  TransformActionType | SceneActionType | ObjectStateActionType;

/** Name, visibility and lock of an object (the fields an action changes) */
export type ObjectState = Partial<
  Pick<
    Object3D,
    | "name"
    | "visible"
    | "locked"
    | "printSettings"
    | "supportEdits"
    | "filamentSlot"
    | "parts"
    | "paint"
  >
>;

/**
 * An object of the scene as it was when it left the scene (deleted, or
 * a copy removed by undo), to put it back as it was (UNDO_REDO_SPEC.md
 * 2.4.0). Kept in memory only, never saved. The geometry is referenced,
 * not copied (Geometry Storage Rules).
 */
export interface ObjectSnapshot {
  object: Object3D;

  /** Place of the object in the list of the scene */
  index: number;

  geometry: BufferGeometry;

  /** Its analysis (with the category chosen by the user), or null */
  analysis: Analysis | null;

  /** Triangles beyond 45 degrees of its analysis, or null */
  overhangTriangles: Uint32Array | null;

  /** Zones of support of its analysis (lot 182), or null */
  supportZones: SupportZone[] | null;

  /** Areas of the faces of its analysis (Phase 12), or null */
  faceAreas: FaceAreas | null;

  /** Its last analysis found a mesh not closed (ANA_002) */
  openMesh: boolean;

  /** Its last analysis found parts touching along an edge (ANA_005) */
  nonManifold: boolean;
}

/**
 * Entry of the history (UNDO_REDO_SPEC.md, History Entry Schema) for a
 * transform: before and after hold the transform of each object changed,
 * by objectId.
 */
export interface TransformHistoryEntry {
  actionId: string;

  type: TransformActionType;

  /** ISO 8601 */
  timestamp: string;

  before: Record<string, Transform>;

  after: Record<string, Transform>;
}

/**
 * Entry of the history for Delete and Duplicate (lot 100): before holds
 * the objects present before the action and absent after it (DELETE),
 * after the objects absent before and present after it (DUPLICATE), by
 * objectId; the other side is empty.
 */
export interface SceneHistoryEntry {
  actionId: string;

  type: SceneActionType;

  /** ISO 8601 */
  timestamp: string;

  before: Record<string, ObjectSnapshot>;

  after: Record<string, ObjectSnapshot>;
}

/**
 * Entry of the history for Rename, Hide or Show, Lock or Unlock (lot
 * 106): before and after hold the field changed of each object, by
 * objectId.
 */
export interface ObjectStateHistoryEntry {
  actionId: string;

  type: ObjectStateActionType;

  /** ISO 8601 */
  timestamp: string;

  before: Record<string, ObjectState>;

  after: Record<string, ObjectState>;
}

export type HistoryEntry =
  TransformHistoryEntry | SceneHistoryEntry | ObjectStateHistoryEntry;

/** The entry is a Delete or a Duplicate */
export function isSceneEntry(entry: HistoryEntry): entry is SceneHistoryEntry {
  return entry.type === "DELETE" || entry.type === "DUPLICATE";
}

/** The entry is a Rename, a change of visibility or of lock (lot 106) */
export function isObjectStateEntry(
  entry: HistoryEntry,
): entry is ObjectStateHistoryEntry {
  return (
    entry.type === "RENAME" ||
    entry.type === "VISIBILITY" ||
    entry.type === "LOCK" ||
    entry.type === "PRINT_SETTINGS" ||
    entry.type === "SUPPORT_ZONES" ||
    entry.type === "FILAMENT"
  );
}

interface HistoryState {
  undoStack: HistoryEntry[];

  redoStack: HistoryEntry[];

  record: (entry: HistoryEntry) => void;

  takeUndo: () => HistoryEntry | null;

  takeRedo: () => HistoryEntry | null;

  pushUndo: (entry: HistoryEntry) => void;

  pushRedo: (entry: HistoryEntry) => void;

  clear: () => void;
}

/** Keeps the last MAX_HISTORY_SIZE entries */
function limited(stack: HistoryEntry[]): HistoryEntry[] {
  return stack.length > MAX_HISTORY_SIZE
    ? stack.slice(stack.length - MAX_HISTORY_SIZE)
    : stack;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  undoStack: [],

  redoStack: [],

  record: (entry) =>
    set((state) => ({
      undoStack: limited([...state.undoStack, entry]),
      redoStack: [],
    })),

  takeUndo: () => {
    const { undoStack } = get();
    const entry = undoStack[undoStack.length - 1] ?? null;

    if (entry) {
      set({ undoStack: undoStack.slice(0, -1) });
    }

    return entry;
  },

  takeRedo: () => {
    const { redoStack } = get();
    const entry = redoStack[redoStack.length - 1] ?? null;

    if (entry) {
      set({ redoStack: redoStack.slice(0, -1) });
    }

    return entry;
  },

  pushUndo: (entry) =>
    set((state) => ({
      undoStack: limited([...state.undoStack, entry]),
    })),

  pushRedo: (entry) =>
    set((state) => ({
      redoStack: limited([...state.redoStack, entry]),
    })),

  clear: () =>
    set({
      undoStack: [],
      redoStack: [],
    }),
}));
