/**
 * SlicyWeb
 * Support Zone Service
 *
 * The zones of support of each object, as the user sees and exports them
 * (Phase 19, subject 3, lot 182; decision 187 of Noam, answers to lot
 * 180, Q6, Q7, Q10, Q24, Q25 A; SUPPORT_GENERATION_SPEC.md, Support
 * Zones):
 * - the zones found by the analysis (analysisTaskStore.supportZones), the
 *   ones chosen by SlicyWeb (selected), changed by the user with a click
 *   (Q24 A: a zone added or removed; supportEdits of the object, one
 *   action SUPPORT_ZONES of Undo / Redo);
 * - the changes of the user apply to the rotation, the scale and the
 *   height they were made with (Q25 A): turned, scaled or sunk again, the
 *   zones are found again and the changes no longer apply (the
 *   Recommendations section says so);
 * - supports of the export: none when the user chose "No"; otherwise as
 *   soon as one zone is supported (the zones decide, Q7 A); the support
 *   stands on the plate only when no zone supported is above the object
 *   (Q10 A).
 *
 * Depends on the State Management stores, on TransformService (gesture in
 * progress) and on RecommendationService (values of the user)
 * (DOMAINS_DEPENDENCY_MATRIX.md).
 *
 * Based on:
 * - SUPPORT_GENERATION_SPEC.md (Support Zones)
 * - DATA_SCHEMA.md 3.31.0 (Object Schema: supportEdits)
 * - UNDO_REDO_SPEC.md (2.7.0: Support Zones)
 * - DECISIONS.md (ADR-049)
 */

import { useAnalysisTaskStore } from "../state/analysisTaskStore";
import { useHistoryStore } from "../state/historyStore";
import { useObjectStore } from "../state/objectStore";
import type { SupportZone } from "../types/Analysis";
import type { Object3D, SupportEdits, Transform } from "../types/Object3D";

import { effectivePrintSettingsOf } from "./RecommendationService";
import { TransformService } from "./TransformService";

/** The zones of one object, with the changes of the user applied */
export interface SupportPlan {
  /** Every zone found, in the order of their keys */
  zones: SupportZone[];

  /** Keys of the zones supported */
  supported: Set<number>;

  /** Supports in the slicer: the user did not choose "No" and a zone is supported */
  enabled: boolean;

  /** Number and area (mm²) of the zones supported */
  count: number;
  area: number;

  /** The zones supported */
  kept: SupportZone[];

  /** The zones left without support */
  left: SupportZone[];

  /** A zone supported is above the object (Q10 A) */
  onPart: boolean;

  /** The user changed a zone, and the change applies */
  changed: boolean;

  /**
   * The user changed zones for another rotation, scale or height: the
   * changes no longer apply (Q25 A)
   */
  stale: boolean;
}

/** Rotation, scale and height the zones of the object are found with */
export function supportBasis(transform: Transform): SupportEdits["basis"] {
  return {
    rotation: { ...transform.rotation },
    scale: { ...transform.scale },
    z: transform.position.z,
  };
}

function sameBasis(
  basis: SupportEdits["basis"],
  transform: Transform,
): boolean {
  const { rotation, scale, position } = transform;

  return (
    basis.rotation.x === rotation.x &&
    basis.rotation.y === rotation.y &&
    basis.rotation.z === rotation.z &&
    basis.scale.x === scale.x &&
    basis.scale.y === scale.y &&
    basis.scale.z === scale.z &&
    basis.z === position.z
  );
}

/**
 * The plan of one object. userEnabled: the choice of the user for the
 * supports (undefined: Automatic).
 */
export function planSupports(
  zones: SupportZone[],
  edits: SupportEdits | undefined,
  transform: Transform,
  userEnabled: boolean | undefined,
): SupportPlan {
  const applies = edits !== undefined && sameBasis(edits.basis, transform);
  const added = new Set(applies ? edits.added : []);
  const removed = new Set(applies ? edits.removed : []);
  const kept = zones.filter((zone) =>
    zone.selected ? !removed.has(zone.key) : added.has(zone.key),
  );
  const supported = new Set(kept.map((zone) => zone.key));
  const left = zones.filter((zone) => !supported.has(zone.key));

  return {
    zones,
    supported,
    enabled: userEnabled !== false && kept.length > 0,
    count: kept.length,
    area: kept.reduce((sum, zone) => sum + zone.area, 0),
    kept,
    left,
    onPart: kept.some((zone) => zone.onPart),
    changed:
      applies &&
      zones.some((zone) =>
        zone.selected ? removed.has(zone.key) : added.has(zone.key),
      ),
    stale: edits !== undefined && !applies,
  };
}

/** The zone holding this triangle, or undefined */
export function zoneOfTriangle(
  zones: SupportZone[],
  triangle: number,
): SupportZone | undefined {
  return zones.find((zone) => {
    const { triangles } = zone;
    let low = 0;
    let high = triangles.length - 1;

    while (low <= high) {
      const middle = (low + high) >> 1;

      if (triangles[middle] === triangle) return true;
      if (triangles[middle] < triangle) low = middle + 1;
      else high = middle - 1;
    }

    return false;
  });
}

/**
 * The changes after a click on this zone (Q24 A): a zone chosen by
 * SlicyWeb is removed or given back, another one added or removed; undefined
 * when nothing is changed any more
 */
export function toggleZone(
  zone: SupportZone,
  edits: SupportEdits | undefined,
  transform: Transform,
): SupportEdits | undefined {
  const applies = edits !== undefined && sameBasis(edits.basis, transform);
  const added = new Set(applies ? edits.added : []);
  const removed = new Set(applies ? edits.removed : []);
  const list = zone.selected ? removed : added;

  if (list.has(zone.key)) {
    list.delete(zone.key);
  } else {
    list.add(zone.key);
  }

  if (added.size === 0 && removed.size === 0) {
    return undefined;
  }

  return {
    added: [...added].sort((a, b) => a - b),
    removed: [...removed].sort((a, b) => a - b),
    basis: supportBasis(transform),
  };
}

function findObject(objectId: string): Object3D | undefined {
  return useObjectStore
    .getState()
    .objects.find((object) => object.objectId === objectId);
}

/** Writes the changes of one object and records one action */
function change(object: Object3D, next: SupportEdits | undefined): boolean {
  if (TransformService.isGestureActive()) {
    return false;
  }

  const before = { supportEdits: object.supportEdits };
  const after = { supportEdits: next };

  useObjectStore.getState().updateObjectStates({ [object.objectId]: after });
  useHistoryStore.getState().record({
    actionId: crypto.randomUUID(),
    type: "SUPPORT_ZONES",
    timestamp: new Date().toISOString(),
    before: { [object.objectId]: before },
    after: { [object.objectId]: after },
  });

  return true;
}

export const SupportZoneService = {
  /**
   * The plan of the object; null while its zones are not found (no
   * analysis yet): the export then lets the slicer place the supports
   */
  planOf(objectId: string): SupportPlan | null {
    const object = findObject(objectId);
    const zones = useAnalysisTaskStore.getState().supportZones[objectId];

    if (!object || !zones) {
      return null;
    }

    const userEnabled = effectivePrintSettingsOf(object.printSettings)
      .printSettings.values.supports?.enabled;

    return planSupports(zones, object.supportEdits, object.transform, userEnabled);
  },

  /**
   * A click on triangle t of the object (Support Display): its zone is
   * added or removed; false when the triangle is in no zone
   */
  toggle(objectId: string, triangle: number): boolean {
    const object = findObject(objectId);
    const zones = useAnalysisTaskStore.getState().supportZones[objectId];
    const zone = zones ? zoneOfTriangle(zones, triangle) : undefined;

    if (!object || !zone) {
      return false;
    }

    return change(object, toggleZone(zone, object.supportEdits, object.transform));
  },

  /** Reset: the zones chosen by SlicyWeb again (Q24 A) */
  reset(objectId: string): boolean {
    const object = findObject(objectId);

    if (!object?.supportEdits) {
      return false;
    }

    return change(object, undefined);
  },
};

export default SupportZoneService;
