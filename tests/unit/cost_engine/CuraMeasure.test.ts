/**
 * SlicyWeb
 * Cura Measure Tests
 *
 * Accuracy of the estimation against Cura (KI-032; ADR-046, Q14 and Q15
 * A; answers of Noam to lot 150, decision 158, Q6 A): the 3 models of
 * the measure (tests/fixtures/ki032/), with the settings that the export
 * wrote for Cura (BIQU B1, nozzle 0.4, PLA 1.24 g/cm³, Balanced:
 * layers of 0.2 mm, 3 walls, 5 top and 4 bottom layers, infill 15 %,
 * speeds 40, 80 and 100 mm/s, minimum layer time 5 s), against the time
 * and the weight that Cura 5.13.0 gave to Noam. The mean gap stays
 * within ±20 % on the time and on the weight, so that a change of the
 * estimation cannot lose the accuracy without a test failing.
 *
 * Based on:
 * - DECISIONS.md (ADR-037, ADR-046)
 * - DATA_SCHEMA.md (Print Estimation Rules)
 * - TEST_PLAN.md (Cost Engine Unit Tests)
 */

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { MaterialEstimator } from "../../../src/cost_engine/MaterialEstimator";
import { TimeEstimator } from "../../../src/cost_engine/TimeEstimator";
import { parseStl } from "../../../src/importer/StlParser";
import { analyzeFaceAreas } from "../../../src/model_analysis/GeometryAnalyzer";

const FOLDER = path.resolve(__dirname, "../../fixtures/ki032");

interface Measure {
  file: string;
  printTimeMinutes: number;
  weightGrams: number;
}

const CURA = JSON.parse(
  fs.readFileSync(path.join(FOLDER, "cura-5.13.0.json"), "utf8"),
) as { models: Measure[] };

/** Settings written for Cura by the export (lot 150) */
const SETTINGS = {
  nozzle: 0.4,
  layerHeight: 0.2,
  wallCount: 3,
  topLayers: 5,
  bottomLayers: 4,
  infillDensity: 15,
  outerWallSpeed: 40,
  innerWallSpeed: 80,
  infillSpeed: 100,
  minimumLayerTime: 5,
};

const PLA = { diameter: 1.75, density: 1.24 };

/** Time (s) and weight (g) estimated for one model of the measure */
function estimate(file: string): { time: number; weight: number } {
  const bytes = fs.readFileSync(path.join(FOLDER, file));
  const mesh = parseStl(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
  );
  // Placed on the plate: the lowest point at Z = 0
  const placed = Float64Array.from(mesh.positions);

  for (let i = 2; i < placed.length; i += 3) {
    placed[i] -= mesh.min[2];
  }

  const corners = Uint32Array.from(
    { length: mesh.triangleCount * 3 },
    (_, i) => i,
  );
  const materials = new MaterialEstimator();
  const volumes = materials.estimateVolumes({
    volume: mesh.volume,
    faceAreas: analyzeFaceAreas(placed, corners),
    ...SETTINGS,
  });
  const time = new TimeEstimator().estimate(volumes, {
    height: mesh.max[2] - mesh.min[2],
    ...SETTINGS,
  });

  return {
    time: time.printTime,
    weight: materials.filamentAmount(volumes.total, PLA).filamentWeight ?? 0,
  };
}

/** Mean of the absolute relative gaps */
function meanGap(gaps: number[]): number {
  return gaps.reduce((sum, gap) => sum + Math.abs(gap), 0) / gaps.length;
}

describe("Estimation against Cura (KI-032)", () => {
  const results = CURA.models.map((model) => ({
    model,
    ...estimate(model.file),
  }));
  const timeGaps = results.map(
    ({ model, time }) => time / (model.printTimeMinutes * 60) - 1,
  );
  const weightGaps = results.map(
    ({ model, weight }) => weight / model.weightGrams - 1,
  );

  it("reads the 3 models of the measure", () => {
    expect(results.map(({ model }) => model.file)).toEqual([
      "petit-cube-20.stl",
      "moyen-cylindre-40.stl",
      "grand-tube-80.stl",
    ]);
  });

  it("keeps the mean gap of the time within ±20 %", () => {
    expect(meanGap(timeGaps)).toBeLessThanOrEqual(0.2);
  });

  it("keeps the mean gap of the weight within ±20 %", () => {
    expect(meanGap(weightGaps)).toBeLessThanOrEqual(0.2);
  });

  it("gives the gaps measured in lot 151 (rounded to 1 %)", () => {
    expect(timeGaps.map((gap) => Math.round(gap * 100))).toEqual([-23, -4, 18]);
    expect(weightGaps.map((gap) => Math.round(gap * 100))).toEqual([7, 0, 1]);
  });
});
