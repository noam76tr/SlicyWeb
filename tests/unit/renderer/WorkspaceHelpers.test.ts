/**
 * SlicyWeb
 * Workspace Helpers Tests
 *
 * Plate seen from below (Phase 19, subject 5, decision 191): when the
 * camera is under the plane Z = 0 (perspective) or looks up
 * (orthographic), the plate is drawn transparent and the grid lighter.
 * The sheet itself needs a canvas (its grain): it is checked by the
 * end-to-end tests (data-plate-below); here, the grid without a printer.
 *
 * Based on:
 * - GUI_SPEC.md (Plate Seen From Below)
 * - TEST_PLAN.md
 */

import * as THREE from "three";
import { describe, expect, it } from "vitest";

import { GRID_BELOW_OPACITY } from "../../../src/constants/ViewportConstants";
import {
  seenFromBelow,
  WorkspaceHelpers,
} from "../../../src/renderer/helpers/WorkspaceHelpers";

function perspective(z: number): THREE.PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera();

  camera.up.set(0, 0, 1);
  camera.position.set(100, -100, z);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  return camera;
}

function orthographic(z: number): THREE.OrthographicCamera {
  const camera = new THREE.OrthographicCamera();

  camera.up.set(0, 0, 1);
  // Far away, high above the plate, but looking up or down
  camera.position.set(0, -1000, 500);
  camera.lookAt(0, 0, 500 + z);
  camera.updateMatrixWorld();
  return camera;
}

describe("Plate seen from below (Phase 19, subject 5)", () => {
  it("perspective camera: below when under the plane Z = 0", () => {
    expect(seenFromBelow(perspective(80))).toBe(false);
    expect(seenFromBelow(perspective(-80))).toBe(true);
  });

  it("orthographic camera: below when it looks up, wherever it is", () => {
    expect(seenFromBelow(orthographic(-100))).toBe(false);
    expect(seenFromBelow(orthographic(100))).toBe(true);
  });

  it("the grid becomes lighter from below, and solid again from above", () => {
    const scene = new THREE.Scene();
    const helpers = new WorkspaceHelpers(scene);
    const grid = () =>
      (scene.getObjectByName("workspace-grid") as THREE.LineSegments)
        .material as THREE.LineBasicMaterial;

    expect(helpers.getPlateState().below).toBe(false);
    expect(grid().transparent).toBe(false);

    expect(helpers.updateViewSide(perspective(-80))).toBe(true);
    expect(helpers.getPlateState().below).toBe(true);
    expect(grid()).toMatchObject({
      transparent: true,
      opacity: GRID_BELOW_OPACITY,
    });
    // No change: nothing to do
    expect(helpers.updateViewSide(perspective(-50))).toBe(false);

    // A grid rebuilt by the zoom keeps the side
    helpers.updateGridSpacing(0.01);
    expect(grid().opacity).toBe(GRID_BELOW_OPACITY);

    expect(helpers.updateViewSide(perspective(80))).toBe(true);
    expect(grid()).toMatchObject({ transparent: false, opacity: 1 });
    helpers.dispose();
  });
});
