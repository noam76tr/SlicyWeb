/**
 * SlicyWeb
 * Support Zone Analyzer tests (Phase 19, subject 3, lot 182)
 *
 * Zones beyond 60 degrees, islands always supported whatever their size
 * (decision 187, Q6 precision), small zones and short bridges left
 * without support, support standing on the object (Q10 A), zones of a
 * sunk object in the object as imported.
 *
 * Based on:
 * - TEST_PLAN.md (Support Zones, lot 182)
 * - SUPPORT_GENERATION_SPEC.md (Support Zones)
 */

import { describe, expect, it } from "vitest";

import { analyzeModel } from "../../../src/model_analysis/ModelAnalyzer";
import {
  MIN_ZONE_AREA_MM2,
  summarizeSupportZones,
} from "../../../src/model_analysis/SupportZoneAnalyzer";

import {
  box,
  centered,
  type Vec,
} from "../classification_engine/testModels";

const IDENTITY = {
  rotation: { x: 0, y: 0, z: 0 },
  scale: { x: 1, y: 1, z: 1 },
};

const scaled = (factor: number) => ({
  rotation: { x: 0, y: 0, z: 0 },
  scale: { x: factor, y: factor, z: factor },
});

/** Octahedron of radius r around c, faces outwards */
function octahedron([cx, cy, cz]: Vec, r: number): number[] {
  const top: Vec = [cx, cy, cz + r];
  const bottom: Vec = [cx, cy, cz - r];
  const ring: Vec[] = [
    [cx + r, cy, cz],
    [cx, cy + r, cz],
    [cx - r, cy, cz],
    [cx, cy - r, cz],
  ];
  const triangles: number[] = [];

  for (let i = 0; i < 4; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % 4];

    triangles.push(...a, ...b, ...top, ...b, ...a, ...bottom);
  }

  return triangles;
}

/**
 * Closed solid of cubes of 10 mm, drawn as seen from the front (top row
 * first, "#" = full), the same over `depth` cubes along Y; only the faces
 * between a full and an empty cube are kept (one closed mesh).
 */
function extruded(rows: string[], depth: number): number[] {
  const size = 10;
  const height = rows.length;
  const full = (i: number, j: number, k: number): boolean =>
    j >= 0 &&
    j < depth &&
    k >= 0 &&
    k < height &&
    i >= 0 &&
    i < rows[0].length &&
    rows[height - 1 - k][i] === "#";
  const neighbours: Vec[] = [
    [0, 0, -1],
    [0, 0, 1],
    [0, -1, 0],
    [0, 1, 0],
    [-1, 0, 0],
    [1, 0, 0],
  ];
  const triangles: number[] = [];

  for (let k = 0; k < height; k += 1) {
    for (let j = 0; j < depth; j += 1) {
      for (let i = 0; i < rows[0].length; i += 1) {
        if (!full(i, j, k)) continue;

        const cell = box(
          [i * size, j * size, k * size],
          [(i + 1) * size, (j + 1) * size, (k + 1) * size],
        );

        neighbours.forEach(([di, dj, dk], face) => {
          if (!full(i + di, j + dj, k + dk)) {
            triangles.push(...cell.slice(face * 18, face * 18 + 18));
          }
        });
      }
    }
  }

  return triangles;
}

describe("SupportZoneAnalyzer (lot 182, decision 187, Q6 A)", () => {
  it("cube of 20 mm: no zone, nothing to support", () => {
    const result = analyzeModel(centered(box([0, 0, 0], [20, 20, 20])), IDENTITY);

    expect(result.supportZones).toEqual([]);
    expect(result.supportZoneSummary).toEqual({ count: 0, area: 0, islands: 0 });
  });

  it("small island: a tip turned down under 4 mm² and under 60 degrees is always supported, on the object", () => {
    // A cube on the plate and, 9 mm above it, a small octahedron in the
    // air: its lowest point rests on nothing (a fingertip)
    const shape = [
      ...box([0, 0, 0], [20, 20, 20]),
      ...octahedron([10, 10, 30], 1),
    ];
    const result = analyzeModel(centered(shape), IDENTITY);

    // The 4 faces under the tip are at 35 degrees: not even red
    expect(result.overhangs.maxAngle).toBeLessThan(45);
    expect(result.supportZones).toHaveLength(1);

    const [zone] = result.supportZones;

    expect(zone.island).toBe(true);
    expect(zone.area).toBeLessThan(MIN_ZONE_AREA_MM2);
    expect(zone.area).toBeCloseTo(2 * Math.sqrt(3), 6);
    expect(zone.triangles).toHaveLength(4);
    expect(zone.selected).toBe(true);
    // Right above the cube: a support would stand on it
    expect(zone.onPart).toBe(true);
    expect(result.supportZoneSummary).toEqual({
      count: 1,
      area: expect.closeTo(2 * Math.sqrt(3), 6),
      islands: 1,
    });
  });

  it("an island beside the object: the support stands on the plate", () => {
    const shape = [
      ...box([0, 0, 0], [20, 20, 20]),
      ...octahedron([40, 10, 30], 1),
    ];
    const [zone] = analyzeModel(centered(shape), IDENTITY).supportZones;

    expect(zone.island).toBe(true);
    expect(zone.selected).toBe(true);
    expect(zone.onPart).toBe(false);
  });

  it("small ledge under 4 mm²: left without support (not an island: held by its wall)", () => {
    // Ledge of 10 x 10 mm turned into 1.5 x 1.5 mm by the scale
    const result = analyzeModel(
      centered(extruded(["##", "#."], 1)),
      scaled(0.15),
    );
    const [zone] = result.supportZones;

    expect(result.supportZones).toHaveLength(1);
    expect(zone.island).toBe(false);
    expect(zone.area).toBeCloseTo(2.25, 6);
    expect(zone.selected).toBe(false);
    expect(result.supportZoneSummary.count).toBe(0);
  });

  it("the same ledge at full size (100 mm²): supported, under it the plate", () => {
    const [zone] = analyzeModel(
      centered(extruded(["##", "#."], 1)),
      IDENTITY,
    ).supportZones;

    expect(zone.area).toBeCloseTo(100, 6);
    expect(zone.selected).toBe(true);
    expect(zone.onPart).toBe(false);
  });

  it("bridge of 5 mm between two pillars: left without support; of 10 mm: supported", () => {
    const shape = centered(extruded(["###", "#.#"], 2));
    const short = analyzeModel(shape, scaled(0.5)).supportZones;
    const long = analyzeModel(shape, IDENTITY).supportZones;

    expect(short).toHaveLength(1);
    expect(short[0].island).toBe(false);
    expect(short[0].selected).toBe(false);
    expect(long).toHaveLength(1);
    expect(long[0].selected).toBe(true);
  });

  it("the floor between two walls is not an island (it faces up)", () => {
    const result = analyzeModel(centered(extruded(["#.#", "###"], 1)), IDENTITY);

    expect(result.supportZones).toEqual([]);
  });

  it("the same object gives the same zones and keys", () => {
    const shape = centered([
      ...box([0, 0, 0], [20, 20, 20]),
      ...octahedron([10, 10, 30], 1),
    ]);
    const first = analyzeModel(shape, IDENTITY).supportZones;
    const second = analyzeModel(shape, IDENTITY).supportZones;

    expect(second).toEqual(first);
    expect(first[0].key).toBe(first[0].triangles[0]);
  });

  it("sunk object: the zones are given in the object as imported", () => {
    // Ledge sunk by 5 mm: the cut changes the triangles, the zone keeps
    // the triangles of the object as imported
    const shape = centered(extruded(["##", "#."], 1));
    const upright = analyzeModel(shape, IDENTITY).supportZones;
    const sunk = analyzeModel(shape, { ...IDENTITY, sinkDepth: 5 }).supportZones;

    expect(sunk).toHaveLength(1);
    expect(Array.from(sunk[0].triangles)).toEqual(
      Array.from(upright[0].triangles),
    );
  });

  it("summary: only the zones chosen, with their islands", () => {
    expect(
      summarizeSupportZones([
        { key: 0, triangles: Uint32Array.of(0), area: 2, island: true, selected: true, onPart: false },
        { key: 1, triangles: Uint32Array.of(1), area: 3, island: false, selected: false, onPart: false },
        { key: 2, triangles: Uint32Array.of(2), area: 10, island: false, selected: true, onPart: true },
      ]),
    ).toEqual({ count: 2, area: 12, islands: 1 });
  });
});
