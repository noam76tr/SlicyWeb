/**
 * SlicyWeb
 * Orientation Optimizer
 *
 * Search of the best orientation of one object (Phase 11, ADR-036 D2, D3;
 * AI_ENGINE_SPEC.md 1.1.0, Rules Of Version 1.1.0):
 * - candidates: the object is laid on one of its flat sides: the 6
 *   directions of the axes of the plate (bottom, top, left, right, front,
 *   back) of the object as it is placed now, then the faces of its convex
 *   hull whose area is at least 1 % of the hull (the 50 largest at most);
 *   two directions closer than 1 degree count as one;
 * - each candidate is the smallest turn that brings its direction down
 *   (the turn around the vertical axis closest to the current one); the
 *   top (+Z) is brought down by a half turn around the X axis of the plate;
 * - each candidate is measured with the functions of the analysis
 *   (overhangs, stability, dimensions: DATA_SCHEMA.md, Analysis Rules) and
 *   gets the Orientation Score 100 − S − T − H − Q, Q the surface score of
 *   Phase 19 (marks of the supports, stair steps, flat faces on the plate
 *   and at the top; for a mechanical part, a bonus when its round holes
 *   are vertical: AI_ENGINE_SPEC.md 1.3.0, Q11 and Q13 A);
 * - Reliability Rules: risk 100, an object larger than the build volume,
 *   or a risk above 60 (unless the current risk is above 60 too) exclude
 *   a candidate; the best is applied only with at least 5 points more than
 *   the current orientation; equal scores: the smallest turn, then the
 *   order of the candidates.
 *
 * Pure functions, no state, deterministic: the same object gives the same
 * result. Runs in the Web Worker of the optimization (no Electron,
 * KI-024).
 *
 * Domain: Optimization (depends on the Analysis Domain and on the types of
 * the Profiles Domain, DOMAINS_DEPENDENCY_MATRIX.md; never on the
 * Recommendation Domain, ADR-036 D7).
 *
 * Based on:
 * - AI_ENGINE_SPEC.md (1.1.0: Orientation Candidates, Orientation Score,
 *   Reliability Rules; 1.3.0: Surface Score, Round Holes)
 * - DATA_SCHEMA.md (3.13.0: Optimization Result Rules; Analysis Rules)
 * - DECISIONS.md (ADR-036 D2, D3)
 * - PERFORMANCE_SPEC.md (1.4.0: Optimization Performance)
 */

import * as THREE from "three";
import { ConvexHull } from "three/examples/jsm/math/ConvexHull.js";

import {
  CANDIDATE_HULL,
  ORIENTATION_CANDIDATES,
  ORIENTATION_SCORE,
  RELIABILITY,
  ROUND_HOLES,
  SURFACE_SCORE,
} from "../constants/OptimizationConstants";
import {
  analyzeOverhangs,
  downAngles,
} from "../model_analysis/PrintabilityAnalyzer";
import { analyzeStability } from "../model_analysis/StabilityAnalyzer";
import { CONTACT_TOLERANCE_MM } from "../model_analysis/StabilityAnalyzer";
import type { CenterOfGravity } from "../types/Analysis";
import type { ClassificationCategory } from "../types/Classification";
import type { BuildVolume } from "../types/Printer";
import type { OptimizationResult } from "../types/Recommendation";

/** Direction or point, along the axes of the plate */
export type Vec3 = [number, number, number];

/** Turn around the axes of the plate (unit quaternion) */
export interface Turn {
  x: number;
  y: number;
  z: number;
  w: number;
}

/** No turn: the current orientation */
export const NO_TURN: Turn = { x: 0, y: 0, z: 0, w: 1 };

/** The object as placed now, measured once by OptimizationEngine */
export interface CurrentMesh {
  /** x, y, z of each welded vertex, relative to the center (placed) */
  placed: Float64Array;

  /** Vertex of each corner, 3 per triangle */
  corners: Uint32Array;

  vertexCount: number;

  /** Center of gravity, relative to the center of the object */
  centerOfGravity: CenterOfGravity;

  /** geometry.surfaceArea, in mm² (does not change with a turn) */
  surfaceArea: number;

  /**
   * Category of the object (its analysis): a mechanical part gets the
   * bonus of its vertical round holes (Q13 A); null or absent: none
   */
  category?: ClassificationCategory | null;
}

/** One round hole found in the object as placed now (Round Holes) */
export interface RoundHole {
  /** Direction of its axis, as placed now */
  axis: Vec3;

  radius: number;

  /** Area of its wall, in mm² */
  area: number;
}

/** Surface Score Q of one orientation (AI_ENGINE_SPEC.md 1.3.0) */
export interface SurfaceMeasure {
  /** Faces turned down more than 60 degrees, not on the plate, in mm² */
  contactArea: number;

  /** Faces turned up, 5 to 25 degrees from the horizontal, in mm² */
  stairArea: number;

  /** Flat faces lying on the plate, in mm² */
  bottomArea: number;

  /** Flat faces turned up at the top of the object, in mm² */
  topArea: number;

  /**
   * Share of the walls of the round holes that are vertical, 0 to 1; null
   * when the object is not a mechanical part or has no round hole
   */
  verticalHoles: number | null;

  /** Q = C + E + B + U + R (not rounded), 0 to 34 */
  score: number;
}

/** One orientation to try */
export interface OrientationCandidate {
  /** Direction of the object (as placed now) brought down */
  down: Vec3;

  /** "current", one of the 6 axes, or a face of the convex hull */
  source: "current" | "axis" | "hull";

  /** Turn that brings `down` to −Z */
  turn: Turn;

  /** Angle of the turn, in degrees (0 to 180) */
  angle: number;
}

/** Measures and score of one orientation */
export interface OrientationMeasure {
  /** Orientation Score, whole number 0 to 100 */
  score: number;

  /** overhangs.maxAngle above 60 degrees: the supports would be enabled */
  supportsNeeded: boolean;

  /** overhangs.maxAngle, in degrees */
  maxAngle: number;

  /** overhangs.percentage: area beyond 45 degrees, % of the surface */
  overhangPercentage: number;

  /** stability.riskScore, 0 to 100 */
  riskScore: number;

  /** Size on the plate along X, Y, Z, in mm */
  width: number;
  depth: number;
  height: number;

  /** Inside the build volume; null without a printer (no control) */
  fits: boolean | null;

  /** Surface Score Q and its measures (Phase 19) */
  surface: SurfaceMeasure;
}

/** Result of the search for one object */
export interface OrientationSearch {
  /** Turn to apply around the axes of the plate; null: keep the current one */
  turn: Turn | null;

  /** Angle of the turn applied, in degrees; 0 when kept */
  angle: number;

  /** The current orientation */
  before: OrientationMeasure;

  /** The orientation kept (the same as before when nothing is applied) */
  after: OrientationMeasure;

  /** Optimization Result Schema (DATA_SCHEMA.md 3.13.0) */
  optimization: OptimizationResult;

  /** Number of orientations measured, the current one included */
  measured: number;
}

const DOWN: Vec3 = [0, 0, -1];

/** The 6 directions of the axes: bottom, top, left, right, front, back */
const AXES: Vec3[] = [
  [0, 0, -1],
  [0, 0, 1],
  [-1, 0, 0],
  [1, 0, 0],
  [0, -1, 0],
  [0, 1, 0],
];

const DEGREES = 180 / Math.PI;

/** Two turns whose angles differ by less than this are equal, in degrees */
const SAME_ANGLE_DEG = 1e-6;

/**
 * Orientations to try for the object as placed now: the current one
 * first, then the 5 other axes, then the faces of the convex hull.
 */
export function orientationCandidates(
  placed: Float64Array,
  vertexCount: number,
): OrientationCandidate[] {
  const sameCos = Math.cos(ORIENTATION_CANDIDATES.SAME_DIRECTION_DEG / DEGREES);
  const directions: { down: Vec3; source: OrientationCandidate["source"] }[] =
    AXES.map((down, index) => ({
      down,
      source: index === 0 ? "current" : "axis",
    }));
  let hullCount = 0;

  for (const face of hullFaceDirections(placed, vertexCount)) {
    if (hullCount >= ORIENTATION_CANDIDATES.MAX_HULL_FACES) break;

    const known = directions.some(
      ({ down }) => dot(down, face.direction) >= sameCos,
    );

    if (!known) {
      directions.push({ down: face.direction, source: "hull" });
      hullCount += 1;
    }
  }

  return directions.map(({ down, source }) => {
    const turn = turnDown(down);

    return { down, source, turn, angle: turnAngle(turn) };
  });
}

/**
 * Outward normals of the faces of the convex hull of the vertices whose
 * area is at least 1 % of the area of the hull, the largest first. Faces
 * whose normals differ by less than 1 degree are one face (their areas
 * added). Empty when the hull has no volume (flat object).
 */
export function hullFaceDirections(
  placed: Float64Array,
  vertexCount: number,
): { direction: Vec3; area: number }[] {
  const hull = candidateHull(placed, vertexCount);

  if (!hull) return [];

  const sameCos = Math.cos(ORIENTATION_CANDIDATES.SAME_DIRECTION_DEG / DEGREES);
  const faces = hull.faces
    .map((face) => ({
      normal: [face.normal.x, face.normal.y, face.normal.z] as Vec3,
      area: face.area,
    }))
    .filter((face) => face.area > 0 && Number.isFinite(face.area))
    .sort((a, b) => b.area - a.area);
  const total = faces.reduce((sum, face) => sum + face.area, 0);

  if (!(total > 0)) return [];

  // The direction of a group is the normal of its largest face
  const groups: { direction: Vec3; area: number }[] = [];

  for (const face of faces) {
    const group = groups.find(
      ({ direction }) => dot(direction, face.normal) >= sameCos,
    );

    if (group) {
      group.area += face.area;
    } else {
      groups.push({ direction: normalized(face.normal), area: face.area });
    }
  }

  return groups
    .filter(
      (group) =>
        group.area >= ORIENTATION_CANDIDATES.HULL_FACE_MIN_SHARE * total,
    )
    .sort((a, b) => b.area - a.area);
}

/**
 * Convex hull of the candidates (PERFORMANCE_SPEC.md 1.4.0): exact hull of
 * the vertices that are not inside the hull of the extreme vertices in 128
 * directions; when more than 20 000 such vertices remain (a surface curved
 * everywhere), the hull of the extreme vertices in 512 directions. null
 * when the vertices have no volume.
 */
function candidateHull(
  placed: Float64Array,
  vertexCount: number,
): ConvexHull | null {
  if (vertexCount < 4) return null;

  const first = extremeVertices(
    placed,
    vertexCount,
    CANDIDATE_HULL.FIRST_DIRECTIONS,
  );
  const small = hullOf(placed, first);

  if (!small) return null;

  // Vertices not strictly inside the small hull (on it or outside)
  const faces = small.faces;
  const planes = new Float64Array(faces.length * 4);

  for (let f = 0; f < faces.length; f += 1) {
    planes[f * 4] = faces[f].normal.x;
    planes[f * 4 + 1] = faces[f].normal.y;
    planes[f * 4 + 2] = faces[f].normal.z;
    planes[f * 4 + 3] = faces[f].constant;
  }

  const tolerance = 1e-7 * diagonal(placed, vertexCount);
  const kept: number[] = [];

  for (let v = 0; v < vertexCount; v += 1) {
    const x = placed[v * 3];
    const y = placed[v * 3 + 1];
    const z = placed[v * 3 + 2];

    for (let f = 0; f < faces.length; f += 1) {
      const outside =
        x * planes[f * 4] +
        y * planes[f * 4 + 1] +
        z * planes[f * 4 + 2] -
        planes[f * 4 + 3];

      if (outside > -tolerance) {
        kept.push(v);
        break;
      }
    }

    if (kept.length > CANDIDATE_HULL.EXACT_HULL_MAX_VERTICES) break;
  }

  if (kept.length > CANDIDATE_HULL.EXACT_HULL_MAX_VERTICES) {
    return hullOf(
      placed,
      extremeVertices(placed, vertexCount, CANDIDATE_HULL.FINE_DIRECTIONS),
    );
  }

  return hullOf(
    placed,
    [...new Set([...first, ...kept])].sort((a, b) => a - b),
  );
}

/** Convex hull of some vertices; null when they have no volume */
function hullOf(placed: Float64Array, vertices: number[]): ConvexHull | null {
  if (vertices.length < 4) return null;

  const points = vertices.map(
    (v) =>
      new THREE.Vector3(placed[v * 3], placed[v * 3 + 1], placed[v * 3 + 2]),
  );

  try {
    const hull = new ConvexHull().setFromPoints(points);

    return hull.faces.length >= 4 ? hull : null;
  } catch {
    // Points on one plane or one line: no volume
    return null;
  }
}

/**
 * The vertex furthest in each of `count` directions spread evenly on the
 * sphere (Fibonacci, always the same), in increasing order, each once.
 */
function extremeVertices(
  placed: Float64Array,
  vertexCount: number,
  count: number,
): number[] {
  const directions = new Float64Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let d = 0; d < count; d += 1) {
    const z = 1 - (2 * (d + 0.5)) / count;
    const r = Math.sqrt(1 - z * z);

    directions[d * 3] = r * Math.cos(golden * d);
    directions[d * 3 + 1] = r * Math.sin(golden * d);
    directions[d * 3 + 2] = z;
  }

  const best = new Float64Array(count).fill(-Infinity);
  const extreme = new Int32Array(count);

  for (let v = 0; v < vertexCount; v += 1) {
    const x = placed[v * 3];
    const y = placed[v * 3 + 1];
    const z = placed[v * 3 + 2];

    for (let d = 0; d < count; d += 1) {
      const value =
        x * directions[d * 3] +
        y * directions[d * 3 + 1] +
        z * directions[d * 3 + 2];

      if (value > best[d]) {
        best[d] = value;
        extreme[d] = v;
      }
    }
  }

  return [...new Set(extreme)].sort((a, b) => a - b);
}

/** Diagonal of the bounding box of the vertices, in mm */
function diagonal(placed: Float64Array, vertexCount: number): number {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];

  for (let v = 0; v < vertexCount; v += 1) {
    for (let axis = 0; axis < 3; axis += 1) {
      const value = placed[v * 3 + axis];

      if (value < min[axis]) min[axis] = value;
      if (value > max[axis]) max[axis] = value;
    }
  }

  return Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
}

/**
 * Smallest turn that brings `down` to −Z; the top (+Z) is brought down by
 * a half turn around the X axis of the plate.
 */
export function turnDown(down: Vec3): Turn {
  const from = new THREE.Vector3(...normalized(down));
  const target = new THREE.Vector3(...DOWN);

  if (from.dot(target) > 1 - 1e-12) return { ...NO_TURN };
  if (from.dot(target) < -1 + 1e-12) return { x: 1, y: 0, z: 0, w: 0 };

  const q = new THREE.Quaternion().setFromUnitVectors(from, target);

  return { x: q.x, y: q.y, z: q.z, w: q.w };
}

/** Angle of a turn, in degrees (0 to 180) */
export function turnAngle(turn: Turn): number {
  return 2 * Math.acos(Math.min(1, Math.abs(turn.w))) * DEGREES;
}

/**
 * Measures and score of the object turned by `turn` (around its center),
 * with the functions of the analysis. buffer: optional array of the size
 * of mesh.placed, reused between the candidates.
 */
export function measureOrientation(
  mesh: CurrentMesh,
  turn: Turn,
  buildVolume: BuildVolume | null,
  buffer?: Float64Array,
  holes: RoundHole[] = [],
): OrientationMeasure {
  const { corners, vertexCount } = mesh;
  const m = new THREE.Matrix4().makeRotationFromQuaternion(
    new THREE.Quaternion(turn.x, turn.y, turn.z, turn.w),
  ).elements;
  const placed =
    buffer && buffer.length === vertexCount * 3
      ? buffer
      : new Float64Array(vertexCount * 3);
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];

  // Column-major matrix: elements[column * 4 + row]
  for (let v = 0; v < vertexCount; v += 1) {
    const x = mesh.placed[v * 3];
    const y = mesh.placed[v * 3 + 1];
    const z = mesh.placed[v * 3 + 2];
    const px = m[0] * x + m[4] * y + m[8] * z;
    const py = m[1] * x + m[5] * y + m[9] * z;
    const pz = m[2] * x + m[6] * y + m[10] * z;

    placed[v * 3] = px;
    placed[v * 3 + 1] = py;
    placed[v * 3 + 2] = pz;

    if (px < min[0]) min[0] = px;
    if (px > max[0]) max[0] = px;
    if (py < min[1]) min[1] = py;
    if (py > max[1]) max[1] = py;
    if (pz < min[2]) min[2] = pz;
    if (pz > max[2]) max[2] = pz;
  }

  const width = max[0] - min[0];
  const depth = max[1] - min[1];
  const height = max[2] - min[2];
  const { x, y, z } = mesh.centerOfGravity;
  const centerOfGravity = {
    x: m[0] * x + m[4] * y + m[8] * z,
    y: m[1] * x + m[5] * y + m[9] * z,
    z: m[2] * x + m[6] * y + m[10] * z,
  };
  const stability = analyzeStability(
    placed,
    corners,
    min[2],
    height,
    centerOfGravity,
  );
  const angles = downAngles(placed, corners, min[2]);
  const overhangs = analyzeOverhangs(angles, mesh.surfaceArea);
  const surface = surfaceMeasure(
    placed,
    corners,
    min[2],
    max[2],
    angles.angles,
    angles.areas,
    mesh.surfaceArea,
    verticalHoleShare(holes, turn),
  );
  const fits = buildVolume
    ? !(
        width > buildVolume.x ||
        depth > buildVolume.y ||
        height > buildVolume.z
      )
    : null;
  const supportsNeeded =
    overhangs.maxAngle > ORIENTATION_SCORE.SUPPORTS_ANGLE_DEG;

  return {
    score: orientationScore(
      supportsNeeded,
      overhangs.percentage,
      stability.riskScore,
      height,
      Math.max(width, depth, height),
      surface.score,
    ),
    supportsNeeded,
    maxAngle: overhangs.maxAngle,
    overhangPercentage: overhangs.percentage,
    riskScore: stability.riskScore,
    width,
    depth,
    height,
    fits,
    surface,
  };
}

/**
 * Surface Score Q of the object turned (AI_ENGINE_SPEC.md 1.3.0, Q11 A):
 * placed, the vertices turned; angles and areas, of downAngles; each area
 * is a share of the surface, in %:
 * C = contact % × 0.5 (at most 15), E = stairs % × 0.25 (at most 8),
 * B = 4 × (1 − bottom % ÷ 15), U = 2 × (1 − top % ÷ 15) (at least 0),
 * R = 5 × share of the walls of the round holes that are not vertical;
 * Q = C + E + B + U + R, 0 to 34: a missing flat face costs points, so
 * that no score goes above 100 and the comparison stays exact.
 */
export function surfaceMeasure(
  placed: Float64Array,
  corners: Uint32Array,
  lowestZ: number,
  highestZ: number,
  angles: Float64Array,
  areas: Float64Array,
  surfaceArea: number,
  verticalHoles: number | null,
): SurfaceMeasure {
  const plate = lowestZ + CONTACT_TOLERANCE_MM;
  const top = highestZ - SURFACE_SCORE.TOP_BAND_MM;
  const flatSin = Math.sin(SURFACE_SCORE.FLAT_DEG / DEGREES);
  const stairLow = Math.sin(SURFACE_SCORE.STAIR_MIN_DEG / DEGREES);
  const stairHigh = Math.sin(SURFACE_SCORE.STAIR_MAX_DEG / DEGREES);
  let contactArea = 0;
  let stairArea = 0;
  let bottomArea = 0;
  let topArea = 0;

  for (let t = 0; t < angles.length; t += 1) {
    const area = areas[t];

    if (!(area > 0)) continue;

    if (angles[t] > SURFACE_SCORE.CONTACT_ANGLE_DEG) {
      contactArea += area;
      continue;
    }

    const a = corners[t * 3] * 3;
    const b = corners[t * 3 + 1] * 3;
    const c = corners[t * 3 + 2] * 3;
    const ux = placed[b] - placed[a];
    const uy = placed[b + 1] - placed[a + 1];
    const uz = placed[b + 2] - placed[a + 2];
    const vx = placed[c] - placed[a];
    const vy = placed[c + 1] - placed[a + 1];
    const vz = placed[c + 2] - placed[a + 2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    // Sine of the angle between the face and the horizontal
    const tilt = Math.sqrt(nx * nx + ny * ny) / (2 * area);
    const za = placed[a + 2];
    const zb = placed[b + 2];
    const zc = placed[c + 2];

    if (nz < 0) {
      if (za <= plate && zb <= plate && zc <= plate && tilt <= flatSin) {
        bottomArea += area;
      }
      continue;
    }

    if (nz <= 0) continue;

    if (tilt <= flatSin) {
      if (za >= top && zb >= top && zc >= top) topArea += area;
    } else if (tilt >= stairLow && tilt <= stairHigh) {
      stairArea += area;
    }
  }

  const share = (area: number): number =>
    surfaceArea > 0 ? (area / surfaceArea) * 100 : 0;
  const score =
    Math.min(
      SURFACE_SCORE.CONTACT_MAX,
      share(contactArea) * SURFACE_SCORE.CONTACT_FACTOR,
    ) +
    Math.min(
      SURFACE_SCORE.STAIR_MAX,
      share(stairArea) * SURFACE_SCORE.STAIR_FACTOR,
    ) +
    SURFACE_SCORE.BOTTOM_MAX *
      Math.max(0, 1 - share(bottomArea) / SURFACE_SCORE.BOTTOM_FULL_SHARE) +
    SURFACE_SCORE.TOP_MAX *
      Math.max(0, 1 - share(topArea) / SURFACE_SCORE.TOP_FULL_SHARE) +
    (verticalHoles === null ? 0 : (1 - verticalHoles) * ROUND_HOLES.BONUS);

  return {
    contactArea,
    stairArea,
    bottomArea,
    topArea,
    verticalHoles,
    score,
  };
}

/**
 * Share of the area of the walls of the holes whose axis is vertical
 * (within 5 degrees) after the turn; null without a hole.
 */
export function verticalHoleShare(
  holes: RoundHole[],
  turn: Turn,
): number | null {
  const total = holes.reduce((sum, hole) => sum + hole.area, 0);

  if (!(total > 0)) return null;

  const q = new THREE.Quaternion(turn.x, turn.y, turn.z, turn.w);
  const cos = Math.cos(ROUND_HOLES.VERTICAL_DEG / DEGREES);
  let vertical = 0;

  for (const hole of holes) {
    const axis = new THREE.Vector3(...hole.axis).normalize().applyQuaternion(q);

    if (Math.abs(axis.z) >= cos) vertical += hole.area;
  }

  return vertical / total;
}

/**
 * Round holes of the object as placed now (AI_ENGINE_SPEC.md 1.3.0, Round
 * Holes), for the axes given (the directions of the candidates): for each
 * axis d, the faces parallel to d (|n · d| ≤ sin 2 degrees) joined by
 * their edges; a group of at least 8 faces is a hole when its faces lie on
 * one circle around d, turned towards its center (a wall of a hole, not
 * of a pin), radius 0.5 to 50 mm, error at most 5 % of the radius, around
 * at least 300 degrees of the axis.
 */
export function findRoundHoles(
  placed: Float64Array,
  corners: Uint32Array,
  axes: Vec3[],
): RoundHole[] {
  const triangleCount = corners.length / 3;
  const normals = new Float64Array(triangleCount * 3);
  const centers = new Float64Array(triangleCount * 3);
  const areas = new Float64Array(triangleCount);

  for (let t = 0; t < triangleCount; t += 1) {
    const a = corners[t * 3] * 3;
    const b = corners[t * 3 + 1] * 3;
    const c = corners[t * 3 + 2] * 3;
    const ux = placed[b] - placed[a];
    const uy = placed[b + 1] - placed[a + 1];
    const uz = placed[b + 2] - placed[a + 2];
    const vx = placed[c] - placed[a];
    const vy = placed[c + 1] - placed[a + 1];
    const vz = placed[c + 2] - placed[a + 2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const length = Math.sqrt(nx * nx + ny * ny + nz * nz);

    areas[t] = length / 2;

    if (length > 0) {
      normals[t * 3] = nx / length;
      normals[t * 3 + 1] = ny / length;
      normals[t * 3 + 2] = nz / length;
    }

    for (let axis = 0; axis < 3; axis += 1) {
      centers[t * 3 + axis] =
        (placed[a + axis] + placed[b + axis] + placed[c + axis]) / 3;
    }
  }

  const neighbors = edgeNeighbors(corners);
  const wallSin = Math.sin(ROUND_HOLES.WALL_ANGLE_DEG / DEGREES);
  const sameCos = Math.cos(ORIENTATION_CANDIDATES.SAME_DIRECTION_DEG / DEGREES);
  const tried: Vec3[] = [];
  const holes: RoundHole[] = [];
  const wall = new Uint8Array(triangleCount);
  const seen = new Uint8Array(triangleCount);

  for (const raw of axes) {
    const d = normalized(raw);

    if (tried.some((axis) => Math.abs(dot(axis, d)) >= sameCos)) continue;

    tried.push(d);

    for (let t = 0; t < triangleCount; t += 1) {
      wall[t] =
        areas[t] > 0 &&
        Math.abs(
          normals[t * 3] * d[0] +
            normals[t * 3 + 1] * d[1] +
            normals[t * 3 + 2] * d[2],
        ) <= wallSin
          ? 1
          : 0;
    }

    seen.fill(0);

    const [u, v] = planeBasis(d);

    for (let start = 0; start < triangleCount; start += 1) {
      if (!wall[start] || seen[start]) continue;

      const group: number[] = [];
      const stack = [start];

      seen[start] = 1;

      while (stack.length > 0) {
        const t = stack.pop() as number;

        group.push(t);

        for (let k = 0; k < 3; k += 1) {
          const n = neighbors[t * 3 + k];

          if (n >= 0 && wall[n] && !seen[n]) {
            seen[n] = 1;
            stack.push(n);
          }
        }
      }

      const hole = roundHole(group, normals, centers, areas, u, v);

      if (hole) holes.push({ axis: d, ...hole });
    }
  }

  return holes;
}

/** Circle of the faces of a group around the axis; null: not a hole */
function roundHole(
  group: number[],
  normals: Float64Array,
  centers: Float64Array,
  areas: Float64Array,
  u: Vec3,
  v: Vec3,
): { radius: number; area: number } | null {
  if (group.length < ROUND_HOLES.MIN_FACES) return null;

  const points = group.map((t) => {
    const n = [normals[t * 3], normals[t * 3 + 1], normals[t * 3 + 2]] as Vec3;
    const c = [centers[t * 3], centers[t * 3 + 1], centers[t * 3 + 2]] as Vec3;
    const mx = dot(n, u);
    const my = dot(n, v);
    const m = Math.hypot(mx, my) || 1;

    return {
      px: dot(c, u),
      py: dot(c, v),
      mx: mx / m,
      my: my / m,
      w: areas[t],
    };
  });

  // Least squares: p + r m = center, unknowns cx, cy, r
  let w = 0;
  let smx = 0;
  let smy = 0;
  let spx = 0;
  let spy = 0;
  let smp = 0;

  for (const p of points) {
    w += p.w;
    smx += p.w * p.mx;
    smy += p.w * p.my;
    spx += p.w * p.px;
    spy += p.w * p.py;
    smp += p.w * (p.mx * p.px + p.my * p.py);
  }

  if (!(w > 0)) return null;

  // [[w, 0, -smx], [0, w, -smy], [-smx, -smy, w]] · [cx, cy, r] = [spx, spy, -smp]
  const radius = solveRadius(w, smx, smy, spx, spy, smp);

  if (!Number.isFinite(radius)) return null;

  const cx = (spx + smx * radius) / w;
  const cy = (spy + smy * radius) / w;

  if (
    radius < ROUND_HOLES.MIN_RADIUS_MM ||
    radius > ROUND_HOLES.MAX_RADIUS_MM
  ) {
    return null;
  }

  const angles: number[] = [];
  const maxError = ROUND_HOLES.MAX_ERROR_SHARE * radius;
  let area = 0;

  for (const p of points) {
    // Each face on the circle, its normal towards the center
    const ex = p.px + radius * p.mx - cx;
    const ey = p.py + radius * p.my - cy;

    if (Math.hypot(ex, ey) > maxError) return null;

    angles.push(Math.atan2(-p.my, -p.mx));
    area += p.w;
  }

  angles.sort((a, b) => a - b);

  let gap = angles[0] + 2 * Math.PI - angles[angles.length - 1];

  for (let i = 1; i < angles.length; i += 1) {
    gap = Math.max(gap, angles[i] - angles[i - 1]);
  }

  if (2 * Math.PI - gap < ROUND_HOLES.MIN_TURN_DEG / DEGREES) return null;

  return { radius, area };
}

/** r of the least squares of roundHole (Cramer's rule) */
function solveRadius(
  w: number,
  smx: number,
  smy: number,
  spx: number,
  spy: number,
  smp: number,
): number {
  // Eliminating cx = (spx + smx r) / w and cy = (spy + smy r) / w from the
  // third equation: -smx cx - smy cy + w r = -smp
  const denominator = w - (smx * smx + smy * smy) / w;

  if (!(Math.abs(denominator) > 1e-12 * w)) return NaN;

  return (-smp + (smx * spx + smy * spy) / w) / denominator;
}

/** Two unit directions perpendicular to d and to each other */
function planeBasis(d: Vec3): [Vec3, Vec3] {
  const helper: Vec3 = Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const u = normalized(cross(helper, d));

  return [u, cross(d, u)];
}

/**
 * For each triangle, the triangle across each of its 3 edges (−1 when the
 * edge has not exactly 2 triangles).
 */
function edgeNeighbors(corners: Uint32Array): Int32Array {
  const triangleCount = corners.length / 3;
  const neighbors = new Int32Array(triangleCount * 3).fill(-1);
  const edges = new Map<number, number[]>();
  let vertexCount = 0;

  for (let i = 0; i < corners.length; i += 1) {
    vertexCount = Math.max(vertexCount, corners[i] + 1);
  }

  for (let t = 0; t < triangleCount; t += 1) {
    for (let k = 0; k < 3; k += 1) {
      const a = corners[t * 3 + k];
      const b = corners[t * 3 + ((k + 1) % 3)];
      const key = Math.min(a, b) * vertexCount + Math.max(a, b);
      const list = edges.get(key);

      if (list) list.push(t * 3 + k);
      else edges.set(key, [t * 3 + k]);
    }
  }

  for (const list of edges.values()) {
    if (list.length !== 2) continue;

    const [first, second] = list;

    neighbors[first] = Math.floor(second / 3);
    neighbors[second] = Math.floor(first / 3);
  }

  return neighbors;
}

/**
 * Orientation Score (AI_ENGINE_SPEC.md 1.1.0, 1.3.0): 100 − S − T − H − Q,
 * rounded to the nearest whole number, 0 to 100.
 * S = 30 when the supports would be enabled, + overhang % × 2 (at most 30);
 * T = risk × 0.3 (at most 30); H = height ÷ largest dimension × 10 (at
 * most 10).
 */
export function orientationScore(
  supportsNeeded: boolean,
  overhangPercentage: number,
  riskScore: number,
  height: number,
  largestDimension: number,
  surfaceScore = 0,
): number {
  const s =
    (supportsNeeded ? ORIENTATION_SCORE.SUPPORTS_PENALTY : 0) +
    Math.min(
      ORIENTATION_SCORE.OVERHANG_MAX,
      overhangPercentage * ORIENTATION_SCORE.OVERHANG_FACTOR,
    );
  const t = Math.min(
    ORIENTATION_SCORE.RISK_MAX,
    riskScore * ORIENTATION_SCORE.RISK_FACTOR,
  );
  const h =
    largestDimension > 0
      ? Math.min(
          ORIENTATION_SCORE.HEIGHT_MAX,
          (height / largestDimension) * ORIENTATION_SCORE.HEIGHT_FACTOR,
        )
      : 0;
  const score = Math.round(ORIENTATION_SCORE.MAX - s - t - h - surfaceScore);

  return Math.min(ORIENTATION_SCORE.MAX, Math.max(0, score)) + 0;
}

/**
 * Reliability Rules: a candidate is never chosen when its center of
 * gravity is outside its contact hull (risk 100), when it does not fit in
 * the build volume, or when its risk is above 60 while the current one is
 * not.
 */
export function isExcluded(
  candidate: OrientationMeasure,
  current: OrientationMeasure,
): boolean {
  return (
    candidate.riskScore >= RELIABILITY.EXCLUDED_RISK ||
    candidate.fits === false ||
    (candidate.riskScore > RELIABILITY.MAX_RISK &&
      current.riskScore <= RELIABILITY.MAX_RISK)
  );
}

/**
 * Search of the best orientation of the object as placed now. The best
 * candidate is kept only with at least 5 points more than the current
 * orientation; equal scores: the smallest turn, then the order of the
 * candidates.
 */
export function searchOrientation(
  mesh: CurrentMesh,
  buildVolume: BuildVolume | null,
): OrientationSearch {
  const candidates = orientationCandidates(mesh.placed, mesh.vertexCount);
  const buffer = new Float64Array(mesh.vertexCount * 3);
  const mechanical =
    mesh.category != null &&
    (ROUND_HOLES.CATEGORIES as readonly string[]).includes(mesh.category);
  const holes = mechanical
    ? findRoundHoles(
        mesh.placed,
        mesh.corners,
        candidates.map((candidate) => candidate.down),
      )
    : [];
  const before = measureOrientation(mesh, NO_TURN, buildVolume, buffer, holes);
  let best: {
    candidate: OrientationCandidate;
    measure: OrientationMeasure;
  } | null = null;

  for (const candidate of candidates) {
    if (candidate.source === "current") continue;

    const measure = measureOrientation(
      mesh,
      candidate.turn,
      buildVolume,
      buffer,
      holes,
    );

    if (isExcluded(measure, before)) continue;

    if (
      !best ||
      measure.score > best.measure.score ||
      (measure.score === best.measure.score &&
        candidate.angle < best.candidate.angle - SAME_ANGLE_DEG)
    ) {
      best = { candidate, measure };
    }
  }

  const applied =
    best !== null && best.measure.score >= before.score + RELIABILITY.MIN_GAIN
      ? best
      : null;
  const after = applied ? applied.measure : before;

  return {
    turn: applied ? applied.candidate.turn : null,
    angle: applied ? applied.candidate.angle : 0,
    before,
    after,
    optimization: optimizationResult(before, after),
    measured: candidates.length,
  };
}

/**
 * Optimization Result Schema (DATA_SCHEMA.md 3.13.0, Optimization Result
 * Rules): orientationScore of the orientation kept; supportReduction =
 * fall of the area beyond 45 degrees, in % of the area before, rounded
 * (0 when there was none; below 0 when it grows); timeReduction and
 * materialReduction 0 (not measured before Phase 12).
 */
export function optimizationResult(
  before: OrientationMeasure,
  after: OrientationMeasure,
): OptimizationResult {
  const supportReduction =
    before.overhangPercentage > 0
      ? Math.round(
          ((before.overhangPercentage - after.overhangPercentage) /
            before.overhangPercentage) *
            100,
        ) + 0
      : 0;

  return {
    orientationScore: after.score,
    supportReduction,
    timeReduction: 0,
    materialReduction: 0,
  };
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function normalized(v: Vec3): Vec3 {
  const length = Math.hypot(v[0], v[1], v[2]);

  return length > 0 ? [v[0] / length, v[1] / length, v[2] / length] : v;
}
