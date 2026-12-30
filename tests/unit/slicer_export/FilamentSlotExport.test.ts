/**
 * SlicyWeb
 * Export of the filaments of each object and part (Phase 20, subject 2,
 * lot 190)
 *
 * Decision 199 of Noam (answers to lot 188): Q20 A, the parts of a 3MF
 * file keep their filament; Q27 A, OrcaSlicer and Bambu Studio get one
 * filament profile per slot, in its color, and the extruder of each
 * object and part; Q35 A, PrusaSlicer gets the extruder of each volume;
 * Q36 A, Cura gives a mesh to an extruder only on a printer with enough
 * heads (EXP_019 otherwise); slots without a material stop the export
 * (EXP_020).
 *
 * Based on:
 * - TEST_PLAN.md (Filaments Of Each Object, lot 190)
 * - SLICER_EXPORT_SPEC.md 2.9.0 (Filament Slots)
 */

import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { RecommendationEngine } from "../../../src/recommendation_engine/RecommendationEngine";
import {
  BambuMappingSchema,
  CuraMappingSchema,
  PrusaMappingSchema,
} from "../../../src/schemas/SlicerMappingSchema";
import {
  BAMBU_FILAMENT_COLOUR_KEY,
  BambuFamilyExporter,
  slotFilamentFileName,
} from "../../../src/slicer_export/BambuFamilyExporter";
import { ExportReportBuilder } from "../../../src/slicer_export/ExportReportBuilder";
import { ExportValidator } from "../../../src/slicer_export/ExportValidator";
import { CuraFamilyExporter } from "../../../src/slicer_export/CuraFamilyExporter";
import { CuraSettingsMapper } from "../../../src/slicer_export/CuraSettingsMapper";
import { PrusaFamilyExporter } from "../../../src/slicer_export/PrusaFamilyExporter";
import { PrusaSettingsMapper } from "../../../src/slicer_export/PrusaSettingsMapper";
import { SettingsMapper } from "../../../src/slicer_export/SettingsMapper";
import { cutSunkObjects } from "../../../src/slicer_export/SlicerExportManager";
import type {
  ExportFilamentSlot,
  ExportRequest,
} from "../../../src/types/SlicerExport";
import { material } from "../project/projectTestData";

import {
  curaMapping,
  mapping,
  prusaMapping,
  request,
  type RequestOptions,
} from "./exportTestData";

const BAMBU = BambuMappingSchema.parse(mapping());
const CURA = CuraMappingSchema.parse(curaMapping());
const PRUSA = PrusaMappingSchema.parse(prusaMapping());

function unzip(bytes: Uint8Array): Record<string, string> {
  return Object.fromEntries(
    Object.entries(unzipSync(bytes)).map(([name, data]) => [name, strFromU8(data)]),
  );
}

function json(bytes: Uint8Array): Record<string, unknown> {
  return JSON.parse(strFromU8(bytes)) as Record<string, unknown>;
}

/** Slot 1 of the request, then PETG blue */
function slotsOf(value: ExportRequest): ExportFilamentSlot[] {
  const petg = material("petg");

  return [
    {
      material: value.material,
      filament: value.filament,
      color: "#B4B8C0",
      colorName: "Gris",
      values: null,
    },
    {
      material: petg,
      filament: null,
      color: "#2E7DD7",
      colorName: "Bleu",
      values: new RecommendationEngine().filamentValues(value.printer, petg, null),
    },
  ];
}

/**
 * Two cubes: the first in slot 1, the second in slot 2; with parts, the
 * first object is two closed cubes of 12 triangles (slot 1, slot 2)
 */
function twoSlots(options: RequestOptions = {}, parts = false): ExportRequest {
  const value = request({
    ...options,
    boxes: [
      { name: "Cube A", size: 20, x: -30, y: 0 },
      { name: "Cube B", size: 20, x: 30, y: 0 },
    ],
  });
  const [first, second] = value.objects;

  return {
    ...value,
    filamentSlots: slotsOf(value),
    objects: [
      parts
        ? {
            ...first,
            positions: Float32Array.from([...first.positions, ...first.positions]),
            filamentSlot: 1,
            parts: [
              { name: "Bottom", triangleStart: 0, triangleCount: 12, filamentSlot: 1 },
              { name: "Top", triangleStart: 12, triangleCount: 12, filamentSlot: 2 },
            ],
          }
        : { ...first, filamentSlot: 1 },
      { ...second, filamentSlot: 2 },
    ],
  };
}

describe("OrcaSlicer and Bambu Studio (Q27 A)", () => {
  it("one filament profile per slot, in its color, and the extruder of each object", () => {
    const value = twoSlots({ printerId: "bambu_h2d" });
    const plate = new SettingsMapper(BAMBU).map(value);
    const files = new BambuFamilyExporter(BAMBU.slicers.orcaslicer).build(
      value,
      plate,
      "Plate",
    );

    expect(files.map((file) => file.name)).toEqual([
      "Plate.3mf",
      slotFilamentFileName("Plate", 1),
      slotFilamentFileName("Plate", 2),
    ]);

    const second = json(files[2].bytes);

    expect(second.inherits).toBe("Generic PETG @BBL H2D");
    expect(second.name).toBe("Plate - SlicyWeb 2 PETG Bleu");
    expect(second[BAMBU_FILAMENT_COLOUR_KEY]).toEqual(["#2E7DD7"]);
    expect(json(files[1].bytes).inherits).toBe("Generic PLA @BBL H2D");

    const config = unzip(files[0].bytes)["Metadata/model_settings.config"];

    expect(config).toContain('<object id="2">');
    expect(config.split('<metadata key="extruder" value="2"/>').length - 1).toBe(1);
    expect(config.split('<metadata key="extruder" value="1"/>').length - 1).toBe(1);
  });

  it("the parts of an object: one object each, joined by components, each with its extruder", () => {
    const value = twoSlots({ printerId: "bambu_h2d" }, true);
    const plate = new SettingsMapper(BAMBU).map(value);
    const [model] = new BambuFamilyExporter(BAMBU.slicers.bambustudio).build(
      value,
      plate,
      "Plate",
    );
    const files = unzip(model.bytes);
    const xml = files["3D/3dmodel.model"];
    const config = files["Metadata/model_settings.config"];

    // Parts after the objects of the plate: ids 3 and 4
    expect(xml).toContain('<object id="3" name="Bottom" type="model">');
    expect(xml).toContain('<object id="4" name="Top" type="model">');
    expect(xml).toMatch(
      /<object id="1" name="Cube A" type="model">\s*<components>\s*<component objectid="3"\/>\s*<component objectid="4"\/>/,
    );
    expect(xml.split("<triangle ").length - 1).toBe(36);
    expect(config).toMatch(
      /<part id="4" subtype="normal_part">\s*<metadata key="name" value="Top"\/>\s*<metadata key="extruder" value="2"\/>/,
    );
    expect(xml).toContain('<item objectid="1"');
    expect(xml).not.toContain('<item objectid="3"');
  });

  it("a slot without a generic filament for the printer: EXP_016, no file for it", () => {
    const value = twoSlots({ printerId: "bambu_h2d" });
    const without = structuredClone(BAMBU);

    delete (without.slicers.orcaslicer.printers.bambu_h2d.filaments as Record<string, string>)
      .PETG;

    const plate = new SettingsMapper(without).map(value);

    expect(plate.warnings.find((issue) => issue.key === "export.issue.noSlotFilament")?.params)
      .toMatchObject({ number: "2", material: "PETG" });
    expect(
      new BambuFamilyExporter(without.slicers.orcaslicer)
        .build(value, plate, "Plate")
        .map((file) => file.name),
    ).toEqual(["Plate.3mf", slotFilamentFileName("Plate", 1)]);
  });

  it("one slot: the files of before (one filament file, no extruder)", () => {
    const value = request({ printerId: "bambu_h2d" });
    const plate = new SettingsMapper(BAMBU).map(value);
    const files = new BambuFamilyExporter(BAMBU.slicers.orcaslicer).build(
      value,
      plate,
      "Plate",
    );

    expect(files.map((file) => file.name)).toEqual(["Plate.3mf", "Plate - filament.json"]);
    expect(unzip(files[0].bytes)["Metadata/model_settings.config"]).not.toContain(
      'key="extruder"',
    );
    expect(plate.filaments).toBeUndefined();
  });
});

describe("PrusaSlicer (Q35 A)", () => {
  it("one volume per part, each with its extruder; the object with the slot of its first part", () => {
    const value = twoSlots({ slicer: "prusaslicer", printerId: "prusa_core_one_plus" }, true);
    const plate = new PrusaSettingsMapper(PRUSA).map(value);
    const [model] = new PrusaFamilyExporter(PRUSA.slicers.prusaslicer).build(
      value,
      plate,
      "Plate",
    );
    const config = unzip(model.bytes)["Metadata/Slic3r_PE_model.config"];

    expect(config).toMatch(
      /<volume firstid="0" lastid="11">\s*<metadata type="volume" key="name" value="Bottom"\/>\s*<metadata type="volume" key="extruder" value="1"\/>/,
    );
    expect(config).toMatch(
      /<volume firstid="12" lastid="23">\s*<metadata type="volume" key="name" value="Top"\/>\s*<metadata type="volume" key="extruder" value="2"\/>/,
    );
    expect(config).toContain('<metadata type="object" key="extruder" value="2"/>');
  });
});

describe("Cura (Q36 A)", () => {
  it("a printer with two heads: the extruder of each object (from 0), the parts as meshes of a group", () => {
    const value = twoSlots({ slicer: "cura", printerId: "ultimaker_s5" }, true);
    const plate = new CuraSettingsMapper(CURA).map(value);

    expect(plate.extruders).toBe(true);
    expect(plate.warnings.map((issue) => issue.code)).not.toContain("EXP_019");

    const [model] = new CuraFamilyExporter(CURA.slicers.cura).build(value, plate, "Plate");
    const xml = unzip(model.bytes)["3D/3dmodel.model"];

    expect(xml).toMatch(/<object id="1" name="Cube A" type="model">\s*<components>/);
    expect(xml).toMatch(
      /<object id="4" name="Top" type="model">\s*<metadatagroup>[\s\S]*?cura:extruder_nr" preserve="true" type="xs:string">1</,
    );
    expect(xml).toMatch(
      /<object id="2" name="Cube B" type="model">\s*<metadatagroup>[\s\S]*?cura:extruder_nr" preserve="true" type="xs:string">1</,
    );
    // Each mesh of the group has the settings of the object
    expect(xml.match(/<object id="3"[\s\S]*?<\/object>/)?.[0]).toContain("cura:wall_line_count");

    const report = ExportReportBuilder.build(value, ["5.13.0"], plate, [], "", "Plate");

    expect(report.filamentSlots.map((slot) => slot.slot)).toEqual([1, 2]);
  });

  it("a printer with one head: one filament for the plate, EXP_019, no slot to choose", () => {
    const value = twoSlots({ slicer: "cura", printerId: "creality_k1" });
    const plate = new CuraSettingsMapper(CURA).map(value);
    const [model] = new CuraFamilyExporter(CURA.slicers.cura).build(value, plate, "Plate");

    expect(plate.extruders).toBe(false);
    expect(plate.warnings.map((issue) => issue.code)).toContain("EXP_019");
    expect(unzip(model.bytes)["3D/3dmodel.model"]).not.toContain("extruder_nr");
    expect(
      ExportReportBuilder.build(value, [], plate, [], "", "Plate").filamentSlots,
    ).toEqual([]);
  });
});

describe("Rules of the slots", () => {
  it("a slot without a material stops the export (EXP_020)", () => {
    const value = twoSlots();

    value.filamentSlots![1] = { ...value.filamentSlots![1], material: null, values: null };

    const issues = new ExportValidator().validate(value);

    expect(issues.map((issue) => issue.code)).toContain("EXP_020");
    expect(issues.find((issue) => issue.code === "EXP_020")?.params).toEqual({ number: "2" });
  });

  it("a sunk object with parts: each part cut on its own, closed, with its slot", () => {
    const value = twoSlots({ printerId: "bambu_h2d" }, true);
    const first = value.objects[0];

    // 5 mm under the plate
    value.objects[0] = {
      ...first,
      transform: { ...first.transform, position: { ...first.transform.position, z: 5 } },
    };

    const { request: cut, errors } = cutSunkObjects(value);
    const parts = cut.objects[0].parts!;

    expect(errors).toEqual([]);
    expect(parts.map((part) => part.filamentSlot)).toEqual([1, 2]);
    expect(parts[0].triangleStart).toBe(0);
    expect(parts[1].triangleStart).toBe(parts[0].triangleCount);
    expect(parts[0].triangleCount + parts[1].triangleCount).toBe(
      cut.objects[0].positions.length / 9,
    );
  });

  it("the values of a slot follow its material and stay within the printer", () => {
    const value = request({ printerId: "bambu_h2d" });
    const values = new RecommendationEngine().filamentValues(
      value.printer,
      material("petg"),
      null,
    );

    expect(values).not.toBeNull();
    expect(values!.temperature.nozzle).toBeLessThanOrEqual(
      value.printer.thermal.maxNozzleTemp ?? Infinity,
    );
    expect(values!.temperature.nozzle).toBeGreaterThan(
      new RecommendationEngine().filamentValues(value.printer, material("pla"), null)!
        .temperature.nozzle,
    );
  });
});
