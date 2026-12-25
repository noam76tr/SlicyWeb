/**
 * SlicyWeb
 * Optimization Service
 *
 * Orientation optimization at the request of the user (Phase 11 lot 98;
 * ADR-036 D4, D5, D6; GUI_SPEC.md, Tools Menu):
 * - Tools > Optimize Orientation and the toolbar button Optimize call
 *   optimizeOrientation(): the selected objects, all the objects when none
 *   is selected; never started by itself (ADR-036 D6);
 * - one search at a time (the menu and the button are disabled while it
 *   runs); the objects are searched one at a time, in the order of the
 *   scene, in a Web Worker (OptimizationRunner), on the triangle data of
 *   the object (GeometryRegistry) with its rotation and scale, and the
 *   build volume of the selected printer (no printer: no control of the
 *   size);
 * - the search of an object is dropped when the object is removed or
 *   turned or scaled meanwhile: no line in the message; an object turned
 *   or scaled after its search, before the end, is dropped too;
 * - each result is checked with OptimizationSchema (strict); a failure
 *   (OPT_002, or a result refused) leaves the orientation of the object
 *   unchanged, the others are applied;
 * - at the end, after any gesture in progress, the orientations found are
 *   applied together by TransformService, one history action OPTIMIZATION
 *   (UNDO_REDO_SPEC.md 2.3.0): the rotation becomes turn · R around the
 *   position of the object, position X and Y unchanged, the object placed
 *   back on the plate; the analysis and the recommendation become outdated
 *   and are computed again (Object Reference Rules 8 and 9);
 * - one message over the viewport, one line for each object searched, in
 *   the order of the scene (optimizationTaskStore).
 *
 * Lot 106 (decision 112 of Noam, Q12 A): an object locked is not
 * searched, and an object locked during the search is not turned; its
 * line says it is locked. A hidden object selected (decision 114 of
 * Noam, Q29 A) is not searched nor turned either; its line says it is
 * hidden. Without selection, the objects shown only (a
 * hidden object is set aside, Q7 A).
 *
 * Lot 106 (decision 113 of Noam, Q20 to Q24 A): an object turned takes
 * another place on the plate; when it touches another object shown, or is
 * the space between the objects or less from it (layout.objectGap of the
 * preferences, 10 mm by default; lot 114, Q6 A), it is moved to the free place nearest to
 * it, as Arrange and Duplicate (PlateLayout.separateLayout); the other
 * objects, locked ones above all, never move; hidden objects are not
 * counted. The move is part of the same action OPTIMIZATION (one Ctrl+Z),
 * and its line says it was moved.
 *
 * Nothing is stored (ADR-036 D5).
 *
 * Domain: Service. Depends on the Optimization Domain (OptimizationRunner),
 * the Scene Domain (GeometryRegistry, ObjectTransform, ObjectBounds,
 * PlateLayout), the Validation
 * Domain (OptimizationSchema) and State Management
 * (DOMAINS_DEPENDENCY_MATRIX.md).
 *
 * Based on:
 * - DECISIONS.md (ADR-036 D4, D5, D6)
 * - DATA_SCHEMA.md (3.13.0: Optimization Result Rules; Transform Rules,
 *   Object Reference Rules)
 * - GUI_SPEC.md (Tools Menu, Toolbar Buttons, Status Bar, Error Handling
 *   UI: Optimization messages)
 * - UNDO_REDO_SPEC.md (2.3.0: Orientation Optimization)
 * - ERROR_CODES_SPEC.md (OPT_002)
 */

import * as THREE from "three";

import type { AnalysisTransform } from "../model_analysis/MeshAnalyzer";
import { OptimizationCancelledError } from "../optimization_engine/OptimizationError";
import { runOrientationSearch } from "../optimization_engine/OptimizationRunner";
import type {
  OrientationSearch,
  Turn,
} from "../optimization_engine/OrientationOptimizer";
import { GeometryRegistry } from "../scene/GeometryRegistry";
import { objectBounds } from "../scene/ObjectBounds";
import { separateLayout, type LayoutItem } from "../scene/PlateLayout";
import { rotateAroundPoint, type Bounds } from "../scene/ObjectTransform";
import { OptimizationSchema } from "../schemas/RecommendationSchema";
import { useAnalysisStore } from "../state/analysisStore";
import { useObjectStore } from "../state/objectStore";
import { currentObjectGap } from "../state/preferencesStore";
import {
  useOptimizationTaskStore,
  type OptimizationLine,
} from "../state/optimizationTaskStore";
import { usePrinterStore } from "../state/printerStore";
import type { ClassificationCategory } from "../types/Classification";
import type { Object3D, Transform } from "../types/Object3D";
import type { BuildVolume } from "../types/Printer";

import { TransformService } from "./TransformService";

/** What the service needs from the rest of the application */
export interface OptimizationServiceDependencies {
  /** Search of one object (Web Worker) */
  run: (
    positions: Float32Array,
    transform: AnalysisTransform,
    buildVolume: BuildVolume | null,
    signal: AbortSignal,
    category: ClassificationCategory | null,
  ) => Promise<OrientationSearch>;

  /** Triangle data of an object; null when it has none */
  positions: (objectId: string) => Float32Array | null;

  /** Build volume of the selected printer; null without a printer */
  buildVolume: () => BuildVolume | null;

  /**
   * Category of an object, from its analysis (Phase 19, Q13 A: the round
   * holes of a mechanical part); null without an analysis
   */
  category: (objectId: string) => ClassificationCategory | null;

  /** True during a gesture (drag, gizmo) */
  isGestureActive: () => boolean;

  /** Calls the listener at the end of each gesture */
  onGestureEnd: (listener: () => void) => () => void;

  /** Applies the transforms as one history action OPTIMIZATION */
  apply: (transforms: Record<string, Transform>) => boolean;

  createId: () => string;
}

export interface OptimizationServiceInstance {
  /**
   * Searches and applies the best orientation of these objects; nothing
   * when a search already runs
   */
  optimize: (objectIds: string[]) => void;

  /** Closes a message shown over the viewport */
  dismiss: (messageId: string) => void;

  /** Promise of the search in progress (tests) */
  idle: () => Promise<void>;
}

/** Rotation and scale of an object: what the search depends on */
function orientationKey(object: Object3D): string {
  const { rotation, scale } = object.transform;

  return [rotation.x, rotation.y, rotation.z, scale.x, scale.y, scale.z].join(
    ";",
  );
}

function findObject(objectId: string): Object3D | undefined {
  return useObjectStore
    .getState()
    .objects.find((object) => object.objectId === objectId);
}

/**
 * Transform after the turn of the search: rotation turn · R around the
 * position of the object (position X and Y unchanged; Z computed again
 * when it is applied, Transform Rules)
 */
export function turnedTransform(transform: Transform, turn: Turn): Transform {
  return rotateAroundPoint(
    transform,
    new THREE.Quaternion(turn.x, turn.y, turn.z, turn.w),
    transform.position,
  );
}

/** Result of one object, before the application */
interface Found {
  objectId: string;

  /** Rotation and scale when the search started */
  key: string;

  result: OrientationSearch | null;

  /** The object is locked: not searched, or not turned (lot 106) */
  locked?: boolean;

  /** The object is hidden: not searched, or not turned (Q29 A) */
  hidden?: boolean;
}

/**
 * The objects turned that touch another object shown, or are too near
 * it, moved to a free place (Q20 to Q23 A): the transforms with their new
 * position, and the ids of the objects moved
 */
export function separateTurned(
  transforms: Record<string, Transform>,
  volume: BuildVolume | null,
): { transforms: Record<string, Transform>; moved: Set<string> } {
  const items: LayoutItem[] = [];
  const others: Bounds[] = [];

  for (const object of useObjectStore.getState().objects) {
    const transform = transforms[object.objectId];

    if (transform) {
      const bounds = objectBounds({ ...object, transform });

      if (bounds) {
        items.push({ id: object.objectId, bounds });
      }
    } else if (object.visible) {
      const bounds = objectBounds(object);

      if (bounds) {
        others.push(bounds);
      }
    }
  }

  const shifts = separateLayout(items, others, volume, currentObjectGap());
  const result = { ...transforms };

  for (const [objectId, shift] of Object.entries(shifts)) {
    const transform = result[objectId];

    result[objectId] = {
      ...transform,
      position: {
        ...transform.position,
        x: transform.position.x + shift.dx,
        y: transform.position.y + shift.dy,
      },
    };
  }

  return { transforms: result, moved: new Set(Object.keys(shifts)) };
}

export function createOptimizationService(
  dependencies: OptimizationServiceDependencies,
): OptimizationServiceInstance {
  let running: Promise<void> | null = null;

  /** Waits for the end of a gesture in progress */
  const afterGesture = (): Promise<void> =>
    dependencies.isGestureActive()
      ? new Promise((resolve) => {
          const stop = dependencies.onGestureEnd(() => {
            stop();
            resolve();
          });
        })
      : Promise.resolve();

  /** Search of one object; null result = OPT_002; undefined = dropped */
  const search = async (object: Object3D): Promise<Found | undefined> => {
    const { objectId } = object;
    const key = orientationKey(object);
    const controller = new AbortController();

    // Object removed, or turned or scaled meanwhile: search dropped
    const unsubscribe = useObjectStore.subscribe((state, before) => {
      if (state.objects === before.objects) {
        return;
      }

      const now = findObject(objectId);

      if (!now || orientationKey(now) !== key) {
        controller.abort();
      }
    });

    try {
      const positions = dependencies.positions(objectId);

      if (!positions) {
        throw new Error("The object has no geometry.");
      }

      const result = await dependencies.run(
        positions,
        {
          rotation: { ...object.transform.rotation },
          scale: { ...object.transform.scale },
        },
        dependencies.buildVolume(),
        controller.signal,
        dependencies.category(objectId),
      );

      if (controller.signal.aborted) {
        return undefined;
      }

      const checked = OptimizationSchema.safeParse(result.optimization);

      if (!checked.success) {
        throw new Error(
          `The optimization result is not valid: ${checked.error.message}`,
        );
      }

      return { objectId, key, result };
    } catch (error) {
      if (
        error instanceof OptimizationCancelledError ||
        controller.signal.aborted
      ) {
        return undefined;
      }

      console.error(`Orientation search failed: ${object.fileName}`, error);

      return { objectId, key, result: null };
    } finally {
      unsubscribe();
    }
  };

  const run = async (objectIds: string[]): Promise<void> => {
    const wanted = new Set(objectIds);
    const objects = useObjectStore
      .getState()
      .objects.filter((object) => wanted.has(object.objectId));
    const found: Found[] = [];

    for (const object of objects) {
      // Removed or changed while the previous objects were searched
      const now = findObject(object.objectId);

      if (!now) {
        continue;
      }

      // Locked (lot 106, Q12 A) or hidden (decision 114, Q29 A): not
      // searched
      if (now.locked || !now.visible) {
        found.push({
          objectId: now.objectId,
          key: orientationKey(now),
          result: null,
          locked: now.locked,
          hidden: !now.visible,
        });
        continue;
      }

      const entry = await search(now);

      if (entry) {
        found.push(entry);
      }
    }

    // Never during a gesture: applied once it is over
    await afterGesture();

    // Objects removed, or turned or scaled after their search: dropped
    const kept = found.filter((entry) => {
      const object = findObject(entry.objectId);
      return object !== undefined && orientationKey(object) === entry.key;
    });

    const transforms: Record<string, Transform> = {};

    for (const entry of kept) {
      const object = findObject(entry.objectId)!;

      // Locked or hidden during the search: not turned (lot 106)
      if (object.locked || !object.visible) {
        entry.locked = object.locked;
        entry.hidden = !object.visible;
        continue;
      }

      if (entry.result?.turn) {
        transforms[entry.objectId] = turnedTransform(
          object.transform,
          entry.result.turn,
        );
      }
    }

    // Away from the other objects (lot 106, Q20 to Q23 A)
    const separated = separateTurned(transforms, dependencies.buildVolume());
    const applied =
      Object.keys(transforms).length === 0 ||
      dependencies.apply(separated.transforms);

    // Lines in the order of the scene
    const order = useObjectStore
      .getState()
      .objects.map((object) => object.objectId);
    const lines: OptimizationLine[] = kept
      .sort((a, b) => order.indexOf(a.objectId) - order.indexOf(b.objectId))
      .map((entry) => line(entry, applied, separated.moved));

    if (lines.length > 0) {
      useOptimizationTaskStore.getState().addMessage({
        messageId: dependencies.createId(),
        lines,
      });
    }
  };

  /** Line of the message for one object */
  const line = (
    entry: Found,
    applied: boolean,
    moved: Set<string>,
  ): OptimizationLine => {
    const fileName = findObject(entry.objectId)?.fileName ?? "";
    const result = entry.result;

    if (entry.locked) {
      return { kind: "locked", objectId: entry.objectId, fileName };
    }

    if (entry.hidden) {
      return { kind: "hidden", objectId: entry.objectId, fileName };
    }

    if (!result || (result.turn && !applied)) {
      return {
        kind: "failed",
        objectId: entry.objectId,
        fileName,
        code: "OPT_002",
      };
    }

    if (!result.turn) {
      return {
        kind: "kept",
        objectId: entry.objectId,
        fileName,
        score: result.before.score,
      };
    }

    return {
      kind: "applied",
      objectId: entry.objectId,
      fileName,
      scoreBefore: result.before.score,
      scoreAfter: result.after.score,
      supportReduction: result.optimization.supportReduction,
      supportsRemoved:
        result.before.supportsNeeded && !result.after.supportsNeeded,
      riskBefore: result.before.riskScore,
      riskAfter: result.after.riskScore,
      moved: moved.has(entry.objectId),
    };
  };

  return {
    optimize(objectIds) {
      if (running || objectIds.length === 0) {
        return;
      }

      const task = useOptimizationTaskStore.getState();

      task.setRunning(true);

      running = (async () => {
        // The rest runs after the caller has finished
        await Promise.resolve();

        try {
          await run(objectIds);
        } catch (error) {
          console.error("Orientation optimization failed.", error);
        } finally {
          running = null;
          useOptimizationTaskStore.getState().setRunning(false);
        }
      })();
    },

    dismiss(messageId) {
      useOptimizationTaskStore.getState().removeMessage(messageId);
    },

    async idle() {
      while (running) {
        await running;
      }
    },
  };
}

export const OptimizationService: OptimizationServiceInstance =
  createOptimizationService({
    run: (positions, transform, buildVolume, signal, category) =>
      runOrientationSearch(
        positions,
        transform,
        buildVolume,
        signal,
        undefined,
        category,
      ),
    positions: (objectId) => {
      const array =
        GeometryRegistry.get(objectId)?.getAttribute("position")?.array;

      return array instanceof Float32Array ? array : null;
    },
    buildVolume: () =>
      usePrinterStore.getState().selectedPrinter?.buildVolume ?? null,
    category: (objectId) =>
      useAnalysisStore.getState().analysis[objectId]?.classification
        ?.category ?? null,
    isGestureActive: () => TransformService.isGestureActive(),
    onGestureEnd: (listener) => TransformService.onGestureEnd(listener),
    apply: (transforms) =>
      TransformService.applyMany(transforms, { actionType: "OPTIMIZATION" }),
    createId: () => crypto.randomUUID(),
  });

/**
 * Tools > Optimize Orientation and the button Optimize: the selected
 * objects, all the objects shown when none is selected (ADR-036 D4; lot
 * 106, Q7 A: a hidden object is set aside)
 */
export function optimizeOrientation(): void {
  const { objects, selectedObjectIds } = useObjectStore.getState();

  OptimizationService.optimize(
    selectedObjectIds.length > 0
      ? [...selectedObjectIds]
      : objects
          .filter((object) => object.visible)
          .map((object) => object.objectId),
  );
}

export default OptimizationService;
