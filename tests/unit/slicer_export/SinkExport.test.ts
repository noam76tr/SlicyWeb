/**
 * SlicyWeb
 * Sunk Object Export Tests
 *
 * Lot 139 (ADR-045, decision 148, Q16 to Q18 A): an object sunk under the
 * plate is cut at Z = 0 and the cut is closed before the export; the
 * slicer receives the printed part only, standing on the plate. The report
 * gives the depth cut from each object; a cut that cannot be closed stops
 * the export (EXP_018).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md (Sunk Objects)
 * - ERROR_CODES_SPEC.md (EXP_018)
 * - TEST_PLAN.md
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { strFromU8, unzipSync } from "fflate";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  cutSunkObjects,
  SlicerExportManager,
} from "../../../src/slicer_export/SlicerExportManager";

import type { ExportIssue, ExportRequest } from "../../../src/types/SlicerExport";

import { request, TEMPLATES } from "./exportTestData";

const codes = (issues: ExportIssue[]) => issues.map((issue) => issue.code);

/** The cube of 20 mm of the request, its center at Z = 4: sunk by 6 mm */
function sunk(slicer: ExportRequest["slicer"] = "orcaslicer"): ExportRequest {
  const value = request({ slicer });

  value.objects[0].transform.position.z = 4;

  return value;
}

/** The same cube with one side triangle removed: its cut cannot be closed */
function open(): ExportRequest {
  const value = sunk();
  const positions = value.objects[0].positions;
  let side = -1;

  for (let t = 0; t + 8 < positions.length && side < 0; t += 9) {
    const zs = [positions[t + 2], positions[t + 5], positions[t + 8]];

    if (Math.min(...zs) < 0 && Math.max(...zs) > 0) {
      side = t;
    }
  }

  const kept = new Float32Array(positions.length - 9);
  kept.set(positions.subarray(0, side));
  kept.set(positions.subarray(side + 9), side);
  value.objects[0].positions = kept;

  return value;
}

/** Z of the vertices of the 3MF, placed with the translation of the item */
function worldZ(bytes: Uint8Array): number[] {
  const model = strFromU8(unzipSync(bytes)["3D/3dmodel.model"]);
  const item = /<item [^>]*transform="([^"]+)"/.exec(model)![1].split(" ");
  const offset = Number(item[11]);

  return [...model.matchAll(/<vertex x="[^"]+" y="[^"]+" z="([^"]+)"/g)].map(
    (match) => Number(match[1]) + offset,
  );
}

describe("Sunk objects at the export (lot 139)", () => {
  let folder: string;

  beforeEach(() => {
    folder = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-sink-"));
  });

  afterEach(() => {
    fs.rmSync(folder, { recursive: true, force: true });
  });

  it("cuts a sunk object at the plate and keeps the others whole", () => {
    const cut = cutSunkObjects(sunk());

    expect(cut.errors).toEqual([]);
    expect(cut.cutDepths.get("object-1")).toBeCloseTo(6, 4);
    expect(cut.request.objects[0].transform.rotation).toEqual({ x: 0, y: 0, z: 0 });
    expect(cut.request.objects[0].transform.position.z).toBeCloseTo(7, 4);

    const whole = request();
    expect(cutSunkObjects(whole).request.objects[0]).toBe(whole.objects[0]);
    expect(cutSunkObjects(whole).cutDepths.size).toBe(0);
  });

  it("exports only the part above the plate to OrcaSlicer, with the depth in the report", async () => {
    const result = await new SlicerExportManager(TEMPLATES).export(
      sunk(),
      path.join(folder, "Sunk.3mf"),
    );
    const report = (result as Extract<typeof result, { report: unknown }>).report;

    expect(report.objects[0].cutDepth).toBeCloseTo(6, 4);

    const zs = worldZ(fs.readFileSync(path.join(folder, "Sunk.3mf")));
    expect(Math.min(...zs)).toBeCloseTo(0, 3);
    expect(Math.max(...zs)).toBeCloseTo(14, 3);
  });

  it("exports the cut part to Cura too", async () => {
    const result = await new SlicerExportManager(TEMPLATES).export(
      sunk("cura"),
      path.join(folder, "Sunk.3mf"),
    );
    const report = (result as Extract<typeof result, { report: unknown }>).report;

    expect(report.objects[0].cutDepth).toBeCloseTo(6, 4);
  });

  it("an object on the plate has no depth in the report", async () => {
    const result = await new SlicerExportManager(TEMPLATES).export(
      request(),
      path.join(folder, "Plate.3mf"),
    );
    const report = (result as Extract<typeof result, { report: unknown }>).report;

    expect(report.objects[0].cutDepth).toBeNull();
  });

  it("stops the export when the cut cannot be closed (EXP_018)", async () => {
    const manager = new SlicerExportManager(TEMPLATES);
    const check = manager.check(open());

    expect(codes(check.errors)).toEqual(["EXP_018"]);
    expect(check.errors[0]).toMatchObject({
      severity: "error",
      key: "export.issue.cutNotClosed",
      params: { object: "Cube" },
    });

    const result = await manager.export(open(), path.join(folder, "Open.3mf"));

    expect(codes((result as { errors: ExportIssue[] }).errors)).toEqual(["EXP_018"]);
    expect(fs.readdirSync(folder)).toEqual([]);
  });
});
