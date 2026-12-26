/**
 * SlicyWeb
 * Slicer Export Tests
 *
 * Export of Phase 14 for OrcaSlicer and Bambu Studio (lot 117; decision
 * 126 of Noam; SLICER_EXPORT_SPEC.md 2.1.0; TEST_PLAN.md, Slicer Export):
 * - the mapping file is valid and names a profile for each printer;
 * - the conversions of the values (numbers, percentages, lists);
 * - the rules of the plate (skirt, vase mode, common values; EXP_015);
 * - EXP_007, EXP_008, EXP_009, EXP_016;
 * - the Validation Rules (EXP_001, EXP_003, EXP_004, EXP_013, EXP_014);
 * - the 3MF and the two profiles, read back;
 * - the files written, the report, a folder that cannot be written
 *   (EXP_006), a damaged mapping file (EXP_005).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.1.0
 * - ERROR_CODES_SPEC.md 2.10.0 (Export Errors)
 * - TEST_PLAN.md (Slicer Export)
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { strFromU8, unzipSync } from "fflate";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { BambuMappingSchema } from "../../../src/schemas/SlicerMappingSchema";
import {
  BambuFamilyExporter,
  bambuFileNames,
  orcaSlicerVersion,
  presetName,
  xmlText,
} from "../../../src/slicer_export/BambuFamilyExporter";
import { ExportError } from "../../../src/slicer_export/ExportError";
import {
  boxesOverlapFromAbove,
  ExportValidator,
} from "../../../src/slicer_export/ExportValidator";
import {
  materialFamily,
  SettingsMapper,
  slicerNumber,
  slicerPercent,
} from "../../../src/slicer_export/SettingsMapper";
import {
  exportBaseName,
  SlicerExportManager,
} from "../../../src/slicer_export/SlicerExportManager";
import type { TargetSlicer } from "../../../src/constants/SlicerExportConstants";
import type { ExportIssue } from "../../../src/types/SlicerExport";

import { mapping, request, TEMPLATES, withProfile } from "./exportTestData";

const MAPPING = BambuMappingSchema.parse(mapping());
const PRINTERS = path.resolve(__dirname, "../../../data/printers");

const codes = (issues: ExportIssue[]) => issues.map((issue) => issue.code);

/** The 3MF read back: its files as text */
function unzip(bytes: Uint8Array): Record<string, string> {
  const files = unzipSync(bytes);

  return Object.fromEntries(
    Object.entries(files).map(([name, data]) => [name, strFromU8(data)]),
  );
}

/** The metadata of the object id of model_settings.config */
function objectSettings(config: string, id: number): Record<string, string> {
  const block = config.split(`<object id="${id}">`)[1].split("<part")[0];

  return Object.fromEntries(
    [...block.matchAll(/<metadata key="([^"]+)" value="([^"]*)"\/>/g)].map(
      (match) => [match[1], match[2]],
    ),
  );
}

describe("Mapping file", () => {
  it("is valid and names the files made for each slicer", () => {
    expect(BambuMappingSchema.safeParse(mapping()).success).toBe(true);
    expect(MAPPING.slicers.orcaslicer.application).toBe("OrcaSlicer-2.5.2");
    expect(MAPPING.slicers.bambustudio.application).toBe(
      "BambuStudio-02.00.00.00",
    );
  });

  it("names only printers of the printer database", () => {
    const ids = new Set(
      fs
        .readdirSync(PRINTERS)
        .filter((name) => name.endsWith(".json") && name !== "index.json")
        .map((name) => name.slice(0, -5)),
    );

    for (const target of Object.values(MAPPING.slicers)) {
      for (const id of Object.keys(target.printers)) {
        expect(ids.has(id), id).toBe(true);
      }
    }
  });

  it("refuses an unknown setting and a name with a quote", () => {
    const extra = mapping() as unknown as Record<string, unknown>;

    extra.unknown = 1;
    expect(BambuMappingSchema.safeParse(extra).success).toBe(false);

    const quote = mapping();

    quote.slicers.orcaslicer.printers.creality_k1.printer = 'K1 "0.4"';
    expect(BambuMappingSchema.safeParse(quote).success).toBe(false);
  });
});

describe("Conversions", () => {
  it("writes numbers without exponent, at most 4 decimals", () => {
    expect(slicerNumber(0.2)).toBe("0.2");
    expect(slicerNumber(0.123456)).toBe("0.1235");
    expect(slicerNumber(-0)).toBe("0");
    expect(slicerNumber(215)).toBe("215");
    expect(slicerPercent(15)).toBe("15%");
  });

  it("gives the family of the generic filament", () => {
    expect(materialFamily(" pla ")).toBe("PLA");
  });

  it("escapes the text of the XML", () => {
    expect(xmlText(`A & <B> "C" 'D'`)).toBe(
      "A &amp; &lt;B&gt; &quot;C&quot; &apos;D&apos;",
    );
  });

  it("names the files and the profiles from the file chosen", () => {
    expect(exportBaseName("/tmp/Support.3MF")).toBe("Support");
    expect(bambuFileNames("Support")).toEqual({
      model: "Support.3mf",
      filament: "Support - filament.json",
    });
    expect(presetName("Support")).toBe("Support - SlicyWeb");
  });
});

describe("Settings mapper", () => {
  const mapper = new SettingsMapper(MAPPING);

  it("maps the settings of each object with the names of the slicer", () => {
    const value = request();
    const profile = value.objects[0].recommendation!.recommendedProfile;
    const plate = mapper.map(value);
    const settings = plate.objects[0].settings;

    expect(settings.layer_height).toBe(slicerNumber(profile.quality.layerHeight));
    expect(settings.wall_loops).toBe(String(profile.quality.wallCount));
    expect(settings.sparse_infill_density).toBe(`${profile.infillDensity}%`);
    expect(settings.sparse_infill_pattern).toBe(
      MAPPING.values.infillPattern[profile.infillPattern],
    );
    expect(settings.enable_support).toBe(profile.supports.enabled ? "1" : "0");
    expect(settings.outer_wall_speed).toBe(slicerNumber(profile.speed.outerWall));
    expect(plate.printerProfile).toBe("Creality K1 (0.4 nozzle)");
    expect(plate.processProfile).toBe("0.20mm Standard @Creality K1 (0.4 nozzle)");
    expect(plate.filamentProfile).toBe("Generic PLA @Creality");
  });

  it("writes the temperature of the bed for every plate type of the slicer", () => {
    const value = request();
    const bed = String(value.objects[0].recommendation!.recommendedProfile.temperature.bed);
    const orca = mapper.map(value).filament!;
    const bambu = mapper.map({ ...value, slicer: "bambustudio" }).filament!;

    expect(orca.textured_cool_plate_temp).toEqual([bed]);
    expect(orca.cool_plate_temp_initial_layer).toEqual([bed]);
    expect(bambu.textured_cool_plate_temp).toBeUndefined();
    expect(bambu.supertack_plate_temp).toEqual([bed]);
  });

  it("translates the supports and the brim", () => {
    const value = withProfile(request(), 0, (profile) => {
      profile.supports = { enabled: true, type: "standard" };
      profile.adhesion = "brim";
    });
    const settings = mapper.map(value).objects[0].settings;

    expect(settings.enable_support).toBe("1");
    expect(settings.support_type).toBe("normal(auto)");
    expect(settings.brim_type).toBe("outer_only");

    const tree = withProfile(request(), 0, (profile) => {
      profile.supports = { enabled: true, type: "tree" };
    });

    expect(mapper.map(tree).objects[0].settings.support_type).toBe("tree(auto)");
  });

  it("always warns that the print speed is not exported (EXP_007)", () => {
    expect(codes(mapper.map(request()).warnings)).toContain("EXP_007");
  });

  it("does not export a raft (EXP_007) and keeps the brim of the slicer", () => {
    const value = withProfile(request(), 0, (profile) => {
      profile.adhesion = "raft";
    });
    const plate = mapper.map(value);

    expect(plate.objects[0].settings.brim_type).toBeUndefined();
    expect(plate.warnings.map((issue) => issue.key)).toContain("export.issue.raft");
  });

  it("does not export an infill pattern without a name (EXP_008)", () => {
    const value = withProfile(request(), 0, (profile) => {
      (profile as { infillPattern: string }).infillPattern = "honeycomb3d";
    });
    const plate = mapper.map(value);

    expect(plate.objects[0].settings.sparse_infill_pattern).toBeUndefined();
    expect(codes(plate.warnings)).toContain("EXP_008");
  });

  it("does not export the retraction of an unknown extruder (EXP_009)", () => {
    const known = mapper.map(request()).filament!;

    expect(known.filament_retraction_length).toBeDefined();

    const unknown = mapper.map(request({ printerId: "biqu_hurakan" }));

    expect(unknown.filament!.filament_retraction_length).toBeUndefined();
    expect(codes(unknown.warnings)).toContain("EXP_009");
  });

  it("exports only the objects for a printer without a profile (EXP_016)", () => {
    const plate = mapper.map(request({ printerId: "prusa_mk4s" }));

    expect(plate.objects).toHaveLength(1);
    expect(plate.process).toBeNull();
    expect(plate.filament).toBeNull();
    expect(plate.printerProfile).toBeNull();
    expect(plate.warnings.map((issue) => issue.key)).toContain(
      "export.issue.noPrinter",
    );
  });

  it("does not export the filament without a generic filament (EXP_016)", () => {
    const plate = mapper.map(
      request({
        slicer: "bambustudio",
        printerId: "bambu_a1_mini",
        materialId: "abs",
        filamentId: "bambu_abs",
      }),
    );

    // Lot 181 (Q21 A): no process profile, the process of the slicer named
    expect(plate.process).toBeNull();
    expect(plate.processProfile).not.toBeNull();
    expect(plate.filament).toBeNull();
    expect(plate.warnings.map((issue) => issue.key)).toContain(
      "export.issue.noFilament",
    );
  });

  it("leaves the skirt and the travel to the process of the slicer (lot 181, Q21 A)", () => {
    const two = request({
      boxes: [
        { name: "A", size: 20, x: -40, y: 0 },
        { name: "B", size: 20, x: 40, y: 0 },
      ],
    });
    const value = withProfile(
      withProfile(two, 0, (profile) => {
        profile.adhesion = "skirt";
      }),
      1,
      (profile) => {
        profile.adhesion = "none";
      },
    );
    const plate = mapper.map(value);

    expect(plate.process).toBeNull();
    expect(JSON.stringify(plate)).not.toContain("skirt_loops");
    expect(JSON.stringify(plate)).not.toContain("travel_speed");
    expect(codes(plate.warnings)).not.toContain("EXP_015");

    // Only the travel differs: no warning, the travel is not exported
    const travel = withProfile(two, 1, (profile) => {
      profile.speed.travel += 50;
    });

    expect(codes(mapper.map(travel).warnings)).not.toContain("EXP_015");
  });

  it("turns the vase mode on only when every object is a vase", () => {
    const two = request({
      boxes: [
        { name: "A", size: 20, x: -40, y: 0 },
        { name: "B", size: 20, x: 40, y: 0 },
      ],
    });
    const oneVase = withProfile(two, 0, (profile) => {
      profile.vaseMode = true;
    });
    const plate = mapper.map(oneVase);

    expect(plate.vaseMode).toBe(false);
    expect(
      plate.warnings.find((issue) => issue.key === "export.issue.plateVase")
        ?.params.objects,
    ).toBe("A");

    const allVases = withProfile(oneVase, 1, (profile) => {
      profile.vaseMode = true;
    });

    expect(mapper.map(allVases).vaseMode).toBe(true);
  });

  it("takes the common values of the first object and names the others", () => {
    const two = request({
      boxes: [
        { name: "A", size: 20, x: -40, y: 0 },
        { name: "B", size: 20, x: 40, y: 0 },
      ],
    });
    const value = withProfile(two, 1, (profile) => {
      profile.temperature.nozzle += 10;
    });
    const plate = mapper.map(value);
    const nozzle = value.objects[0].recommendation!.recommendedProfile.temperature.nozzle;
    const common = plate.warnings.find(
      (issue) => issue.key === "export.issue.plateCommon",
    );

    expect(plate.filament!.nozzle_temperature).toEqual([String(nozzle)]);
    expect(common?.params).toEqual({ object: "A", objects: "B" });
    expect(codes(mapper.map(two).warnings)).not.toContain("EXP_015");
  });
});

describe("Export validator", () => {
  const validator = new ExportValidator();

  it("accepts a cube in the middle of the plate", () => {
    expect(validator.validate(request())).toEqual([]);
  });

  it("refuses a slicer not exported yet (EXP_001)", () => {
    expect(codes(validator.validate(request({ slicer: "slic3r" as TargetSlicer })))).toEqual([
      "EXP_001",
    ]);
  });

  it("refuses an object without a recommendation up to date (EXP_003)", () => {
    const missing = request();

    missing.objects[0].recommendation = null;
    expect(codes(validator.validate(missing))).toEqual(["EXP_003"]);

    const other = request();

    other.objects[0].recommendation!.materialId = "petg";
    expect(codes(validator.validate(other))).toEqual(["EXP_003"]);

    const outdated = request();

    outdated.objects[0].recommendation!.status = "outdated";
    expect(codes(validator.validate(outdated))).toEqual(["EXP_003"]);
  });

  it("refuses a value outside the limits of the printer (EXP_004)", () => {
    const value = withProfile(request(), 0, (profile) => {
      profile.speed.infill = 900;
      profile.quality.layerHeight = 0.6;
    });
    const issues = validator.validate(value);

    expect(codes(issues)).toEqual(["EXP_004", "EXP_004"]);
    expect(issues.map((issue) => issue.params.setting).sort()).toEqual([
      "infillSpeed",
      "layerHeight",
    ]);
    expect(issues.find((issue) => issue.params.setting === "infillSpeed")?.params)
      .toMatchObject({ object: "Cube", value: "900", limit: "1 – 600" });
  });

  it("refuses an object out of the build volume (EXP_013)", () => {
    // K1: 220 mm; a cube of 20 at x = 105 ends at 115 > 110
    const outside = request({ boxes: [{ name: "Cube", size: 20, x: 105, y: 0 }] });
    const inside = request({ boxes: [{ name: "Cube", size: 20, x: 99, y: 0 }] });

    expect(codes(validator.validate(outside))).toEqual(["EXP_013"]);
    expect(validator.validate(inside)).toEqual([]);
  });

  it("refuses two objects that touch, not two objects side by side (EXP_014)", () => {
    const touching = request({
      boxes: [
        { name: "A", size: 20, x: 0, y: 0 },
        { name: "B", size: 20, x: 10, y: 0 },
      ],
    });
    const sideBySide = request({
      boxes: [
        { name: "A", size: 20, x: 0, y: 0 },
        { name: "B", size: 20, x: 20, y: 0 },
      ],
    });
    const issues = validator.validate(touching);

    expect(codes(issues)).toEqual(["EXP_014"]);
    expect(issues[0].params).toEqual({ first: "A", second: "B" });
    expect(validator.validate(sideBySide)).toEqual([]);
  });

  it("compares the boxes seen from above only", () => {
    const a = { min: { x: 0, y: 0, z: 0 }, max: { x: 10, y: 10, z: 10 } };
    const above = { min: { x: 5, y: 5, z: 20 }, max: { x: 15, y: 15, z: 30 } };

    expect(boxesOverlapFromAbove(a, above)).toBe(true);
  });
});

describe("Bambu family exporter", () => {
  const mapper = new SettingsMapper(MAPPING);

  it("writes a 3MF that OrcaSlicer reads with the settings of each object", () => {
    const value = request({
      boxes: [
        { name: "Pied <gauche>", size: 20, x: -20, y: 0 },
        { name: "B", size: 10, x: 30, y: 15 },
      ],
    });
    const plate = mapper.map(value);
    const files = new BambuFamilyExporter(MAPPING.slicers.orcaslicer).build(
      value,
      plate,
      "Plate",
    );

    // Lot 181 (Q21 A): no process profile
    expect(files.map((file) => file.name)).toEqual([
      "Plate.3mf",
      "Plate - filament.json",
    ]);

    const model = unzip(files[0].bytes);

    expect(Object.keys(model).sort()).toEqual([
      "3D/3dmodel.model",
      "Metadata/model_settings.config",
      "[Content_Types].xml",
      "_rels/.rels",
    ]);
    expect(model["3D/3dmodel.model"]).toContain(
      '<metadata name="Application">OrcaSlicer-2.5.2</metadata>',
    );
    // Lot 142 (KI-035): the mark of a file of OrcaSlicer, so that
    // OrcaSlicer does not load it as a file of Bambu Studio
    expect(model["3D/3dmodel.model"]).toContain(
      '<metadata name="OrcaSlicer">2.5.2</metadata>',
    );
    expect(model["3D/3dmodel.model"]).toContain('name="Pied &lt;gauche&gt;"');
    // Shared vertices: 8 corners and 12 triangles of a box
    const first = model["3D/3dmodel.model"].split('<object id="2"')[0];

    expect(first.match(/<vertex /g)).toHaveLength(8);
    expect(first.match(/<triangle /g)).toHaveLength(12);
    // The center of the plate (0, 0) is the center of the K1 (110, 110)
    expect(model["3D/3dmodel.model"]).toContain(
      '<item objectid="1" transform="1 0 0 0 1 0 0 0 1 90 110 10" printable="1"/>',
    );
    expect(model["3D/3dmodel.model"]).toContain(
      '<item objectid="2" transform="1 0 0 0 1 0 0 0 1 140 125 5" printable="1"/>',
    );

    const config = model["Metadata/model_settings.config"];

    expect(objectSettings(config, 1)).toEqual({
      name: "Pied &lt;gauche&gt;",
      ...plate.objects[0].settings,
    });
    expect(objectSettings(config, 2).layer_height).toBe(
      plate.objects[1].settings.layer_height,
    );
    expect(config).toContain('<part id="2" subtype="normal_part">');
    // No vase: no plate of the slicer in the 3MF
    expect(config).not.toContain("<plate>");
  });

  it("writes the vase mode of the whole plate in the 3MF (lot 181, Q21 A)", () => {
    const two = request({
      boxes: [
        { name: "A", size: 20, x: -40, y: 0 },
        { name: "B", size: 20, x: 40, y: 0 },
      ],
    });
    const vases = withProfile(
      withProfile(two, 0, (profile) => {
        profile.vaseMode = true;
      }),
      1,
      (profile) => {
        profile.vaseMode = true;
      },
    );
    const files = new BambuFamilyExporter(MAPPING.slicers.orcaslicer).build(
      vases,
      mapper.map(vases),
      "Plate",
    );
    const config = unzip(files[0].bytes)["Metadata/model_settings.config"];
    const plate = config.split("<plate>")[1].split("</plate>")[0];

    expect(files.map((file) => file.name)).toEqual([
      "Plate.3mf",
      "Plate - filament.json",
    ]);
    // As OrcaSlicer writes its plates (bbs_3mf.cpp): plate 1, the vase
    // mode read with std::boolalpha ("true"), each object of the plate
    expect(plate).toContain('<metadata key="plater_id" value="1"/>');
    expect(plate).toContain('<metadata key="spiral_mode" value="true"/>');
    expect(plate.match(/<model_instance>/g)).toHaveLength(2);
    expect(plate).toContain('<metadata key="object_id" value="2"/>');
    expect(config.indexOf("<plate>")).toBeGreaterThan(
      config.lastIndexOf("</object>"),
    );
    // The settings of the objects stay the same
    expect(objectSettings(config, 1).layer_height).toBeDefined();
  });

  it("writes the filament profile to import, inheriting the filament of the slicer", () => {
    const value = request();
    const plate = mapper.map(value);
    const files = new BambuFamilyExporter(MAPPING.slicers.orcaslicer).build(
      value,
      plate,
      "Plate",
    );
    const filament = JSON.parse(strFromU8(files[1].bytes));

    expect(filament).toMatchObject({
      type: "filament",
      name: "Plate - SlicyWeb",
      inherits: "Generic PLA @Creality",
      from: "User",
      version: "2.5.2.0",
      filament_settings_id: ["Plate - SlicyWeb"],
      nozzle_temperature: plate.filament!.nozzle_temperature,
    });
    expect(files).toHaveLength(2);
  });

  it("writes the Bambu Studio version in the 3MF and in the profiles", () => {
    const value = request({ slicer: "bambustudio", printerId: "bambu_a1" });
    const files = new BambuFamilyExporter(MAPPING.slicers.bambustudio).build(
      value,
      mapper.map(value),
      "Plate",
    );

    expect(unzip(files[0].bytes)["3D/3dmodel.model"]).toContain(
      "BambuStudio-02.00.00.00",
    );
    // No mark of OrcaSlicer for Bambu Studio (lot 142)
    expect(unzip(files[0].bytes)["3D/3dmodel.model"]).not.toContain(
      'name="OrcaSlicer"',
    );
    expect(JSON.parse(strFromU8(files[1].bytes)).version).toBe("2.0.0.0");
  });

  it("gives the version of the mark of OrcaSlicer from its Application mark (lot 142)", () => {
    expect(orcaSlicerVersion("OrcaSlicer-2.5.2")).toBe("2.5.2");
    expect(orcaSlicerVersion("BambuStudio-02.00.00.00")).toBeNull();
  });

  it("places a cube at x = -20 mm on a plate of 235 mm at 97.5 mm", () => {
    const value = request({
      printerId: "biqu_b1",
      boxes: [{ name: "Cube", size: 20, x: -20, y: 0 }],
    });
    const files = new BambuFamilyExporter(MAPPING.slicers.orcaslicer).build(
      value,
      mapper.map(value),
      "Plate",
    );

    expect(unzip(files[0].bytes)["3D/3dmodel.model"]).toContain(
      'transform="1 0 0 0 1 0 0 0 1 97.5 117.5 10"',
    );
  });

  it("writes only the 3MF for a printer without a profile", () => {
    const value = request({ printerId: "prusa_mk4s" });
    const files = new BambuFamilyExporter(MAPPING.slicers.orcaslicer).build(
      value,
      mapper.map(value),
      "Plate",
    );

    expect(files.map((file) => file.name)).toEqual(["Plate.3mf"]);
  });
});

describe("Slicer export manager", () => {
  let folder: string;

  beforeEach(() => {
    folder = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-export-"));
  });

  afterEach(() => {
    fs.rmSync(folder, { recursive: true, force: true });
  });

  it("checks the plate without writing anything", () => {
    const check = new SlicerExportManager(TEMPLATES).check(request());

    expect(check.errors).toEqual([]);
    expect(check.versions).toEqual(["2.5"]);
    expect(check.printerProfile).toBe("Creality K1 (0.4 nozzle)");
    expect(check.filamentProfile).toBe("Generic PLA @Creality");
    expect(fs.readdirSync(folder)).toEqual([]);
  });

  it("writes the 2 files and gives the report", async () => {
    const result = await new SlicerExportManager(TEMPLATES).export(
      request(),
      path.join(folder, "Support.3mf"),
    );

    expect("report" in result).toBe(true);

    const report = (result as Extract<typeof result, { report: unknown }>).report;

    expect(fs.readdirSync(folder).sort()).toEqual([
      "Support - filament.json",
      "Support.3mf",
    ]);
    expect(report.files).toEqual(["Support.3mf", "Support - filament.json"]);
    expect(report.folder).toBe(folder);
    expect(report.presetName).toBe("Support - SlicyWeb");
    // Lot 181 (Q21 A): the process of the slicer to choose
    expect(report.processProfile).toBe("0.20mm Standard @Creality K1 (0.4 nozzle)");
    expect(report.profileFingerprint).toBeNull();
    expect(report.printer).toBe(
      `${request().printer.brand} ${request().printer.model}`,
    );
    expect(report.objects[0].name).toBe("Cube");
    // Lot 126 (Q19 A): the preset of each object, no preset of the user
    expect(report.objects[0].userPresetName).toBeNull();
    expect(report.objects[0].presetCategory).toBeTruthy();
    expect(codes(report.warnings)).toContain("EXP_007");
  });

  it("names the preset of the user of an object in the report (lot 126, Q19 A)", async () => {
    const named = withProfile(request(), 0, (profile) => {
      profile.preset = { ...profile.preset, category: "custom", name: "Mon PLA" };
    });
    const result = await new SlicerExportManager(TEMPLATES).export(
      named,
      path.join(folder, "Support.3mf"),
    );
    const report = (result as Extract<typeof result, { report: unknown }>).report;

    expect(report.objects[0]).toMatchObject({
      presetCategory: "custom",
      userPresetName: "Mon PLA",
    });
  });

  it("replaces the files of an export before", async () => {
    const manager = new SlicerExportManager(TEMPLATES);
    const file = path.join(folder, "Support.3mf");

    fs.writeFileSync(file, "old");
    await manager.export(request(), file);

    expect(fs.readFileSync(file).subarray(0, 2).toString()).toBe("PK");
    expect(fs.readdirSync(folder).some((name) => name.endsWith(".tmp"))).toBe(
      false,
    );
  });

  it("writes nothing when a Validation Rule fails", async () => {
    const result = await new SlicerExportManager(TEMPLATES).export(
      request({ boxes: [{ name: "Cube", size: 20, x: 150, y: 0 }] }),
      path.join(folder, "Support.3mf"),
    );

    expect(codes((result as { errors: ExportIssue[] }).errors)).toEqual([
      "EXP_013",
    ]);
    expect(fs.readdirSync(folder)).toEqual([]);
  });

  it("gives EXP_006 for a folder that cannot be written", async () => {
    const missing = path.join(folder, "missing");

    await expect(
      new SlicerExportManager(TEMPLATES).export(
        request(),
        path.join(missing, "Support.3mf"),
      ),
    ).rejects.toMatchObject({ code: "EXP_006" });
  });

  it("gives EXP_005 for a damaged mapping file", () => {
    const templates = path.join(folder, "templates");

    fs.mkdirSync(path.join(templates, "bambu_family"), { recursive: true });
    fs.writeFileSync(path.join(templates, "bambu_family", "mapping.json"), "{");

    expect(() => new SlicerExportManager(templates).check(request())).toThrow(
      ExportError,
    );

    fs.writeFileSync(
      path.join(templates, "bambu_family", "mapping.json"),
      JSON.stringify({ ...mapping(), version: "one" }),
    );

    try {
      new SlicerExportManager(templates).check(request());
      expect.unreachable();
    } catch (error) {
      expect((error as ExportError).code).toBe("EXP_005");
    }
  });
});
