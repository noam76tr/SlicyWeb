/**
 * SlicyWeb
 * Mesh Cut
 *
 * Cut of a mesh by a horizontal plane, for an object sunk under the build
 * plate (Phase 15, subject 5, lot 139, ADR-045; decision 148 of Noam,
 * answers to lot 138, Q11 to Q18 A; KI-021): only the part above the
 * plane is kept, and the cut is closed by flat triangles turned down (the
 * face of the object on the plate). Pure code without DOM: used by the
 * analysis Web Worker, the export in the main process and the viewport.
 *
 * The triangles cut keep the index of their triangle in the mesh given
 * (the red triangles of the overhangs are shown on the object as
 * imported); the triangles of the closed cut have no index (-1).
 *
 * A cut that cannot be closed (an open or damaged mesh: an edge of the cut
 * without its neighbor) is reported: closed = false (EXP_018 at export,
 * the whole object analyzed).
 *
 * Based on:
 * - DATA_SCHEMA.md 3.25.0 (Transform Rules: Sunk Objects)
 * - SLICER_EXPORT_SPEC.md 2.4.0 (Sunk Objects)
 * - DECISIONS.md (ADR-045)
 */

import * as THREE from "three";

import { objectMatrix } from "./ObjectTransform";
import type { Transform } from "../types/Object3D";

/** Distance to the plane under which a point is on it (mm) */
const ON_PLANE_MM = 1e-6;

/** Part of a sunk object that always stays above the plate (mm; Q4 A) */
export const MIN_ABOVE_PLATE_MM = 0.1;

/** Sink depth under which an object stands on the plate (mm) */
export const SINK_TOLERANCE_MM = 0.0005;

export interface MeshCutResult {
  /** 9 numbers per triangle: the part above the plane, closed */
  positions: Float32Array;

  /** Triangle of the mesh given for each triangle; -1: closing face */
  source: Int32Array;

  /**
   * 1 when the triangle is its source triangle, whole and with its corners
   * in the same order (lot 191: its painted text stays exact); 0 when it
   * is a piece of a triangle cut, or a closing face
   */
  whole: Uint8Array;

  /** The cut is closed (every edge of the cut has its neighbor) */
  closed: boolean;

  /** Area of the closed cut (mm²): the face on the plate */
  cutArea: number;
}

/**
 * Coordinates of the corners of each triangle placed on the plate
 * (transform of the object applied), 9 numbers per triangle.
 */
export function placedTriangles(
  transform: Transform,
  positions: ArrayLike<number>,
): Float64Array {
  const m = objectMatrix(transform).elements;
  const placed = new Float64Array(positions.length - (positions.length % 9));

  for (let i = 0; i + 2 < placed.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];

    placed[i] = m[0] * x + m[4] * y + m[8] * z + m[12];
    placed[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
    placed[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
  }

  return placed;
}

/** Depth of the lowest point under the plate (mm); 0 when on the plate */
export function sinkDepth(
  transform: Transform,
  positions: ArrayLike<number>,
): number {
  const m = objectMatrix(transform).elements;
  let lowest = Infinity;

  for (let i = 0; i + 2 < positions.length; i += 3) {
    const z =
      m[2] * positions[i] +
      m[6] * positions[i + 1] +
      m[10] * positions[i + 2] +
      m[14];

    if (z < lowest) {
      lowest = z;
    }
  }

  return Number.isFinite(lowest) && -lowest > SINK_TOLERANCE_MM ? -lowest : 0;
}

type Point = [number, number, number];

function key(x: number, y: number): string {
  return `${x},${y}`;
}

/**
 * Point of the edge a-b on the plane. The points are sorted first, so
 * that the two triangles sharing the edge find exactly the same point.
 */
function crossing(a: Point, b: Point, level: number): Point {
  const [p, q] =
    a[0] < b[0] || (a[0] === b[0] && (a[1] < b[1] || (a[1] === b[1] && a[2] < b[2])))
      ? [a, b]
      : [b, a];
  const t = (level - p[2]) / (q[2] - p[2]);

  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, level];
}

/** Signed area of a loop seen from above (counterclockwise: positive) */
function loopArea(loop: THREE.Vector2[]): number {
  let area = 0;

  for (let i = 0; i < loop.length; i += 1) {
    const a = loop[i];
    const b = loop[(i + 1) % loop.length];
    area += a.x * b.y - b.x * a.y;
  }

  return area / 2;
}

function inside(point: THREE.Vector2, loop: THREE.Vector2[]): boolean {
  let result = false;

  for (let i = 0, j = loop.length - 1; i < loop.length; j = i, i += 1) {
    const a = loop[i];
    const b = loop[j];

    if (
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
    ) {
      result = !result;
    }
  }

  return result;
}

/**
 * Part of the triangles (9 numbers each) above the plane z = level,
 * closed at the plane.
 */
export function cutMesh(triangles: ArrayLike<number>, level: number): MeshCutResult {
  const out: number[] = [];
  const source: number[] = [];
  const whole: number[] = [];
  // Edges of the cut, in the direction of their triangle
  const edges: [Point, Point][] = [];

  const count = Math.floor(triangles.length / 9);

  for (let t = 0; t < count; t += 1) {
    const corners: Point[] = [0, 1, 2].map((c) => {
      const i = t * 9 + c * 3;
      const z = triangles[i + 2];

      return [
        triangles[i],
        triangles[i + 1],
        Math.abs(z - level) <= ON_PLANE_MM ? level : z,
      ];
    });
    const side = corners.map((p) => Math.sign(p[2] - level));

    // Under the plane, or lying on it (replaced by the closing faces)
    if (side.every((s) => s <= 0)) {
      continue;
    }

    // Polygon of the part above (Sutherland-Hodgman, one plane)
    const polygon: Point[] = [];
    let crossed = false;

    for (let c = 0; c < 3; c += 1) {
      const a = corners[c];
      const b = corners[(c + 1) % 3];
      const sa = side[c];
      const sb = side[(c + 1) % 3];

      if (sa >= 0) {
        polygon.push(a);
      }

      if ((sa > 0 && sb < 0) || (sa < 0 && sb > 0)) {
        polygon.push(crossing(a, b, level));
        crossed = true;
      }
    }

    for (let c = 1; c + 1 < polygon.length; c += 1) {
      for (const p of [polygon[0], polygon[c], polygon[c + 1]]) {
        out.push(p[0], p[1], p[2]);
      }
      source.push(t);
      whole.push(!crossed && polygon.length === 3 ? 1 : 0);
    }

    // Edges of the polygon lying on the plane
    for (let c = 0; c < polygon.length; c += 1) {
      const a = polygon[c];
      const b = polygon[(c + 1) % polygon.length];

      if (a[2] === level && b[2] === level && key(a[0], a[1]) !== key(b[0], b[1])) {
        edges.push([a, b]);
      }
    }
  }

  // The edges of the cut that have no neighbor in the other direction
  // are the border of the face on the plate
  const counts = new Map<string, { a: Point; b: Point; count: number }>();
  const edgeKey = (a: Point, b: Point): string =>
    `${key(a[0], a[1])}|${key(b[0], b[1])}`;

  for (const [a, b] of edges) {
    const entry = counts.get(edgeKey(a, b));

    if (entry) {
      entry.count += 1;
    } else {
      counts.set(edgeKey(a, b), { a, b, count: 1 });
    }
  }

  // Border of the face, turned the other way (the face looks down)
  const next = new Map<string, Point[]>();
  let border = 0;

  for (const { a, b, count } of counts.values()) {
    const extra = count - (counts.get(edgeKey(b, a))?.count ?? 0);

    for (let i = 0; i < extra; i += 1) {
      const from = key(b[0], b[1]);
      const list = next.get(from) ?? [];
      list.push(a);
      next.set(from, list);
      border += 1;
    }
  }

  const loops: THREE.Vector2[][] = [];
  let closed = true;
  let used = 0;

  for (const [start] of next) {
    while ((next.get(start)?.length ?? 0) > 0) {
      const loop: THREE.Vector2[] = [];
      let current = start;

      for (;;) {
        const list = next.get(current);
        const point = list?.pop();

        if (!point) {
          closed = false;
          break;
        }

        used += 1;
        loop.push(new THREE.Vector2(point[0], point[1]));
        current = key(point[0], point[1]);

        if (current === start) {
          break;
        }
      }

      if (loop.length >= 3) {
        loops.push(loop);
      }
    }
  }

  if (used !== border) {
    closed = false;
  }

  // Closing faces: each outer loop with its holes, by containment
  let cutArea = 0;

  if (closed) {
    const depth = loops.map((loop, index) =>
      loops.filter((other, j) => j !== index && inside(loop[0], other)).length,
    );

    loops.forEach((outer, index) => {
      if (depth[index] % 2 !== 0) {
        return;
      }

      const holes = loops.filter(
        (hole, j) =>
          depth[j] === depth[index] + 1 && inside(hole[0], outer),
      );
      const contour = loopArea(outer) < 0 ? outer : [...outer].reverse();
      const holeLoops = holes.map((hole) =>
        loopArea(hole) > 0 ? hole : [...hole].reverse(),
      );
      const points = [...contour, ...holeLoops.flat()];
      const faces = THREE.ShapeUtils.triangulateShape(contour, holeLoops);

      for (const [i, j, k] of faces) {
        const a = points[i];
        let b = points[j];
        let c = points[k];
        const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

        // Turned down (seen from above: clockwise)
        if (cross > 0) {
          [b, c] = [c, b];
        }

        cutArea += Math.abs(cross) / 2;
        out.push(a.x, a.y, level, b.x, b.y, level, c.x, c.y, level);
        source.push(-1);
        whole.push(0);
      }
    });
  }

  return {
    positions: new Float32Array(out),
    source: Int32Array.from(source),
    whole: Uint8Array.from(whole),
    closed,
    cutArea,
  };
}

/** Lot 190: triangles of a part of an object, one after the other */
export interface MeshPartRange {
  triangleStart: number;
  triangleCount: number;
}

/** Lot 190: a part after the cut, and its place in the parts given */
export interface CutPart extends MeshPartRange {
  index: number;
}

/**
 * Lot 190 (Q20 A): each part cut on its own, so each stays closed; a part
 * all under the plate is left out. The triangles one part after the
 * other; source gives the triangles of the whole mesh.
 */
function cutEachPart(
  placed: Float64Array,
  parts: readonly MeshPartRange[],
): { cut: MeshCutResult; parts: CutPart[] } {
  const chunks: MeshCutResult[] = [];
  const kept: CutPart[] = [];
  let next = 0;

  parts.forEach((part, index) => {
    const cut = cutMesh(
      placed.subarray(part.triangleStart * 9, (part.triangleStart + part.triangleCount) * 9),
      0,
    );
    const count = cut.positions.length / 9;

    if (count === 0) {
      return;
    }

    chunks.push({
      ...cut,
      source: cut.source.map((from) => (from >= 0 ? from + part.triangleStart : -1)),
    });
    kept.push({ index, triangleStart: next, triangleCount: count });
    next += count;
  });

  const positions = new Float32Array(next * 9);
  const source = new Int32Array(next);
  const whole = new Uint8Array(next);
  let offset = 0;

  for (const chunk of chunks) {
    positions.set(chunk.positions, offset * 9);
    source.set(chunk.source, offset);
    whole.set(chunk.whole, offset);
    offset += chunk.positions.length / 9;
  }

  return {
    cut: {
      positions,
      source,
      whole,
      closed: chunks.every((chunk) => chunk.closed),
      cutArea: chunks.reduce((sum, chunk) => sum + chunk.cutArea, 0),
    },
    parts: kept,
  };
}

/**
 * The object cut at the plate (Z = 0), in coordinates of the plate, with
 * the transform of the cut part: no rotation, scale 1, its center as the
 * position (DATA_SCHEMA.md, Transform Rules). null when the object is not
 * sunk.
 */
export function cutAtPlate(
  transform: Transform,
  positions: ArrayLike<number>,
  parts?: readonly MeshPartRange[],
): (MeshCutResult & {
  transform: Transform;
  depth: number;
  /** Lot 190: the parts left, each cut and closed on its own */
  parts: CutPart[] | null;
}) | null {
  const depth = sinkDepth(transform, positions);

  if (depth === 0) {
    return null;
  }

  const placed = placedTriangles(transform, positions);
  const cutParts = parts ? cutEachPart(placed, parts) : null;
  const cut = cutParts?.cut ?? cutMesh(placed, 0);
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];

  for (let i = 0; i < cut.positions.length; i += 3) {
    for (let axis = 0; axis < 3; axis += 1) {
      min[axis] = Math.min(min[axis], cut.positions[i + axis]);
      max[axis] = Math.max(max[axis], cut.positions[i + axis]);
    }
  }

  const center = [0, 1, 2].map((axis) =>
    Number.isFinite(min[axis]) ? (min[axis] + max[axis]) / 2 : 0,
  );

  for (let i = 0; i < cut.positions.length; i += 3) {
    cut.positions[i] -= center[0];
    cut.positions[i + 1] -= center[1];
    cut.positions[i + 2] -= center[2];
  }

  return {
    ...cut,
    depth,
    parts: cutParts?.parts ?? null,
    transform: {
      position: { x: center[0], y: center[1], z: center[2] },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
    },
  };
}

/**
 * Segments where the object crosses the plate (x1, y1, x2, y2…), for the
 * line of the cut in the viewport (Q9 A).
 */
export function plateCrossing(
  transform: Transform,
  positions: ArrayLike<number>,
): Float32Array {
  const placed = placedTriangles(transform, positions);
  const segments: number[] = [];

  for (let t = 0; t + 8 < placed.length; t += 9) {
    const points: number[] = [];

    for (let c = 0; c < 3; c += 1) {
      const a = t + c * 3;
      const b = t + ((c + 1) % 3) * 3;
      const za = placed[a + 2];
      const zb = placed[b + 2];

      if ((za > 0 && zb < 0) || (za < 0 && zb > 0)) {
        const s = za / (za - zb);
        points.push(
          placed[a] + (placed[b] - placed[a]) * s,
          placed[a + 1] + (placed[b + 1] - placed[a + 1]) * s,
        );
      }
    }

    if (points.length === 4) {
      segments.push(...points);
    }
  }

  return new Float32Array(segments);
}
