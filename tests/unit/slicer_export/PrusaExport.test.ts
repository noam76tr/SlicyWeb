/**
 * SlicyWeb
 * Prusa Export Tests
 *
 * Export of Phase 14 for PrusaSlicer (lot 119; SLICER_EXPORT_SPEC.md 2.3.0;
 * TEST_PLAN.md, Slicer Export):
 * - the mapping file is valid;
 * - the settings of each object, with the names of PrusaSlicer;
 * - the settings of the whole plate given to set by hand (decision 131),
 *   with the rules of the plate (EXP_015) and EXP_009;
 * - EXP_007 (print speed, raft, settings by hand), EXP_008;
 * - the 3MF read back: settings of each object in
 *   Metadata/Slic3r_PE_model.config, one volume with every triangle, no
 *   Slic3r_PE.config, placement on the plate of SlicyWeb;
 * - the file written and the report.
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.3.0
 * - ERROR_CODES_SPEC.md 2.12.0 (Export Errors)
 * - TEST_PLAN.md (Slicer Export)
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { strFromU8, unzipSync } from "fflate";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { PrusaMappingSchema } from "../../../src/schemas/SlicerMappingSchema";
import {
  PrusaFamilyExporter,
  SLIC3RPE_NAMESPACE,
  prusaFileNames,
} from "../../../src/slicer_export/PrusaFamilyExporter";
import { PrusaSettingsMapper } from "../../../src/slicer_export/PrusaSettingsMapper";
import { slicerNumber } from "../../../src/slicer_export/SettingsMapper";
import { SlicerExportManager } from "../../../src/slicer_export/SlicerExportManager";
import type { ExportIssue, ExportRequest } from "../../../src/types/SlicerExport";

import {
  prusaMapping,
  request,
  TEMPLATES,
  withProfile,
  type RequestOptions,
} from "./exportTestData";

const MAPPING = PrusaMappingSchema.parse(prusaMapping());
const mapper = new PrusaSettingsMapper(MAPPING);

const codes = (issues: ExportIssue[]) => issues.map((issue) => issue.code);
const keys = (issues: ExportIssue[]) => issues.map((issue) => issue.key);

/** A request for PrusaSlicer; the Ender-3 V2 by default (bowden extruder) */
function prusa(options: RequestOptions = {}): ExportRequest {
  return request({
    printerId: "creality_ender3_v2",
    ...options,
    slicer: "prusaslicer",
  });
}

function unzip(bytes: Uint8Array): Record<string, string> {
  const files = unzipSync(bytes);

  return Object.fromEntries(
    Object.entries(files).map(([name, data]) => [name, strFromU8(data)]),
  );
}

/** The settings of the object id of Metadata/Slic3r_PE_model.config */
function objectSettings(config: string, id: number): Record<string, string> {
  const block = config.split(`<object id="${id}"`)[1].split("<volume ")[0];

  return Object.fromEntries(
    [...block.matchAll(/<metadata type="object" key="([^"]+)" value="([^"]*)"\/>/g)]
      .map((match) => [match[1], match[2]])
      .filter(([key]) => key !== "name"),
  );
}

describe("Prusa mapping file", () => {
  it("is valid and made for PrusaSlicer 2.9", () => {
    expect(PrusaMappingSchema.safeParse(prusaMapping()).success).toBe(true);
    expect(MAPPING.slicers.prusaslicer.versions).toEqual(["2.9"]);
    expect(MAPPING.slicers.prusaslicer.version3mf).toBe(1);
  });

  it("refuses an unknown setting and a wrong family", () => {
    const extra = prusaMapping() as unknown as Record<string, unknown>;

    extra.unknown = 1;
    expect(PrusaMappingSchema.safeParse(extra).success).toBe(false);
    expect(
      PrusaMappingSchema.safeParse({ ...prusaMapping(), family: "cura" }).success,
    ).toBe(false);
  });
});

describe("Prusa settings mapper", () => {
  it("maps the settings of each object with the names of PrusaSlicer", () => {
    const value = prusa();
    const profile = value.objects[0].recommendation!.recommendedProfile;
    const plate = mapper.map(value);
    const settings = plate.objects[0].settings;

    expect(settings.layer_height).toBe(slicerNumber(profile.quality.layerHeight));
    expect(settings.perimeters).toBe(String(profile.quality.wallCount));
    expect(settings.top_solid_layers).toBe(String(profile.quality.topLayers));
    expect(settings.bottom_solid_layers).toBe(String(profile.quality.bottomLayers));
    // A percentage
    expect(settings.fill_density).toBe(`${slicerNumber(profile.infillDensity)}%`);
    expect(settings.fill_pattern).toBe(
      MAPPING.values.infillPattern[profile.infillPattern],
    );
    expect(settings.external_perimeter_speed).toBe(
      slicerNumber(profile.speed.outerWall),
    );
    expect(settings.perimeter_speed).toBe(slicerNumber(profile.speed.innerWall));
    expect(settings.infill_speed).toBe(slicerNumber(profile.speed.infill));
    // No profile, no name of a profile of PrusaSlicer
    expect(plate.process).toBeNull();
    expect(plate.filament).toBeNull();
    expect(plate.printerProfile).toBeNull();
    expect(codes(plate.warnings)).not.toContain("EXP_016");
    expect(keys(plate.warnings)).toEqual(
      expect.arrayContaining([
        "export.issue.printSpeed",
        "export.issue.manualSettings",
      ]),
    );
  });

  it("writes the supports and the brim of each object", () => {
    let value = prusa({
      boxes: [
        { name: "A", size: 20, x: -30, y: 0 },
        { name: "B", size: 20, x: 30, y: 0 },
        { name: "C", size: 20, x: 0, y: 40 },
      ],
    });

    value = withProfile(value, 0, (profile) => {
      profile.adhesion = "brim";
      profile.supports = { enabled: true, type: "tree" };
    });
    value = withProfile(value, 1, (profile) => {
      profile.adhesion = "none";
      profile.supports = { enabled: true, type: "standard" };
    });
    value = withProfile(value, 2, (profile) => {
      profile.adhesion = "none";
      profile.supports = { enabled: false, type: "none" };
    });

    const objects = mapper.map(value).objects.map((object) => object.settings);

    expect(objects.map((settings) => settings.support_material)).toEqual([
      "1",
      "1",
      "0",
    ]);
    expect(objects.map((settings) => settings.support_material_style)).toEqual([
      "organic",
      "grid",
      undefined,
    ]);
    expect(objects.map((settings) => settings.brim_type)).toEqual([
      "outer_only",
      "no_brim",
      "no_brim",
    ]);
  });

  it("gives the settings of the whole plate to set by hand", () => {
    const value = prusa();
    const profile = value.objects[0].recommendation!.recommendedProfile;

    expect(mapper.map(value).manual).toEqual([
      { setting: "nozzleTemperature", value: profile.temperature.nozzle },
      { setting: "bedTemperature", value: profile.temperature.bed },
      { setting: "fanSpeed", value: profile.cooling.fanSpeed },
      { setting: "minimumLayerTime", value: profile.cooling.minimumLayerTime },
      { setting: "retractionDistance", value: profile.retraction.distance },
      { setting: "retractionSpeed", value: profile.retraction.speed },
      { setting: "travelSpeed", value: profile.speed.travel },
      { setting: "skirt", value: profile.adhesion === "skirt" },
      { setting: "vaseMode", value: profile.vaseMode },
    ]);
  });

  it("applies the rules of the plate (EXP_015)", () => {
    let value = prusa({
      boxes: [
        { name: "Vase", size: 20, x: -30, y: 0 },
        { name: "Cube", size: 20, x: 30, y: 0 },
      ],
    });

    value = withProfile(value, 0, (profile) => {
      profile.vaseMode = true;
      profile.adhesion = "skirt";
      profile.temperature.nozzle = 215;
    });
    value = withProfile(value, 1, (profile) => {
      profile.adhesion = "none";
      profile.temperature.nozzle = 205;
    });

    const plate = mapper.map(value);
    const manual = Object.fromEntries(
      plate.manual!.map((item) => [item.setting, item.value]),
    );

    expect(manual.skirt).toBe(true);
    expect(manual.vaseMode).toBe(false);
    expect(manual.nozzleTemperature).toBe(215);
    expect(plate.warnings).toContainEqual(
      expect.objectContaining({
        key: "export.issue.plateSkirt",
        params: { objects: "Cube" },
      }),
    );
    expect(plate.warnings).toContainEqual(
      expect.objectContaining({
        key: "export.issue.plateVase",
        params: { objects: "Vase" },
      }),
    );
    expect(plate.warnings).toContainEqual(
      expect.objectContaining({
        key: "export.issue.plateCommon",
        params: { object: "Vase", objects: "Cube" },
      }),
    );
  });

  it("does not export a raft (EXP_007) nor a pattern without name (EXP_008)", () => {
    const value = withProfile(prusa(), 0, (profile) => {
      profile.adhesion = "raft";
      (profile as { infillPattern: string }).infillPattern = "honeycomb3d";
    });
    const plate = mapper.map(value);

    expect(plate.objects[0].settings.brim_type).toBeUndefined();
    expect(plate.objects[0].settings.fill_pattern).toBeUndefined();
    expect(keys(plate.warnings)).toEqual(
      expect.arrayContaining(["export.issue.raft", "export.issue.infillPattern"]),
    );
  });

  it("does not give the retraction of an unknown extruder (EXP_009)", () => {
    const plate = mapper.map(prusa({ printerId: "biqu_b1" }));
    const settings = plate.manual!.map((item) => item.setting);

    expect(settings).not.toContain("retractionDistance");
    expect(settings).not.toContain("retractionSpeed");
    expect(codes(plate.warnings)).toContain("EXP_009");
  });
});

describe("Prusa family exporter", () => {
  const exporter = new PrusaFamilyExporter(MAPPING.slicers.prusaslicer);

  it("names the one file", () => {
    expect(prusaFileNames("Support")).toEqual({ model: "Support.3mf" });
  });

  it("writes a 3MF with the settings of each object for PrusaSlicer", () => {
    const value = prusa({
      boxes: [
        { name: "Pied <gauche>", size: 20, x: -20, y: 0 },
        { name: "B", size: 10, x: 30, y: 15 },
      ],
    });
    const plate = mapper.map(value);
    const files = exporter.build(value, plate, "Plate");

    expect(files.map((file) => file.name)).toEqual(["Plate.3mf"]);

    const model = unzip(files[0].bytes);
    const xml = model["3D/3dmodel.model"];
    const config = model["Metadata/Slic3r_PE_model.config"];

    // No Slic3r_PE.config: not a project, the profiles of the user stay
    expect(Object.keys(model).sort()).toEqual([
      "3D/3dmodel.model",
      "Metadata/Slic3r_PE_model.config",
      "[Content_Types].xml",
      "_rels/.rels",
    ]);
    expect(xml).toContain(`xmlns:slic3rpe="${SLIC3RPE_NAMESPACE}"`);
    expect(xml).toContain('<metadata name="slic3rpe:Version3mf">1</metadata>');
    expect(xml).toContain('name="Pied &lt;gauche&gt;"');
    expect(objectSettings(config, 1)).toEqual(plate.objects[0].settings);
    expect(objectSettings(config, 2)).toEqual(plate.objects[1].settings);
    expect(config).toContain(
      '<metadata type="object" key="name" value="Pied &lt;gauche&gt;"/>',
    );
    // One volume with every triangle of the box (12)
    expect(config.match(/<volume firstid="0" lastid="11">/g)).toHaveLength(2);
    // Placement on the plate of SlicyWeb, 220 x 220 mm for the Ender-3 V2
    // (PrusaSlicer then centers the group on its plate)
    expect(xml).toContain(
      '<item objectid="1" transform="1 0 0 0 1 0 0 0 1 90 110 10" printable="1"/>',
    );
    expect(xml).toContain(
      '<item objectid="2" transform="1 0 0 0 1 0 0 0 1 140 125 5" printable="1"/>',
    );
  });
});

describe("Prusa export manager", () => {
  let folder: string;

  beforeEach(() => {
    folder = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-prusa-"));
  });

  afterEach(() => {
    fs.rmSync(folder, { recursive: true, force: true });
  });

  it("checks the plate for PrusaSlicer", () => {
    const check = new SlicerExportManager(TEMPLATES).check(prusa());

    expect(check.errors).toEqual([]);
    expect(check.versions).toEqual(["2.9"]);
    expect(check.printerProfile).toBeNull();
    expect(check.filamentProfile).toBeNull();
  });

  it("writes the 3MF and gives the report with the values by hand", async () => {
    const manager = new SlicerExportManager(TEMPLATES);
    const value = prusa();
    const result = await manager.export(value, path.join(folder, "Support.3mf"));
    const report = (result as Extract<typeof result, { report: unknown }>).report;

    expect(fs.readdirSync(folder)).toEqual(["Support.3mf"]);
    expect(report.slicer).toBe("prusaslicer");
    expect(report.versions).toEqual(["2.9"]);
    expect(report.files).toEqual(["Support.3mf"]);
    expect(report.printerProfile).toBeNull();
    expect(report.manualSettings).toEqual(mapper.map(value).manual);
    expect(manager.fileNames(path.join(folder, "Support.3mf"), "prusaslicer")).toEqual(
      report.files,
    );
  });

  it("gives EXP_005 for a damaged Prusa mapping file", () => {
    const templates = path.join(folder, "templates");

    fs.mkdirSync(path.join(templates, "prusa_family"), { recursive: true });
    fs.writeFileSync(
      path.join(templates, "prusa_family", "mapping.json"),
      JSON.stringify({ ...prusaMapping(), family: "cura" }),
    );

    expect(() => new SlicerExportManager(templates).check(prusa())).toThrow(
      expect.objectContaining({ code: "EXP_005" }),
    );
  });
});
