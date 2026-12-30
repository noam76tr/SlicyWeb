/**
 * SlicyWeb
 * 3MF Painted Colors Tests
 *
 * Phase 20, subject 3 (lot 191, ADR-050; decision 199 of Noam, Q22 A to
 * Q24 A, Q36 A): the painted colors of a 3MF file, read and exported:
 * - paint_color (OrcaSlicer, Bambu Studio) and slic3rpe:mmu_segmentation
 *   (PrusaSlicer) on each triangle, the text kept as it is;
 * - the colors of the 3MF standard (basematerials, colorgroup) when the
 *   file has no settings and no paint of a slicer;
 * - the filaments the file names (project_settings.config, slic3r_pe.config);
 * - a mirrored object: a split triangle keeps its main color;
 * - an object sunk under the plate: a piece of a triangle cut takes the
 *   main color of its triangle;
 * - Cura does not read the painted colors (EXP_021).
 *
 * Based on:
 * - IMPORT_EXPORT_SPEC.md (Painted Colors Of A 3MF File)
 * - SLICER_EXPORT_SPEC.md (Painted Colors)
 * - TEST_PLAN.md (Painted Colors, lot 191)
 */

import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { ExportRequestSchema } from "../../../src/electron/ipc/ExportIPC";
import { parse3mf } from "../../../src/importer/ThreeMFParser";
import { wholePaint } from "../../../src/scene/PaintCodec";
import {
  BambuMappingSchema,
  CuraMappingSchema,
  PrusaMappingSchema,
} from "../../../src/schemas/SlicerMappingSchema";
import {
  BambuFamilyExporter,
  CONTENT_TYPES,
  RELATIONSHIPS,
} from "../../../src/slicer_export/BambuFamilyExporter";
import { CuraSettingsMapper } from "../../../src/slicer_export/CuraSettingsMapper";
import {
  PrusaFamilyExporter,
  prusaPaintCodes,
} from "../../../src/slicer_export/PrusaFamilyExporter";
import { PrusaSettingsMapper } from "../../../src/slicer_export/PrusaSettingsMapper";
import { SettingsMapper } from "../../../src/slicer_export/SettingsMapper";
import { cutPaint, cutSunkObjects } from "../../../src/slicer_export/SlicerExportManager";
import type { ExportRequest } from "../../../src/types/SlicerExport";
import {
  curaMapping,
  mapping,
  prusaMapping,
  request,
} from "../slicer_export/exportTestData";

const BAMBU = BambuMappingSchema.parse(mapping());
const PRUSA = PrusaMappingSchema.parse(prusaMapping());
const CURA = CuraMappingSchema.parse(curaMapping());

function buffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

/** A cube of 2 slots: triangle 0 split (slots 1 and 2), 1 and 2 of slot 2 */
function painted(slicer: ExportRequest["slicer"]): ExportRequest {
  const value = request({
    slicer,
    printerId: slicer === "prusaslicer" ? "prusa_core_one_plus" : "bambu_h2d",
  });
  const slot = {
    material: value.material,
    filament: value.filament,
    color: "#B4B8C0",
    colorName: "Gray",
    values: null,
  };

  return {
    ...value,
    filamentSlots: [slot, { ...slot, color: "#2E7DD7" }],
    objects: [
      {
        ...value.objects[0],
        paint: { triangles: [0, 1, 2], codes: ["841", "8", "8"] },
      },
    ],
  };
}

/** A tetrahedron written by hand: 4 triangles, attributes given by triangle */
function tetrahedron(options: {
  objectAttributes?: string;
  triangleAttributes?: string[];
  resources?: string;
  transform?: string;
  files?: Record<string, string>;
}): ArrayBuffer {
  const triangles = [
    [0, 2, 1],
    [0, 1, 3],
    [1, 2, 3],
    [0, 3, 2],
  ];
  const model =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<model unit="millimeter" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" ' +
    'xmlns:slic3rpe="http://schemas.slic3r.org/3mf/2017/06">\n' +
    " <resources>\n" +
    (options.resources ?? "") +
    `  <object id="1" type="model" ${options.objectAttributes ?? ""}>\n` +
    "   <mesh>\n    <vertices>\n" +
    '     <vertex x="0" y="0" z="0"/>\n' +
    '     <vertex x="10" y="0" z="0"/>\n' +
    '     <vertex x="0" y="10" z="0"/>\n' +
    '     <vertex x="0" y="0" z="10"/>\n' +
    "    </vertices>\n    <triangles>\n" +
    triangles
      .map(
        ([a, b, c], index) =>
          `     <triangle v1="${a}" v2="${b}" v3="${c}" ${options.triangleAttributes?.[index] ?? ""}/>\n`,
      )
      .join("") +
    "    </triangles>\n   </mesh>\n  </object>\n" +
    " </resources>\n" +
    ` <build>\n  <item objectid="1"${options.transform ? ` transform="${options.transform}"` : ""}/>\n </build>\n` +
    "</model>\n";
  const files: Record<string, Uint8Array> = {
    "[Content_Types].xml": strToU8(CONTENT_TYPES),
    "_rels/.rels": strToU8(RELATIONSHIPS),
    "3D/3dmodel.model": strToU8(model),
  };

  for (const [name, text] of Object.entries(options.files ?? {})) {
    files[name] = strToU8(text);
  }

  return buffer(zipSync(files));
}

describe("ThreeMFPaint, import (Q22 A, Q23 A)", () => {
  it("reads the paint of OrcaSlicer written by SlicyWeb, the text kept", () => {
    const value = painted("orcaslicer");
    const [model] = new BambuFamilyExporter(BAMBU.slicers.orcaslicer).build(
      value,
      new SettingsMapper(BAMBU).map(value),
      "Plate",
    );
    const text = strFromU8(unzipSync(model.bytes)["3D/3dmodel.model"]);

    expect(text.match(/paint_color="/g)).toHaveLength(3);
    expect(text).toContain('paint_color="841"');

    const result = parse3mf(buffer(model.bytes), () => {});

    expect(result.objects[0].paint).toEqual({ triangles: [0, 1, 2], codes: ["841", "8", "8"] });
  });

  it("reads and writes slic3rpe:mmu_segmentation of PrusaSlicer", () => {
    const value = painted("prusaslicer");
    const [model] = new PrusaFamilyExporter(PRUSA.slicers.prusaslicer).build(
      value,
      new PrusaSettingsMapper(PRUSA).map(value),
      "Plate",
    );
    const text = strFromU8(unzipSync(model.bytes)["3D/3dmodel.model"]);

    expect(text.match(/slic3rpe:mmu_segmentation="/g)).toHaveLength(3);

    const result = parse3mf(buffer(model.bytes), () => {});

    expect(result.objects[0].paint?.codes).toEqual(["841", "8", "8"]);
  });

  it("PrusaSlicer: a state above 15 is the slot 1", () => {
    const codes = prusaPaintCodes(
      new Map([
        [0, wholePaint(16)],
        [1, wholePaint(15)],
      ]),
    );

    expect(codes).toEqual(
      new Map([
        [0, wholePaint(1)],
        [1, wholePaint(15)],
      ]),
    );
  });

  it("refuses a wrong text: the triangle is not painted", () => {
    const result = parse3mf(
      tetrahedron({ triangleAttributes: ['paint_color="1"', 'paint_color="zz"', 'paint_color="8"'] }),
      () => {},
    );

    expect(result.objects[0].paint).toEqual({ triangles: [2], codes: ["8"] });
  });

  it("gives the colors of the 3MF standard: the most used one to the object, the others painted", () => {
    const result = parse3mf(
      tetrahedron({
        resources:
          '  <basematerials id="2">\n' +
          '   <base name="Red" displaycolor="#FF0000"/>\n' +
          '   <base name="Blue" displaycolor="#0000FFFF"/>\n' +
          "  </basematerials>\n",
        objectAttributes: 'pid="2" pindex="0"',
        triangleAttributes: ["", "", 'pid="2" p1="1"', ""],
      }),
      () => {},
    );

    expect(result.filaments?.map((filament) => filament.color)).toEqual(["#FF0000", "#0000FF"]);
    expect(result.objects[0].extruder).toBe(1);
    expect(result.objects[0].paint).toEqual({ triangles: [2], codes: [wholePaint(2)] });
  });

  it("reads the filaments named by OrcaSlicer and by PrusaSlicer", () => {
    const orca = parse3mf(
      tetrahedron({
        files: {
          "Metadata/project_settings.config": JSON.stringify({
            filament_colour: ["#FF0000", "#00FF00FF"],
            filament_type: ["PLA", "PETG"],
          }),
        },
      }),
      () => {},
    );

    expect(orca.filaments).toEqual([
      { color: "#FF0000", type: "PLA" },
      { color: "#00FF00", type: "PETG" },
    ]);

    const prusa = parse3mf(
      tetrahedron({
        files: {
          "Metadata/Slic3r_PE.config":
            "; extruder_colour = #FF0000;#00FF00\n; filament_type = PLA;PETG\n",
        },
      }),
      () => {},
    );

    expect(prusa.filaments?.map((filament) => filament.color)).toEqual(["#FF0000", "#00FF00"]);
  });

  it("a mirrored object: a split triangle keeps only its main color", () => {
    const attributes = ['paint_color="841"', 'paint_color="8"'];
    const straight = parse3mf(tetrahedron({ triangleAttributes: attributes }), () => {});
    const mirrored = parse3mf(
      tetrahedron({ triangleAttributes: attributes, transform: "-1 0 0 0 1 0 0 0 1 0 0 0" }),
      () => {},
    );

    expect(straight.objects[0].paint?.codes).toEqual(["841", "8"]);
    expect(mirrored.objects[0].paint?.codes).toEqual([wholePaint(1), "8"]);
  });
});

describe("ThreeMFPaint, export (Q24 A, Q36 A)", () => {
  it("a sunk object: the whole triangles keep their text, the pieces their main color", () => {
    expect(
      cutPaint(
        { triangles: [0, 1, 2], codes: ["841", "8", "4"] },
        Int32Array.from([0, 0, 1, 2, -1]),
        Uint8Array.from([1, 0, 0, 0, 0]),
      ),
    ).toEqual({ paint: { triangles: [0, 1, 2, 3], codes: ["841", "4", "8", "4"] } });
    expect(cutPaint({ triangles: [0], codes: ["4"] }, Int32Array.from([-1]), Uint8Array.from([0])))
      .toEqual({});

    const value = painted("orcaslicer");

    value.objects[0].transform.position.z = 4;

    const { request: cut, errors } = cutSunkObjects(value);
    const paint = cut.objects[0].paint;

    expect(errors).toEqual([]);
    expect(paint?.triangles.length).toBeGreaterThan(0);
    expect(paint!.triangles.every((triangle) => triangle < cut.objects[0].positions.length / 9))
      .toBe(true);
  });

  it("Cura does not read the painted colors: warning EXP_021", () => {
    const value = { ...painted("cura"), slicer: "cura" as const };
    const plate = new CuraSettingsMapper(CURA).map(value);

    expect(plate.warnings.find((issue) => issue.code === "EXP_021")?.params).toEqual({
      count: "1",
    });
  });

  it("the request refuses a paint outside the triangles or the slots", () => {
    const value = painted("orcaslicer");

    expect(ExportRequestSchema.safeParse(value).success).toBe(true);
    expect(
      ExportRequestSchema.safeParse({
        ...value,
        objects: [{ ...value.objects[0], paint: { triangles: [12], codes: ["8"] } }],
      }).success,
    ).toBe(false);
    expect(
      ExportRequestSchema.safeParse({
        ...value,
        objects: [{ ...value.objects[0], paint: { triangles: [0], codes: ["0C"] } }],
      }).success,
    ).toBe(false);
    expect(
      ExportRequestSchema.safeParse({ ...value, filamentSlots: undefined }).success,
    ).toBe(false);
  });
});
