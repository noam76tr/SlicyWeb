/**
 * SlicyWeb
 * Support Zone Analyzer
 *
 * The zones of the object that need a support (Phase 19, subject 3,
 * lot 182; decision 187 of Noam, answers to lot 180, Q6 A with its
 * precision on the islands, Q10 A; SUPPORT_GENERATION_SPEC.md, Support
 * Zones):
 * - a steep triangle faces down beyond 60 degrees from the vertical (the
 *   threshold that turns the supports on, SUPPORT_THRESHOLDS), not on the
 *   plate (downAngles);
 * - an island is the lowest point of a part that rests on nothing: a
 *   group of vertices at the same height (a plateau: one vertex, or a
 *   flat face), above the plate, with no lower neighbor and at least one
 *   triangle facing down around it (a fingertip, a tip turned down, the
 *   flat bottom of a part in the air). Its triangles facing down are part
 *   of the zone, whatever their angle;
 * - a zone: steep triangles and triangles of islands joined by their
 *   edges. Its key is its smallest triangle (the same object, turned and
 *   scaled the same way, gives the same zones and keys);
 * - chosen by SlicyWeb (selected): every zone with an island, whatever
 *   its size (Q6 precision: the thresholds below never apply to it); the
 *   other zones from 4 mm², except a short bridge: a zone flat beyond
 *   80 degrees held by at least two separate walls under its edges
 *   (analyzeBridges) closer than 10 mm;
 * - onPart: a ray sent down from the zone meets the object itself (a
 *   support would stand on the object, Q10 A).
 *
 * Not part of the analysis stored (DATA_SCHEMA.md): the zones are found
 * again with the analysis, like the red triangles; only their summary
 * (summarizeSupportZones) is stored.
 *
 * Pure functions, no state, deterministic. Runs in the Web Worker of the
 * analysis (no Electron, KI-024).
 *
 * Domain: Analysis.
 *
 * Based on:
 * - SUPPORT_GENERATION_SPEC.md (Support Zones)
 * - DATA_SCHEMA.md 3.31.0 (Analysis: supportZones)
 * - DECISIONS.md (ADR-049)
 */

import * as THREE from "three";

import { SUPPORT_THRESHOLDS } from "../constants/RecommendationConstants";

import type { EdgeTable } from "./MeshValidator";
import {
  FLAT_LIMIT_DEG,
  goesDown,
  separateSupports,
  supportDistance,
  UnionFind,
  type DownAngles,
  type PlacedBVH,
} from "./PrintabilityAnalyzer";
import { CONTACT_TOLERANCE_MM } from "./StabilityAnalyzer";

import type { SupportZone, SupportZoneSummary } from "../types/Analysis";

export type { SupportZone };

/**
 * Beyond this angle from the vertical a triangle needs a support (Q6 A):
 * the threshold that turns the supports on (RECOMMENDATION_RULES.md)
 */
export const SUPPORT_ANGLE_DEG = SUPPORT_THRESHOLDS.OVERHANG_ANGLE;

/** A zone smaller than this is left without support (mm², Q6 A) */
export const MIN_ZONE_AREA_MM2 = 4;

/** A bridge shorter than this is left without support (mm, Q6 A) */
export const MIN_BRIDGE_SPAN_MM = 10;

/** Two vertices closer than this in height are at the same height (mm) */
const SAME_HEIGHT_MM = 1e-4;

/** Rounding of the angles (as PrintabilityAnalyzer) */
const ANGLE_TOLERANCE_DEG = 1e-6;

/** Rays sent down from one zone, at most (its largest triangles) */
const RAYS_PER_ZONE = 16;

/** Rays of one object, at most; a zone beyond them is said onPart */
const MAX_RAYS = 8192;

/** Start of a ray under its triangle, so it does not meet it (mm) */
const RAY_START_MM = 0.05;

/**
 * placed, corners, vertexCount: the welded object as placed (MeshAnalyzer);
 * down: downAngles; edges: buildEdgeTable; lowestZ: level of the plate;
 * placedBVH: buildPlacedBVH.
 */
export function analyzeSupportZones(
  placed: Float64Array,
  corners: Uint32Array,
  vertexCount: number,
  down: DownAngles,
  edges: EdgeTable,
  lowestZ: number,
  placedBVH: PlacedBVH,
): SupportZone[] {
  const { angles, areas } = down;
  const triangleCount = angles.length;
  const steepLimit = SUPPORT_ANGLE_DEG + ANGLE_TOLERANCE_DEG;

  // 1. Islands: plateaus of vertices with no lower neighbor, above the plate
  const plateaus = new UnionFind(vertexCount);
  const z = (vertex: number): number => placed[vertex * 3 + 2];

  for (let s = 0; s < corners.length; s += 1) {
    const p = corners[s];
    const q = corners[s - (s % 3) + ((s + 1) % 3)];

    if (Math.abs(z(p) - z(q)) <= SAME_HEIGHT_MM) {
      plateaus.union(p, q);
    }
  }

  const hasLower = new Uint8Array(vertexCount);

  for (let s = 0; s < corners.length; s += 1) {
    const p = corners[s];
    const q = corners[s - (s % 3) + ((s + 1) % 3)];

    if (z(q) < z(p) - SAME_HEIGHT_MM) {
      hasLower[plateaus.find(p)] = 1;
    } else if (z(p) < z(q) - SAME_HEIGHT_MM) {
      hasLower[plateaus.find(q)] = 1;
    }
  }

  const plate = lowestZ + CONTACT_TOLERANCE_MM;
  // Plateau of the island of each triangle facing down, or -1
  const islandOf = new Int32Array(triangleCount).fill(-1);

  for (let t = 0; t < triangleCount; t += 1) {
    if (angles[t] < 0) continue;

    for (let k = 0; k < 3; k += 1) {
      const vertex = corners[t * 3 + k];
      const root = plateaus.find(vertex);

      if (!hasLower[root] && z(vertex) > plate) {
        islandOf[t] = root;
        break;
      }
    }
  }

  // 2. Zones: steep triangles and triangles of islands joined by edges
  const member = (t: number): boolean =>
    angles[t] > steepLimit || islandOf[t] >= 0;
  const zones = new UnionFind(triangleCount);
  const firstOnEdge = new Int32Array(edges.edgeCount).fill(-1);
  const firstOfIsland = new Map<number, number>();

  for (let t = 0; t < triangleCount; t += 1) {
    if (!member(t)) continue;

    for (let k = 0; k < 3; k += 1) {
      const edge = edges.edgeOf[t * 3 + k];

      if (edge < 0) continue;

      if (firstOnEdge[edge] < 0) {
        firstOnEdge[edge] = t;
      } else {
        zones.union(firstOnEdge[edge], t);
      }
    }

    // The triangles around one island are one zone, even when they
    // touch by a vertex only (the tip of a cone)
    if (islandOf[t] >= 0) {
      const first = firstOfIsland.get(islandOf[t]);

      if (first === undefined) {
        firstOfIsland.set(islandOf[t], t);
      } else {
        zones.union(first, t);
      }
    }
  }

  const byRoot = new Map<number, number[]>();

  for (let t = 0; t < triangleCount; t += 1) {
    if (!member(t)) continue;

    const root = zones.find(t);
    const list = byRoot.get(root);

    if (list) {
      list.push(t);
    } else {
      byRoot.set(root, [t]);
    }
  }

  // 3. Each zone: area, island, short bridge, chosen, on the object
  const inZone = new Int32Array(triangleCount).fill(-1);
  let slotsOfEdge: EdgeSlots | null = null;
  const result: SupportZone[] = [];
  let raysLeft = MAX_RAYS;

  // Roots are the smallest triangle of their zone (UnionFind keeps it)
  for (const root of [...byRoot.keys()].sort((a, b) => a - b)) {
    const triangles = byRoot.get(root) as number[];
    let area = 0;
    let island = false;
    let flat = true;

    for (const t of triangles) {
      inZone[t] = root;
      area += areas[t];
      island ||= islandOf[t] >= 0;
      flat &&= angles[t] > FLAT_LIMIT_DEG + ANGLE_TOLERANCE_DEG;
    }

    let shortBridge = false;

    if (!island && flat) {
      slotsOfEdge ??= edgeSlots(edges);
      shortBridge =
        bridgeSpan(placed, corners, edges, slotsOfEdge, triangles, inZone, root) <
        MIN_BRIDGE_SPAN_MM;
    }

    const selected = island || (area >= MIN_ZONE_AREA_MM2 && !shortBridge);
    const rays = Math.min(RAYS_PER_ZONE, triangles.length, raysLeft);

    raysLeft -= rays;

    result.push({
      key: root,
      triangles: Uint32Array.from(triangles),
      area,
      island,
      selected,
      onPart:
        rays < Math.min(RAYS_PER_ZONE, triangles.length) ||
        meetsObject(placed, corners, areas, triangles, rays, placedBVH),
    });
  }

  return result;
}

/** Slots of each edge (edges.edgeOf read the other way) */
interface EdgeSlots {
  start: Int32Array;
  slots: Int32Array;
}

function edgeSlots(edges: EdgeTable): EdgeSlots {
  const start = new Int32Array(edges.edgeCount + 1);

  for (const edge of edges.edgeOf) {
    if (edge >= 0) start[edge + 1] += 1;
  }

  for (let e = 0; e < edges.edgeCount; e += 1) {
    start[e + 1] += start[e];
  }

  const next = start.slice(0, edges.edgeCount);
  const slots = new Int32Array(start[edges.edgeCount]);

  edges.edgeOf.forEach((edge, slot) => {
    if (edge >= 0) {
      slots[next[edge]] = slot;
      next[edge] += 1;
    }
  });

  return { start, slots };
}

/**
 * Span of a flat zone held by walls (analyzeBridges): the shortest
 * distance between two separate walls under its edges; Infinity with
 * fewer than two walls (not a bridge).
 */
function bridgeSpan(
  placed: Float64Array,
  corners: Uint32Array,
  edges: EdgeTable,
  { start, slots }: EdgeSlots,
  triangles: number[],
  inZone: Int32Array,
  root: number,
): number {
  // Slots of the zone by edge: an edge met once is on its border
  const borderEdges = new Map<number, number>();

  for (const t of triangles) {
    for (let k = 0; k < 3; k += 1) {
      const edge = edges.edgeOf[t * 3 + k];

      if (edge < 0) continue;

      if (borderEdges.has(edge)) {
        borderEdges.delete(edge);
      } else {
        borderEdges.set(edge, t * 3 + k);
      }
    }
  }

  if (borderEdges.size === 0) return Infinity;

  // The triangle across each border edge, outside the zone
  const supports: number[] = [];

  for (const edge of [...borderEdges.keys()].sort((a, b) => a - b)) {
    for (let i = start[edge]; i < start[edge + 1]; i += 1) {
      const s = slots[i];
      const t = (s - (s % 3)) / 3;

      if (inZone[t] === root) continue;

      const p = corners[s];
      const q = corners[s - (s % 3) + ((s + 1) % 3)];
      const r = corners[s - (s % 3) + ((s + 2) % 3)];

      if (goesDown(placed, p, q, r)) {
        supports.push(p, q);
      }
    }
  }

  const groups = separateSupports(supports);

  if (groups.length < 2) return Infinity;

  let span = Infinity;

  for (let i = 0; i < groups.length; i += 1) {
    for (let j = i + 1; j < groups.length; j += 1) {
      span = supportDistance(placed, groups[i], groups[j], span);
    }
  }

  return span;
}

/**
 * A ray sent down from the center of one of the largest triangles of the
 * zone meets the object
 */
function meetsObject(
  placed: Float64Array,
  corners: Uint32Array,
  areas: Float64Array,
  triangles: number[],
  rays: number,
  { bvh }: PlacedBVH,
): boolean {
  const largest = [...triangles]
    .sort((a, b) => areas[b] - areas[a] || a - b)
    .slice(0, rays);
  const ray = new THREE.Ray(
    new THREE.Vector3(),
    new THREE.Vector3(0, 0, -1),
  );

  for (const t of largest) {
    const a = corners[t * 3] * 3;
    const b = corners[t * 3 + 1] * 3;
    const c = corners[t * 3 + 2] * 3;

    ray.origin.set(
      (placed[a] + placed[b] + placed[c]) / 3,
      (placed[a + 1] + placed[b + 1] + placed[c + 1]) / 3,
      (placed[a + 2] + placed[b + 2] + placed[c + 2]) / 3 - RAY_START_MM,
    );

    if (bvh.raycastFirst(ray, THREE.DoubleSide)) {
      return true;
    }
  }

  return false;
}

/**
 * Zones of a sunk object: its triangles in the object as imported
 * (source: MeshCut; -1 = face of the cut, dropped); a zone left without
 * triangle is dropped, the key is the smallest triangle again.
 */
export function mapSupportZones(
  zones: SupportZone[],
  source: Int32Array,
): SupportZone[] {
  return zones
    .map((zone) => {
      const triangles = Uint32Array.from(
        new Set(
          Array.from(zone.triangles)
            .map((t) => source[t])
            .filter((t) => t >= 0),
        ),
      ).sort();

      return { ...zone, triangles, key: triangles[0] ?? -1 };
    })
    .filter((zone) => zone.triangles.length > 0)
    .sort((a, b) => a.key - b.key);
}

/** Summary of the zones chosen by SlicyWeb, stored with the analysis */
export function summarizeSupportZones(
  zones: SupportZone[],
): SupportZoneSummary {
  const chosen = zones.filter((zone) => zone.selected);

  return {
    count: chosen.length,
    area: chosen.reduce((sum, zone) => sum + zone.area, 0),
    islands: chosen.filter((zone) => zone.island).length,
  };
}
