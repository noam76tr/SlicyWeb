/**
 * SlicyWeb
 * Transform Service
 *
 * The only way to change the transform of an object (Phase 6): the
 * Transform section of the Properties Panel, the Reset and Center On Bed
 * actions, the gizmos and the drag on the plate all call apply().
 *
 * Undo and redo (UNDO_REDO_SPEC.md; decisions of Noam, Phase 6): each
 * change applied is recorded in the history (historyStore), one action per
 * change; a gesture (drag on the plate, gizmo), between beginGesture() and
 * endGesture(), is recorded as one action. undo() and redo() restore the
 * transforms of the action and select its object. Selection changes are
 * not recorded.
 *
 * Delete and Duplicate (lot 100; UNDO_REDO_SPEC.md 2.4.0): their actions
 * (DELETE, DUPLICATE) are recorded by ObjectEditService; undo() and redo()
 * take the objects out of the scene or put them back (ObjectSnapshots).
 *
 * Orientation optimization (Phase 11 lot 98; UNDO_REDO_SPEC.md 2.3.0):
 * the orientations found by one search are applied with applyMany() and
 * the option actionType "OPTIMIZATION", one action for all the objects
 * turned.
 *
 * Arrange (lot 101; UNDO_REDO_SPEC.md 2.5.0): the positions found by
 * ArrangeService are applied with applyMany() and the option actionType
 * "ARRANGE", one action for all the objects moved.
 *
 * Reset Rotation And Scale of the context menu (lot 105, Q3 A): one
 * action for the rotation and the scale of all the objects selected.
 *
 * Lock (lot 106, decision 112 of Noam, Q12 A): applyMany() and
 * beginGesture() refuse an object locked; nothing of the group changes
 * (Q15 A). An object hidden is refused the same way: it can stay selected
 * (decision 114, Q27 A, Q28 A). Rename, Hide and Show, Lock and Unlock
 * are recorded by ObjectStateService (actions RENAME, VISIBILITY, LOCK);
 * undo() and redo() write the fields back and select the objects of the
 * action (UNDO_REDO_SPEC.md 2.6.0).
 * Gesture state (Phase 9 lot 80): isGestureActive() and onGestureEnd() let
 * the analysis wait for the end of a gesture before computing again
 * (ADR-034 D7: never while dragging).
 *
 * apply():
 * - refuses values that are not finite and scales of 0.1 % or less;
 * - places the object on the plate (lowest point at Z = 0) after a change
 *   of rotation or scale (DATA_SCHEMA.md, Transform Rules; Noam, Phase 6;
 *   lot 139, Q6 A: a sunk object comes back on the plate); a change of X
 *   or Y alone keeps its height, so a sunk object stays sunk (Q7 A);
 * - setPositionZ() sinks one object under the plate (lot 139, ADR-045;
 *   decision 148 of Noam, Q3 to Q5 A): a value above "on the plate" puts
 *   it on the plate, at least 0.1 mm of it stays above the plate; never
 *   floating (Q1 A);
 * - during a rotation with the gizmo (live: true), the object turns freely
 *   around its center and may go under the plate for a moment; the gizmo
 *   applies the final transform on release, placed on the plate (as in
 *   Bambu Studio and OrcaSlicer);
 * - writes the transform in the object store, which marks the analysis
 *   and the recommendation outdated after a change of rotation or scale
 *   (Object Reference Rule 8).
 *
 * Scale is shown in % with a lock that keeps the proportions; the size of
 * the object in millimeters (along its own axes) can also be edited and
 * changes the scale (GUI_SPEC.md, Transform Section).
 *
 * Domain: Service. Depends on the Scene Domain (geometry, meaning of the
 * transform) and on State Management (DOMAINS_DEPENDENCY_MATRIX.md).
 *
 * Based on:
 * - DATA_SCHEMA.md (Transform Schema, Transform Rules, Object Reference Rules)
 * - GUI_SPEC.md (Transform Section, Transform Actions)
 * - DECISIONS.md (ADR-031)
 */

import { GeometryRegistry } from "../scene/GeometryRegistry";
import * as THREE from "three";

import {
  boundsCenter,
  groupBounds,
  placeOnPlate,
  rotateAroundPoint,
  scaleAroundPoint,
  worldBounds,
  type Vector3Mm,
} from "../scene/ObjectTransform";
import { redoSceneEntry, undoSceneEntry } from "../scene/ObjectSnapshots";
import {
  isObjectStateEntry,
  isSceneEntry,
  useHistoryStore,
  type HistoryEntry,
  type ObjectState,
  type TransformActionType,
} from "../state/historyStore";
import { useObjectStore } from "../state/objectStore";
import { MIN_ABOVE_PLATE_MM, sinkDepth } from "../scene/MeshCut";

import type { Object3D, Transform } from "../types/Object3D";

export type Axis = "x" | "y" | "z";

export interface ApplyOptions {
  /**
   * The position Z given is kept as it is: already computed by
   * setPositionZ() (lot 139)
   */
  keepZ?: boolean;

  /**
   * Step of a gesture of the gizmo: the position Z is kept, the object is
   * not placed on the plate (the end of the gesture is applied without
   * this option).
   */
  live?: boolean;

  /**
   * Type of the history action instead of MOVE, ROTATE or SCALE
   * (OPTIMIZATION: orientations applied by the optimization, lot 98;
   * ARRANGE: positions applied by Arrange, lot 101)
   */
  actionType?: "OPTIMIZATION" | "ARRANGE";
}

/**
 * Position Z of an object on the plate, and the lowest one accepted (at
 * least MIN_ABOVE_PLATE_MM of the object above the plate; lot 139, Q4 A)
 */
export function heightLimits(
  transform: Transform,
  positions: ArrayLike<number>,
): { onPlate: number; lowest: number } {
  const onPlate = placeOnPlate(
    { ...transform, position: { ...transform.position, z: 0 } },
    positions,
  ).position.z;
  const bounds = worldBounds(transform, positions);
  const height = bounds.max.z - bounds.min.z;

  return {
    onPlate,
    lowest: onPlate - Math.max(0, height - MIN_ABOVE_PLATE_MM),
  };
}

/**
 * The transform with its height inside the limits: never floating, at
 * least MIN_ABOVE_PLATE_MM above the plate (a project opened; lot 139,
 * Q15 A)
 */
export function withHeightInLimits(
  transform: Transform,
  positions: ArrayLike<number>,
): Transform {
  const height = heightLimits(transform, positions);
  const z = Math.min(height.onPlate, Math.max(height.lowest, transform.position.z));

  return z === transform.position.z || !Number.isFinite(z)
    ? transform
    : { ...transform, position: { ...transform.position, z } };
}

/** Smallest scale factor accepted (0.1 %) */
export const MIN_SCALE = 0.001;

/** Size of the object along its own axes before scale (Model Geometry) */
function baseSize(object: Object3D, axis: Axis): number {
  const { width, depth, height } = object.geometry;
  return axis === "x" ? width : axis === "y" ? depth : height;
}

function vertexPositions(objectId: string): ArrayLike<number> | null {
  const attribute = GeometryRegistry.get(objectId)?.getAttribute("position");
  return attribute ? attribute.array : null;
}

function findObject(objectId: string): Object3D | undefined {
  return useObjectStore
    .getState()
    .objects.find((object) => object.objectId === objectId);
}

function isValid(transform: Transform): boolean {
  const { position, rotation, scale } = transform;
  const values = [
    position.x,
    position.y,
    position.z,
    rotation.x,
    rotation.y,
    rotation.z,
    scale.x,
    scale.y,
    scale.z,
  ];

  return (
    values.every(Number.isFinite) &&
    scale.x > MIN_SCALE &&
    scale.y > MIN_SCALE &&
    scale.z > MIN_SCALE
  );
}

function sameVector(
  a: Transform["position"],
  b: Transform["position"],
): boolean {
  return a.x === b.x && a.y === b.y && a.z === b.z;
}

function sameTransform(a: Transform, b: Transform): boolean {
  return (
    sameVector(a.position, b.position) &&
    sameVector(a.rotation, b.rotation) &&
    sameVector(a.scale, b.scale)
  );
}

/**
 * Action type of a change (UNDO_REDO_SPEC.md, Action Types): ROTATE when a
 * rotation changes, otherwise SCALE when a scale changes, otherwise MOVE.
 */
function actionType(
  before: Record<string, Transform>,
  after: Record<string, Transform>,
): TransformActionType {
  const ids = Object.keys(after);

  if (ids.some((id) => !sameVector(before[id].rotation, after[id].rotation))) {
    return "ROTATE";
  }

  return ids.some((id) => !sameVector(before[id].scale, after[id].scale))
    ? "SCALE"
    : "MOVE";
}

/**
 * Records the change of one or several objects as one action; objects
 * that did not change are left out, nothing is recorded when none changed.
 */
function record(
  before: Record<string, Transform>,
  after: Record<string, Transform>,
  type?: TransformActionType,
): void {
  const changed = Object.keys(after).filter(
    (id) => before[id] && !sameTransform(before[id], after[id]),
  );

  if (changed.length === 0) {
    return;
  }

  const pick = (transforms: Record<string, Transform>) =>
    Object.fromEntries(changed.map((id) => [id, transforms[id]]));

  useHistoryStore.getState().record({
    actionId: crypto.randomUUID(),
    type: type ?? actionType(pick(before), pick(after)),
    timestamp: new Date().toISOString(),
    before: pick(before),
    after: pick(after),
  });
}

/** Gesture in progress: one action for all its changes */
let gesture: { before: Record<string, Transform> } | null = null;

/**
 * Transform of each object before its first live step (a gizmo moved
 * without a gesture): the reference of placed() at the release
 */
const liveBefore = new Map<string, Transform>();

/** Called at the end of each gesture (AnalysisService, ADR-034 D7) */
const gestureEndListeners = new Set<() => void>();

/** Current transforms of objects, by objectId (missing objects left out) */
function currentTransforms(objectIds: string[]): Record<string, Transform> {
  const transforms: Record<string, Transform> = {};

  for (const id of objectIds) {
    const object = findObject(id);

    if (object) {
      transforms[id] = object.transform;
    }
  }

  return transforms;
}

/** New transforms of objects, computed from their current transform */
function mapTransforms(
  objectIds: string[],
  change: (transform: Transform) => Transform,
): Record<string, Transform> {
  const current = currentTransforms(objectIds);

  return Object.fromEntries(
    Object.entries(current).map(([id, transform]) => [id, change(transform)]),
  );
}

/**
 * Transform placed on the plate: Z computed after a change of rotation or
 * scale; with the same rotation and scale, the height of the object is
 * kept (a sunk object stays sunk: lot 139, Q7 A)
 */
function placed(objectId: string, transform: Transform): Transform {
  const reference =
    gesture?.before[objectId] ??
    liveBefore.get(objectId) ??
    findObject(objectId)?.transform;

  if (
    reference &&
    sameVector(reference.rotation, transform.rotation) &&
    sameVector(reference.scale, transform.scale)
  ) {
    return {
      ...transform,
      position: { ...transform.position, z: reference.position.z },
    };
  }

  const positions = vertexPositions(objectId);
  const flat: Transform = {
    ...transform,
    position: { ...transform.position, z: 0 },
  };

  return positions ? placeOnPlate(flat, positions) : flat;
}

/**
 * Writes the transforms of a history entry (before or after). Restoration
 * fails when an object no longer exists: nothing is changed, the error is
 * logged (UNDO_REDO_SPEC.md, Error Handling).
 */
function restore(transforms: Record<string, Transform>): boolean {
  const store = useObjectStore.getState();
  const objectIds = Object.keys(transforms);

  if (
    objectIds.length === 0 ||
    !objectIds.every((id) =>
      store.objects.some((object) => object.objectId === id),
    )
  ) {
    console.error("Undo or redo: object not found, history action skipped.");
    return false;
  }

  for (const objectId of objectIds) {
    store.updateObjectTransform(objectId, transforms[objectId]);
  }

  // The objects changed are shown selected (decision of Noam, Phase 6)
  store.selectObjects(objectIds);

  return true;
}

/**
 * Writes the name, the visibility or the lock of a history entry (before
 * or after; lot 106). Fails, nothing changed, when an object no longer
 * exists. The objects of the action that are shown become the selection;
 * the hidden ones leave it.
 */
function restoreStates(states: Record<string, ObjectState>): boolean {
  const store = useObjectStore.getState();
  const objectIds = Object.keys(states);

  if (
    objectIds.length === 0 ||
    !objectIds.every((id) => findObject(id) !== undefined)
  ) {
    console.error("Undo or redo: object not found, history action skipped.");
    return false;
  }

  store.updateObjectStates(states);
  // Hidden ones too: a hidden object stays selected (decision 114, Q27 A)
  store.selectObjects(objectIds);

  return true;
}

/**
 * One of these objects is locked (lot 106, Q12 A and Q15 A) or hidden
 * (decision 114, Q28 A): nothing of the group moves
 */
function anyLocked(objectIds: string[]): boolean {
  return objectIds.some((id) => {
    const object = findObject(id);
    return object?.locked === true || object?.visible === false;
  });
}

/**
 * New scale after one axis is set to a factor. With the lock (uniform),
 * the three factors keep their proportions.
 */
export function scaleWithAxis(
  scale: Transform["scale"],
  axis: Axis,
  factor: number,
  uniform: boolean,
): Transform["scale"] {
  if (!uniform) {
    return { ...scale, [axis]: factor };
  }

  const ratio = factor / scale[axis];

  return {
    x: scale.x * ratio,
    y: scale.y * ratio,
    z: scale.z * ratio,
  };
}

export const TransformService = {
  /**
   * Applies a transform to an object, placed on the plate (except a live
   * step of a gesture). Returns false when the object does not exist or a
   * value is refused.
   */
  apply(
    objectId: string,
    transform: Transform,
    options: ApplyOptions = {},
  ): boolean {
    return this.applyMany({ [objectId]: transform }, options);
  },

  /**
   * Applies transforms to several objects at once (group), each placed on
   * the plate (except a live step of a gesture); one action of the history.
   * Nothing is changed when an object does not exist or a value is refused.
   */
  applyMany(
    transforms: Record<string, Transform>,
    options: ApplyOptions = {},
  ): boolean {
    const objectIds = Object.keys(transforms);
    const before = currentTransforms(objectIds);

    if (
      objectIds.length === 0 ||
      Object.keys(before).length !== objectIds.length ||
      !objectIds.every((id) => isValid(transforms[id])) ||
      anyLocked(objectIds)
    ) {
      return false;
    }

    const after: Record<string, Transform> = {};

    for (const id of objectIds) {
      if (options.live && !liveBefore.has(id)) {
        liveBefore.set(id, before[id]);
      }

      // Live step: Z kept; otherwise Z computed so that the object stands
      // on the plate
      after[id] =
        options.live || options.keepZ ? transforms[id] : placed(id, transforms[id]);
      useObjectStore.getState().updateObjectTransform(id, after[id]);

      if (!options.live) {
        liveBefore.delete(id);
      }
    }

    // Inside a gesture, recorded once at its end
    if (!gesture && !options.live) {
      record(before, after, options.actionType);
    }

    return true;
  },

  /**
   * Start of a gesture on one or several objects (drag on the plate,
   * gizmo): their changes are recorded as one action at endGesture().
   */
  beginGesture(objectIds: string[]): void {
    const before = currentTransforms(objectIds);
    gesture =
      Object.keys(before).length > 0 && !anyLocked(objectIds)
        ? { before }
        : null;
  },

  /** End of the gesture: one action, unless nothing changed */
  endGesture(): void {
    const current = gesture;
    gesture = null;
    liveBefore.clear();

    if (current) {
      record(current.before, currentTransforms(Object.keys(current.before)));
    }

    for (const listener of gestureEndListeners) {
      listener();
    }
  },

  /** True between beginGesture() and endGesture() */
  isGestureActive(): boolean {
    return gesture !== null;
  },

  /**
   * Calls the listener at the end of each gesture; returns the function
   * that removes it.
   */
  onGestureEnd(listener: () => void): () => void {
    gestureEndListeners.add(listener);

    return () => {
      gestureEndListeners.delete(listener);
    };
  },

  /**
   * Center and size, on the plate, of a group of objects (bounding box of
   * the group); null when no object of the group has a geometry.
   */
  groupInfo(
    objectIds: string[],
  ): { center: Vector3Mm; size: Vector3Mm } | null {
    const bounds = groupBounds(
      objectIds.flatMap((id) => {
        const object = findObject(id);
        const positions = vertexPositions(id);
        return object && positions
          ? [{ transform: object.transform, positions }]
          : [];
      }),
    );

    if (!bounds) {
      return null;
    }

    return {
      center: boundsCenter(bounds),
      size: {
        x: bounds.max.x - bounds.min.x,
        y: bounds.max.y - bounds.min.y,
        z: bounds.max.z - bounds.min.z,
      },
    };
  },

  /** Group: its center moved to a position X or Y (mm) */
  moveGroup(objectIds: string[], axis: "x" | "y", value: number): boolean {
    const info = this.groupInfo(objectIds);

    if (!info || !Number.isFinite(value)) {
      return false;
    }

    const delta = value - info.center[axis];

    return this.applyMany(
      mapTransforms(objectIds, (transform) => ({
        ...transform,
        position: {
          ...transform.position,
          [axis]: transform.position[axis] + delta,
        },
      })),
    );
  },

  /** Group: center moved to the center of the plate (X, Y) */
  centerGroupOnBed(objectIds: string[]): boolean {
    return (
      this.moveGroup(objectIds, "x", 0) && this.moveGroup(objectIds, "y", 0)
    );
  },

  /**
   * Group: turned around its center, around one axis of the plate, by an
   * angle in degrees (relative); each object placed back on the plate.
   */
  rotateGroup(objectIds: string[], axis: Axis, degrees: number): boolean {
    const info = this.groupInfo(objectIds);

    if (!info || !Number.isFinite(degrees) || degrees === 0) {
      return false;
    }

    const rotation = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(
        axis === "x" ? 1 : 0,
        axis === "y" ? 1 : 0,
        axis === "z" ? 1 : 0,
      ),
      (degrees * Math.PI) / 180,
    );

    return this.applyMany(
      mapTransforms(objectIds, (transform) =>
        rotateAroundPoint(transform, rotation, info.center),
      ),
    );
  },

  /**
   * Group: uniform scale around its center (factor, 1 = 100 %; decision
   * of Noam: a group is always scaled uniformly); each object placed back
   * on the plate.
   */
  scaleGroup(objectIds: string[], factor: number): boolean {
    const info = this.groupInfo(objectIds);

    if (!info || !(factor > 0) || !Number.isFinite(factor) || factor === 1) {
      return false;
    }

    return this.applyMany(
      mapTransforms(objectIds, (transform) =>
        scaleAroundPoint(transform, factor, info.center),
      ),
    );
  },

  /** Group: uniform scale so that its size along one axis is this (mm) */
  setGroupSize(objectIds: string[], axis: Axis, millimeters: number): boolean {
    const info = this.groupInfo(objectIds);
    const size = info ? info.size[axis] : 0;

    return size > 0 ? this.scaleGroup(objectIds, millimeters / size) : false;
  },

  /** Group: rotation of each object back to 0 (around its own center) */
  resetGroupRotation(objectIds: string[]): boolean {
    return this.applyMany(
      mapTransforms(objectIds, (transform) => ({
        ...transform,
        rotation: { x: 0, y: 0, z: 0 },
      })),
    );
  },

  /** Group: scale of each object back to 100 % (around its own center) */
  resetGroupScale(objectIds: string[]): boolean {
    return this.applyMany(
      mapTransforms(objectIds, (transform) => ({
        ...transform,
        scale: { x: 1, y: 1, z: 1 },
      })),
    );
  },

  /**
   * Group: rotation back to 0 and scale back to 100 % for each object
   * (around its own center), one action of the history (context menu,
   * lot 105, decision of Noam Q3 A)
   */
  resetGroupRotationAndScale(objectIds: string[]): boolean {
    return this.applyMany(
      mapTransforms(objectIds, (transform) => ({
        ...transform,
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
      })),
    );
  },

  /** Undoes the last action; returns false when there is none */
  undo(): boolean {
    const history = useHistoryStore.getState();
    const entry = history.takeUndo();

    if (!entry) {
      return false;
    }

    // Delete and Duplicate (lot 100): objects taken out or put back
    if (isSceneEntry(entry)) {
      const done = undoSceneEntry(entry);

      if (done) {
        history.pushRedo(done);
      }

      return done !== null;
    }

    // Rename, visibility, lock (lot 106)
    if (isObjectStateEntry(entry)) {
      if (!restoreStates(entry.before)) {
        return false;
      }

      history.pushRedo(entry);
      return true;
    }

    if (!restore(entry.before)) {
      // Not restored: the action is dropped, the scene is kept
      return false;
    }

    history.pushRedo(entry);
    return true;
  },

  /** Redoes the last action undone; returns false when there is none */
  redo(): boolean {
    const history = useHistoryStore.getState();
    const entry: HistoryEntry | null = history.takeRedo();

    if (!entry) {
      return false;
    }

    if (isSceneEntry(entry)) {
      const done = redoSceneEntry(entry);

      if (done) {
        history.pushUndo(done);
      }

      return done !== null;
    }

    if (isObjectStateEntry(entry)) {
      if (!restoreStates(entry.after)) {
        return false;
      }

      history.pushUndo(entry);
      return true;
    }

    if (!restore(entry.after)) {
      return false;
    }

    history.pushUndo(entry);
    return true;
  },

  /** Empties the history (project closed or opened, Phase 13) */
  clearHistory(): void {
    gesture = null;
    useHistoryStore.getState().clear();
  },

  /** Position X or Y, in millimeters (Z is always computed) */
  setPosition(objectId: string, axis: "x" | "y", value: number): boolean {
    const object = findObject(objectId);

    return object
      ? this.apply(objectId, {
          ...object.transform,
          position: { ...object.transform.position, [axis]: value },
        })
      : false;
  },

  /**
   * Position Z of one object (mm): lower than "on the plate", the object
   * is sunk under the plate (lot 139, ADR-045, Q3 and Q4 A); higher, it is
   * put on the plate; at least MIN_ABOVE_PLATE_MM of it stays above.
   */
  setPositionZ(objectId: string, value: number): boolean {
    const object = findObject(objectId);
    const positions = vertexPositions(objectId);

    if (!object || !positions || !Number.isFinite(value)) {
      return false;
    }

    const height = heightLimits(object.transform, positions);

    return this.apply(
      objectId,
      {
        ...object.transform,
        position: {
          ...object.transform.position,
          z: Math.min(height.onPlate, Math.max(height.lowest, value)),
        },
      },
      { keepZ: true },
    );
  },

  /** Rotation around one axis of the plate, in degrees */
  setRotation(objectId: string, axis: Axis, degrees: number): boolean {
    const object = findObject(objectId);

    return object
      ? this.apply(objectId, {
          ...object.transform,
          rotation: { ...object.transform.rotation, [axis]: degrees },
        })
      : false;
  },

  /** Scale of one axis (factor, 1 = 100 %) */
  setScale(
    objectId: string,
    axis: Axis,
    factor: number,
    uniform: boolean,
  ): boolean {
    const object = findObject(objectId);

    if (!object || !(factor > MIN_SCALE)) {
      return false;
    }

    return this.apply(objectId, {
      ...object.transform,
      scale: scaleWithAxis(object.transform.scale, axis, factor, uniform),
    });
  },

  /** Size of the object along one of its axes, in millimeters */
  setSize(
    objectId: string,
    axis: Axis,
    millimeters: number,
    uniform: boolean,
  ): boolean {
    const object = findObject(objectId);
    const base = object ? baseSize(object, axis) : 0;

    if (!object || !(base > 0)) {
      return false;
    }

    return this.setScale(objectId, axis, millimeters / base, uniform);
  },

  /** Position X and Y back to the origin (center of the plate) */
  resetPosition(objectId: string): boolean {
    const object = findObject(objectId);

    return object
      ? this.apply(objectId, {
          ...object.transform,
          position: { x: 0, y: 0, z: 0 },
        })
      : false;
  },

  resetRotation(objectId: string): boolean {
    const object = findObject(objectId);

    return object
      ? this.apply(objectId, {
          ...object.transform,
          rotation: { x: 0, y: 0, z: 0 },
        })
      : false;
  },

  resetScale(objectId: string): boolean {
    const object = findObject(objectId);

    return object
      ? this.apply(objectId, {
          ...object.transform,
          scale: { x: 1, y: 1, z: 1 },
        })
      : false;
  },

  /**
   * Center On Bed: the center of the bounding box of the object, on the
   * plate, is moved to the center of the plate (X and Y).
   */
  centerOnBed(objectId: string): boolean {
    const object = findObject(objectId);
    const positions = vertexPositions(objectId);

    if (!object || !positions) {
      return false;
    }

    const { min, max } = worldBounds(object.transform, positions);
    const { position } = object.transform;

    return this.apply(objectId, {
      ...object.transform,
      position: {
        x: position.x - (min.x + max.x) / 2,
        y: position.y - (min.y + max.y) / 2,
        z: position.z,
      },
    });
  },

  /**
   * Depth of the object under the plate, in mm (0 when it stands on the
   * plate; lot 139, Q10 A)
   */
  sinkDepth(object: Object3D): number {
    const positions = vertexPositions(object.objectId);

    return positions ? sinkDepth(object.transform, positions) : 0;
  },

  /** Size of the object along its own axes, in millimeters */
  size(object: Object3D): Record<Axis, number> {
    return {
      x: baseSize(object, "x") * object.transform.scale.x,
      y: baseSize(object, "y") * object.transform.scale.y,
      z: baseSize(object, "z") * object.transform.scale.z,
    };
  },
};

export default TransformService;
