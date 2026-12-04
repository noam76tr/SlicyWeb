/**
 * SlicyWeb
 * Mesh Cut Tests
 *
 * Phase 15, subject 5 (lot 139, ADR-045; decision 148 of Noam, Q11 to
 * Q18 A; KI-021): the part of a sunk object above the plate, closed by
 * its face on the plate; the volume and the area of the cut; an open mesh
 * cannot be closed; the depth under the plate; the line of the cut.
 *
 * Based on:
 * - DATA_SCHEMA.md 3.25.0 (Transform Rules: Sunk Objects)
 * - SLICER_EXPORT_SPEC.md 2.4.0 (Sunk Objects)
 * - TEST_PLAN.md (Unit Testing; lot 139)
 */

import { describe, expect, it } from "vitest";

import {
  cutAtPlate,
  cutMesh,
  plateCrossing,
  sinkDepth,
} from "../../../src/scene/MeshCut";
import type { Transform } from "../../../src/types/Object3D";

/** Box centered on the origin, outward triangles */
function box(sx: number, sy: number, sz: number): Float32Array {
  const h = [sx / 2, sy / 2, sz / 2];
  const v = (i: number): number[] => [
    i & 1 ? h[0] : -h[0],
    i & 2 ? h[1] : -h[1],
    i & 4 ? h[2] : -h[2],
  ];
  const faces = [
    [0, 2, 3, 1],
    [4, 5, 7, 6],
    [0, 1, 5, 4],
    [2, 6, 7, 3],
    [0, 4, 6, 2],
    [1, 3, 7, 5],
  ];
  const out: number[] = [];

  for (const [a, b, c, d] of faces) {
    out.push(...v(a), ...v(b), ...v(c), ...v(a), ...v(c), ...v(d));
  }

  return new Float32Array(out);
}

/** Signed volume of a closed mesh (mm³) */
function volume(positions: ArrayLike<number>): number {
  let sum = 0;

  for (let i = 0; i < positions.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = Array.from(
      { length: 9 },
      (_, k) => positions[i + k],
    );
    sum +=
      ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
  }

  return sum / 6;
}

function at(z: number): Transform {
  return {
    position: { x: 5, y: -3, z },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  };
}

describe("MeshCut", () => {
  it("measures how deep an object is under the plate", () => {
    const cube = box(20, 20, 20);

    expect(sinkDepth(at(10), cube)).toBe(0);
    expect(sinkDepth(at(4), cube)).toBeCloseTo(6, 6);
    expect(cutAtPlate(at(10), cube)).toBeNull();
  });

  it("keeps the part above the plate, closed by its face on the plate", () => {
    const cut = cutAtPlate(at(4), box(20, 20, 20));

    expect(cut).not.toBeNull();
    expect(cut!.closed).toBe(true);
    expect(cut!.depth).toBeCloseTo(6, 6);
    expect(cut!.cutArea).toBeCloseTo(400, 6);
    expect(volume(cut!.positions)).toBeCloseTo(20 * 20 * 14, 3);
    // Center of the part kept, standing on the plate
    expect(cut!.transform.position.x).toBeCloseTo(5, 6);
    expect(cut!.transform.position.y).toBeCloseTo(-3, 6);
    expect(cut!.transform.position.z).toBeCloseTo(7, 6);
    // The faces on the plate have no triangle of the mesh
    expect(
      Array.from(cut!.source).filter((index) => index === -1).length,
    ).toBeGreaterThanOrEqual(2);
  });

  it("closes a cut with a hole (a square tube)", () => {
    // Outer box 20 x 20 x 20 with an inner box 10 x 10 x 20 turned inside
    const outer = box(20, 20, 20);
    const inner = box(10, 10, 22);
    const reversed = new Float32Array(inner.length);

    for (let i = 0; i < inner.length; i += 9) {
      reversed.set(inner.subarray(i, i + 3), i);
      reversed.set(inner.subarray(i + 6, i + 9), i + 3);
      reversed.set(inner.subarray(i + 3, i + 6), i + 6);
    }

    const triangles = new Float32Array([...outer, ...reversed]);
    const cut = cutMesh(triangles, 0);

    expect(cut.closed).toBe(true);
    expect(cut.cutArea).toBeCloseTo(400 - 100, 6);
    // Volume above: (outer above) - (inner up to z = 11, above 0)
    expect(volume(cut.positions)).toBeCloseTo(400 * 10 - 100 * 11, 3);
  });

  it("reports a cut that cannot be closed (an open mesh)", () => {
    const open = box(20, 20, 20).slice(0, 9 * 10);
    const cut = cutMesh(open, 0);

    expect(cut.closed).toBe(false);
  });

  it("gives the line where the object crosses the plate", () => {
    const segments = plateCrossing(at(4), box(20, 20, 20));

    // 4 sides, 2 triangles each, one segment per triangle crossing
    expect(segments.length / 4).toBe(8);
    for (let i = 0; i < segments.length; i += 2) {
      expect(Math.abs(segments[i] - 5)).toBeLessThanOrEqual(10.0001);
      expect(Math.abs(segments[i + 1] + 3)).toBeLessThanOrEqual(10.0001);
    }
  });
});
