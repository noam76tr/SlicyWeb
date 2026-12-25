/**
 * SlicyWeb
 * Support Zone Service tests (Phase 19, subject 3, lot 182)
 *
 * Decision 187 of Noam (answers to lot 180): the zones chosen by
 * SlicyWeb, a click adds or removes a zone (Q24 A, one action of Undo /
 * Redo), Reset, the changes no longer apply after a rotation, a scale or
 * a sink (Q25 A), the "No" of the user wins, supports on the object only
 * when a zone supported is above it (Q10 A).
 *
 * Based on:
 * - TEST_PLAN.md (Support Zones, lot 182)
 * - SUPPORT_GENERATION_SPEC.md (Support Zones)
 */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ObjectFactory } from "../../../src/object_manager/ObjectFactory";
import {
  planSupports,
  supportBasis,
  SupportZoneService,
  toggleZone,
  zoneOfTriangle,
} from "../../../src/services/SupportZoneService";
import { TransformService } from "../../../src/services/TransformService";
import { useAnalysisTaskStore } from "../../../src/state/analysisTaskStore";
import { useHistoryStore } from "../../../src/state/historyStore";
import { useObjectStore } from "../../../src/state/objectStore";
import type { SupportZone } from "../../../src/types/Analysis";
import type { Transform } from "../../../src/types/Object3D";

/** Zones 0 (island), 10 and 20 chosen by SlicyWeb, 30 too small */
function zones(): SupportZone[] {
  return [
    { key: 0, triangles: Uint32Array.of(0, 1), area: 1, island: true, selected: true, onPart: false },
    { key: 10, triangles: Uint32Array.of(10, 11, 12), area: 50, island: false, selected: true, onPart: true },
    { key: 20, triangles: Uint32Array.of(20), area: 30, island: false, selected: true, onPart: false },
    { key: 30, triangles: Uint32Array.of(30, 31), area: 2, island: false, selected: false, onPart: false },
  ];
}

const TRANSFORM: Transform = {
  position: { x: 0, y: 0, z: 0 },
  rotation: { x: 0, y: 0, z: 0 },
  scale: { x: 1, y: 1, z: 1 },
};

describe("planSupports (Q6, Q7, Q10, Q25 A)", () => {
  it("without change: the zones chosen by SlicyWeb, supports on the object when one is above it", () => {
    const plan = planSupports(zones(), undefined, TRANSFORM, undefined);

    expect([...plan.supported]).toEqual([0, 10, 20]);
    expect(plan.enabled).toBe(true);
    expect(plan.count).toBe(3);
    expect(plan.area).toBe(81);
    expect(plan.onPart).toBe(true);
    expect(plan.left.map((zone) => zone.key)).toEqual([30]);
    expect(plan.changed).toBe(false);
    expect(plan.stale).toBe(false);
  });

  it("changes of the user: a zone added, a zone removed", () => {
    const edits = {
      added: [30],
      removed: [10],
      basis: supportBasis(TRANSFORM),
    };
    const plan = planSupports(zones(), edits, TRANSFORM, undefined);

    expect([...plan.supported]).toEqual([0, 20, 30]);
    expect(plan.onPart).toBe(false);
    expect(plan.changed).toBe(true);
  });

  it("the object turned, scaled or sunk since: the changes no longer apply (stale)", () => {
    const edits = { added: [30], removed: [10], basis: supportBasis(TRANSFORM) };

    for (const transform of [
      { ...TRANSFORM, rotation: { x: 0, y: 0, z: 90 } },
      { ...TRANSFORM, scale: { x: 2, y: 2, z: 2 } },
      { ...TRANSFORM, position: { x: 0, y: 0, z: -3 } },
    ]) {
      const plan = planSupports(zones(), edits, transform, undefined);

      expect([...plan.supported]).toEqual([0, 10, 20]);
      expect(plan.stale).toBe(true);
      expect(plan.changed).toBe(false);
    }

    // Moved on the plate only: the changes stay
    const moved = { ...TRANSFORM, position: { x: 40, y: -5, z: 0 } };

    expect(planSupports(zones(), edits, moved, undefined).stale).toBe(false);
  });

  it("the user chose No: no support; no zone: no support either", () => {
    expect(planSupports(zones(), undefined, TRANSFORM, false).enabled).toBe(false);
    expect(planSupports([], undefined, TRANSFORM, true).enabled).toBe(false);
  });
});

describe("A click on a zone (Q24 A)", () => {
  it("finds the zone of a triangle", () => {
    expect(zoneOfTriangle(zones(), 11)?.key).toBe(10);
    expect(zoneOfTriangle(zones(), 5)).toBeUndefined();
  });

  it("removes a zone of SlicyWeb, adds another one; a second click gives it back", () => {
    const removed = toggleZone(zones()[1], undefined, TRANSFORM);

    expect(removed).toEqual({ added: [], removed: [10], basis: supportBasis(TRANSFORM) });
    expect(toggleZone(zones()[3], removed, TRANSFORM)).toEqual({
      added: [30],
      removed: [10],
      basis: supportBasis(TRANSFORM),
    });
    expect(toggleZone(zones()[1], removed, TRANSFORM)).toBeUndefined();
  });

  it("after a rotation, a click starts again from the zones of SlicyWeb", () => {
    const old = { added: [30], removed: [10], basis: supportBasis(TRANSFORM) };
    const turned = { ...TRANSFORM, rotation: { x: 90, y: 0, z: 0 } };

    expect(toggleZone(zones()[2], old, turned)).toEqual({
      added: [],
      removed: [20],
      basis: supportBasis(turned),
    });
  });
});

describe("SupportZoneService: one action of Undo / Redo", () => {
  beforeEach(() => {
    const object = ObjectFactory.create("object-1", "hand.stl", "stl");

    useObjectStore.setState({ objects: [object], selectedObjectIds: [], selectedObjectId: null });
    useAnalysisTaskStore.getState().setSupportZones("object-1", zones());
    useHistoryStore.getState().clear();
  });

  afterEach(() => {
    useObjectStore.setState({ objects: [], selectedObjectIds: [], selectedObjectId: null });
    useAnalysisTaskStore.getState().forgetObject("object-1");
    useHistoryStore.getState().clear();
  });

  it("toggle, undo, redo and reset", () => {
    expect(SupportZoneService.toggle("object-1", 31)).toBe(true);
    expect(SupportZoneService.planOf("object-1")?.supported.has(30)).toBe(true);
    expect(useHistoryStore.getState().undoStack.map((entry) => entry.type)).toEqual(["SUPPORT_ZONES"]);

    TransformService.undo();
    expect(useObjectStore.getState().objects[0].supportEdits).toBeUndefined();

    TransformService.redo();
    expect(useObjectStore.getState().objects[0].supportEdits?.added).toEqual([30]);

    expect(SupportZoneService.reset("object-1")).toBe(true);
    expect(SupportZoneService.planOf("object-1")?.supported.has(30)).toBe(false);
    expect(SupportZoneService.reset("object-1")).toBe(false);
  });

  it("a click outside every zone changes nothing; no zone found yet: no plan", () => {
    expect(SupportZoneService.toggle("object-1", 5)).toBe(false);
    expect(useHistoryStore.getState().undoStack).toEqual([]);

    useAnalysisTaskStore.getState().forgetObject("object-1");
    expect(SupportZoneService.planOf("object-1")).toBeNull();
  });
});
