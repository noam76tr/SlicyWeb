/**
 * SlicyWeb
 * 3MF Parts Tests
 *
 * Phase 20, subject 2 (lot 190, ADR-050; decision 199 of Noam, Q20 A): the
 * parts of an object of a 3MF file and the filament (extruder) of the
 * object and of each part, as OrcaSlicer, Bambu Studio and PrusaSlicer
 * write them:
 * - OrcaSlicer and Bambu Studio: an object made of components, each part
 *   an object of its own, "extruder" in Metadata/model_settings.config;
 * - PrusaSlicer: one mesh, the volumes by their triangles (firstid,
 *   lastid) in Metadata/Slic3r_PE_model.config;
 * - the parts that are not printed (modifiers, support blockers and
 *   enforcers, negative volumes) are left out (MF_006).
 * The files are written by the exporters of SlicyWeb (the formats read in
 * the code of the slicers, lot 190) and by hand for a modifier.
 *
 * Based on:
 * - IMPORT_EXPORT_SPEC.md 3.13.0 (Parts And Filaments Of A 3MF File)
 * - TEST_PLAN.md (Filaments Of Each Object, lot 190)
 */

import { strToU8, unzipSync, zipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { parse3mf } from "../../../src/importer/ThreeMFParser";
import { BambuMappingSchema, PrusaMappingSchema } from "../../../src/schemas/SlicerMappingSchema";
import { BambuFamilyExporter } from "../../../src/slicer_export/BambuFamilyExporter";
import { PrusaFamilyExporter } from "../../../src/slicer_export/PrusaFamilyExporter";
import { PrusaSettingsMapper } from "../../../src/slicer_export/PrusaSettingsMapper";
import { SettingsMapper } from "../../../src/slicer_export/SettingsMapper";
import type { ExportRequest } from "../../../src/types/SlicerExport";
import { mapping, prusaMapping, request } from "../slicer_export/exportTestData";

const BAMBU = BambuMappingSchema.parse(mapping());
const PRUSA = PrusaMappingSchema.parse(prusaMapping());

function buffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

/** A plate of one object of two closed cubes (slot 1, slot 3), and a cube of slot 2 */
function plate(slicer: ExportRequest["slicer"]): ExportRequest {
  const value = request({
    slicer,
    printerId: slicer === "prusaslicer" ? "prusa_core_one_plus" : "bambu_h2d",
    boxes: [
      { name: "Robot", size: 20, x: -30, y: 0 },
      { name: "Cube", size: 20, x: 30, y: 0 },
    ],
  });
  const [first, second] = value.objects;
  const slot = {
    material: value.material,
    filament: value.filament,
    color: "#B4B8C0",
    colorName: "Gray",
    values: null,
  };

  return {
    ...value,
    filamentSlots: [slot, { ...slot, color: "#2E7DD7" }, { ...slot, color: "#F2C94C" }],
    objects: [
      {
        ...first,
        positions: Float32Array.from([...first.positions, ...first.positions]),
        parts: [
          { name: "Body", triangleStart: 0, triangleCount: 12, filamentSlot: 1 },
          { name: "Eyes", triangleStart: 12, triangleCount: 12, filamentSlot: 3 },
        ],
      },
      { ...second, filamentSlot: 2 },
    ],
  };
}

describe("ThreeMFParts (Q20 A)", () => {
  it("reads the parts and extruders of OrcaSlicer and Bambu Studio (components)", () => {
    const value = plate("orcaslicer");
    const [model] = new BambuFamilyExporter(BAMBU.slicers.orcaslicer).build(
      value,
      new SettingsMapper(BAMBU).map(value),
      "Plate",
    );
    const result = parse3mf(buffer(model.bytes), () => {});

    expect(result.objects.map((object) => object.name)).toEqual(["Robot", "Cube"]);
    expect(result.objects[0].triangleCount).toBe(24);
    expect(result.objects[0].parts).toEqual([
      { name: "Body", triangleStart: 0, triangleCount: 12, extruder: 1 },
      { name: "Eyes", triangleStart: 12, triangleCount: 12, extruder: 3 },
    ]);
    expect(result.objects[1].parts).toBeNull();
    expect(result.objects[1].extruder).toBe(2);
    expect(result.partsSkipped).toBe(0);
  });

  it("reads the volumes and extruders of PrusaSlicer", () => {
    const value = plate("prusaslicer");
    const [model] = new PrusaFamilyExporter(PRUSA.slicers.prusaslicer).build(
      value,
      new PrusaSettingsMapper(PRUSA).map(value),
      "Plate",
    );
    const result = parse3mf(buffer(model.bytes), () => {});

    expect(result.objects[0].parts?.map((part) => [part.name, part.triangleCount, part.extruder]))
      .toEqual([
        ["Body", 12, 1],
        ["Eyes", 12, 3],
      ]);
    expect(result.objects[1].extruder).toBe(2);
  });

  it("leaves out a modifier of PrusaSlicer: its triangles are not imported (MF_006)", () => {
    const value = plate("prusaslicer");
    const [model] = new PrusaFamilyExporter(PRUSA.slicers.prusaslicer).build(
      value,
      new PrusaSettingsMapper(PRUSA).map(value),
      "Plate",
    );
    const files = unzipSync(model.bytes);
    const config = new TextDecoder()
      .decode(files["Metadata/Slic3r_PE_model.config"])
      .replace(
        '<metadata type="volume" key="name" value="Eyes"/>',
        '<metadata type="volume" key="name" value="Eyes"/>\n   <metadata type="volume" key="volume_type" value="ParameterModifier"/>',
      );

    files["Metadata/Slic3r_PE_model.config"] = strToU8(config);

    const result = parse3mf(buffer(zipSync(files)), () => {});

    expect(result.partsSkipped).toBe(1);
    expect(result.objects[0].triangleCount).toBe(12);
    expect(result.objects[0].parts).toBeNull();
  });

  it("a 3MF file of geometry only: no parts, no extruder", () => {
    const value = request({ slicer: "orcaslicer" });
    const [model] = new BambuFamilyExporter(BAMBU.slicers.orcaslicer).build(
      value,
      new SettingsMapper(BAMBU).map(value),
      "Plate",
    );
    const files = unzipSync(model.bytes);

    delete files["Metadata/model_settings.config"];

    const result = parse3mf(buffer(zipSync(files)), () => {});

    expect(result.objects[0].parts).toBeNull();
    expect(result.objects[0].extruder).toBeNull();
  });
});
