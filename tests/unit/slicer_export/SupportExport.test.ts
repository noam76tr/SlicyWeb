/**
 * SlicyWeb
 * Export of the zones of support (Phase 19, subject 3, lot 182)
 *
 * Decision 187 of Noam (answers to lot 180): Q7 A, OrcaSlicer, Bambu
 * Studio and PrusaSlicer support the painted zones only; Q8 A, Cura
 * places its supports beyond 60 degrees with blockers on the zones left
 * without support; Q10 A, supports on the plate only when no zone is
 * above the object; the "No" of the user and the vase mode win.
 *
 * Based on:
 * - TEST_PLAN.md (Support Zones, lot 182)
 * - SLICER_EXPORT_SPEC.md 2.7.0 (Support Zones)
 */

import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";

import {
  BambuMappingSchema,
  CuraMappingSchema,
  PrusaMappingSchema,
} from "../../../src/schemas/SlicerMappingSchema";
import {
  BambuFamilyExporter,
  PAINT_SUPPORTS_ATTRIBUTE,
} from "../../../src/slicer_export/BambuFamilyExporter";
import {
  BLOCKER_MARGIN_MM,
  BLOCKER_NAME,
  blockerBoxes,
  CuraFamilyExporter,
} from "../../../src/slicer_export/CuraFamilyExporter";
import { CuraSettingsMapper } from "../../../src/slicer_export/CuraSettingsMapper";
import {
  PRUSA_PAINT_SUPPORTS_ATTRIBUTE,
  PrusaFamilyExporter,
} from "../../../src/slicer_export/PrusaFamilyExporter";
import { PrusaSettingsMapper } from "../../../src/slicer_export/PrusaSettingsMapper";
import {
  SettingsMapper,
  supportsOf,
} from "../../../src/slicer_export/SettingsMapper";
import { cutZones } from "../../../src/slicer_export/SlicerExportManager";
import type {
  ExportRequest,
  ExportSupports,
} from "../../../src/types/SlicerExport";

import {
  curaMapping,
  mapping,
  prusaMapping,
  request,
  withProfile,
} from "./exportTestData";

const BAMBU = BambuMappingSchema.parse(mapping());
const CURA = CuraMappingSchema.parse(curaMapping());
const PRUSA = PrusaMappingSchema.parse(prusaMapping());

function unzip(bytes: Uint8Array): Record<string, string> {
  return Object.fromEntries(
    Object.entries(unzipSync(bytes)).map(([name, data]) => [
      name,
      strFromU8(data),
    ]),
  );
}

/** The request with these zones of support on its first object */
function withSupports(
  value: ExportRequest,
  supports: Partial<ExportSupports> = {},
): ExportRequest {
  const [first, ...others] = value.objects;

  return {
    ...value,
    objects: [
      {
        ...first,
        supports: {
          enabled: true,
          zones: [Uint32Array.of(0, 1)],
          blocked: [],
          onPart: false,
          ...supports,
        },
      },
      ...others,
    ],
  };
}

/** Tree supports on the first object, as a recommendation with supports */
function treeSupports(value: ExportRequest): ExportRequest {
  return withProfile(value, 0, (profile) => {
    profile.supports = { enabled: true, type: "tree" };
  });
}

/** The metadata of the object id of model_settings.config */
function bambuObject(config: string, id: number): Record<string, string> {
  const block = config.split(`<object id="${id}">`)[1].split("<part")[0];

  return Object.fromEntries(
    [...block.matchAll(/<metadata key="([^"]+)" value="([^"]*)"\/>/g)].map(
      (match) => [match[1], match[2]],
    ),
  );
}

describe("Supports of an object in the slicer (Q7 A)", () => {
  it("the zones decide: supports with zones, none without, even when the recommendation says otherwise", () => {
    const value = withProfile(request(), 0, (profile) => {
      profile.supports = { enabled: false, type: "tree" };
    });

    expect(supportsOf(withSupports(value).objects[0]).enabled).toBe(true);
    expect(
      supportsOf(withSupports(treeSupports(request()), { enabled: false, zones: [] }).objects[0]).enabled,
    ).toBe(false);
  });

  it("without zones sent (no analysis yet): the recommendation, the slicer places them", () => {
    const supports = supportsOf(treeSupports(request()).objects[0]);

    expect(supports).toMatchObject({ enabled: true, type: "tree", zones: null });
  });

  it("never with the vase mode", () => {
    const value = withProfile(withSupports(request()), 0, (profile) => {
      profile.vaseMode = true;
    });

    expect(supportsOf(value.objects[0])).toMatchObject({ enabled: false, zones: null });
  });
});

describe("OrcaSlicer and Bambu Studio: the painted zones only (Q7 A, Q10 A)", () => {
  const mapper = new SettingsMapper(BAMBU);

  for (const slicer of ["orcaslicer", "bambustudio"] as const) {
    it(`${slicer}: support type manual, on the plate only, 2 triangles painted "enforcer"`, () => {
      const value = withSupports(treeSupports(request({ slicer })));
      const plate = mapper.map(value);
      const model = unzip(
        new BambuFamilyExporter(BAMBU.slicers[slicer]).build(value, plate, "Plate")[0].bytes,
      );
      const settings = bambuObject(model["Metadata/model_settings.config"], 1);

      expect(settings.enable_support).toBe("1");
      expect(settings.support_type).toBe("tree(manual)");
      expect(settings.support_on_build_plate_only).toBe("1");
      expect(
        model["3D/3dmodel.model"].match(new RegExp(`${PAINT_SUPPORTS_ATTRIBUTE}="4"`, "g")),
      ).toHaveLength(2);
    });
  }

  it("a zone above the object: supports on it too; standard: normal(manual)", () => {
    const value = withProfile(
      withSupports(request(), { onPart: true }),
      0,
      (profile) => {
        profile.supports = { enabled: true, type: "standard" };
      },
    );
    const settings = mapper.map(value).objects[0].settings;

    expect(settings.support_type).toBe("normal(manual)");
    expect(settings.support_on_build_plate_only).toBe("0");
  });

  it("the user chose No: no support, nothing painted", () => {
    const value = withSupports(treeSupports(request()), { enabled: false });
    const plate = mapper.map(value);
    const model = unzip(
      new BambuFamilyExporter(BAMBU.slicers.orcaslicer).build(value, plate, "Plate")[0].bytes,
    );

    expect(plate.objects[0].settings.enable_support).toBe("0");
    expect(plate.objects[0].settings.support_type).toBeUndefined();
    expect(model["3D/3dmodel.model"]).not.toContain(PAINT_SUPPORTS_ATTRIBUTE);
  });

  it("without zones sent: the automatic supports of before", () => {
    const settings = mapper.map(treeSupports(request())).objects[0].settings;

    expect(settings.support_type).toBe("tree(auto)");
    expect(settings.support_on_build_plate_only).toBeUndefined();
  });
});

describe("PrusaSlicer: the painted zones only (Q7 A, Q10 A)", () => {
  it("supports in the enforcers only, on the plate only, 2 triangles painted", () => {
    const value = withSupports(treeSupports(request({ slicer: "prusaslicer" })));
    const plate = new PrusaSettingsMapper(PRUSA).map(value);
    const model = unzip(
      new PrusaFamilyExporter(PRUSA.slicers.prusaslicer).build(value, plate, "Plate")[0].bytes,
    );
    const config = model["Metadata/Slic3r_PE_model.config"];

    expect(config).toContain('key="support_material" value="1"');
    expect(config).toContain('key="support_material_auto" value="0"');
    expect(config).toContain('key="support_material_buildplate_only" value="1"');
    expect(
      model["3D/3dmodel.model"].match(new RegExp(`${PRUSA_PAINT_SUPPORTS_ATTRIBUTE}="4"`, "g")),
    ).toHaveLength(2);
  });
});

describe("Cura: its supports beyond 60 degrees and blockers (Q8 A)", () => {
  const cura = (): ExportRequest =>
    treeSupports(request({ slicer: "cura", printerId: "creality_ender3_v2" }));

  it("the angle of SlicyWeb on the object; a blocker on a zone left without support", () => {
    // Triangles 0 and 1: one face of the cube of 20 mm, left without support
    const value = withSupports(cura(), {
      zones: [],
      blocked: [Uint32Array.of(0, 1)],
    });
    const plate = new CuraSettingsMapper(CURA).map(value);
    const files = new CuraFamilyExporter(CURA.slicers.cura).build(value, plate, "Plate");
    const model = unzip(files[0].bytes)["3D/3dmodel.model"];

    expect(plate.objects[0].settings.support_angle).toBe("60");
    expect(plate.objects[0].settings.support_enable).toBe("True");
    expect(model).toContain(`name="${BLOCKER_NAME}"`);
    expect(model).toContain('<metadata name="cura:anti_overhang_mesh" preserve="true" type="xs:string">True</metadata>');
    expect(model).toContain('<metadata name="cura:drop_to_buildplate" preserve="true" type="xs:string">False</metadata>');
    // One object and one blocker on the plate
    expect(model.match(/<item /g)).toHaveLength(2);
  });

  it("the box of a blocker: the zone with a margin of 1 mm, where it stands on the plate", () => {
    const value = withSupports(cura(), { zones: [], blocked: [Uint32Array.of(0, 1)] });
    const object = value.objects[0];
    const [box] = blockerBoxes(object);
    const { position } = object.transform;

    expect(box).toBeDefined();
    // The face of the triangles 0 and 1 is a face of the cube of 20 mm
    const sizes = [0, 1, 2].map((axis) => box.max[axis] - box.min[axis]);

    expect(sizes.sort((a, b) => a - b)).toEqual([
      2 * BLOCKER_MARGIN_MM,
      20 + 2 * BLOCKER_MARGIN_MM,
      20 + 2 * BLOCKER_MARGIN_MM,
    ].map((size) => expect.closeTo(size, 4)));
    expect((box.min[0] + box.max[0]) / 2).not.toBeNaN();
    expect(Math.abs((box.min[0] + box.max[0]) / 2 - position.x)).toBeLessThanOrEqual(10 + 1e-4);
  });

  it("no blocker over a zone supported, nor on an object without supports", () => {
    const over = withSupports(cura(), {
      zones: [Uint32Array.of(0)],
      blocked: [Uint32Array.of(1)],
    });
    const off = withSupports(cura(), { enabled: false, blocked: [Uint32Array.of(0, 1)] });

    expect(blockerBoxes(over.objects[0])).toEqual([]);
    expect(blockerBoxes(off.objects[0])).toEqual([]);
  });
});

describe("Sunk object (lot 139): the zones follow their triangles in the cut", () => {
  it("each triangle of the cut from a triangle of the zone; a zone left empty is dropped", () => {
    const source = Int32Array.of(0, 2, 2, -1, 5);

    expect(
      cutZones([Uint32Array.of(2), Uint32Array.of(5, 0), Uint32Array.of(7)], source).map(
        (zone) => Array.from(zone),
      ),
    ).toEqual([[1, 2], [0, 4]]);
  });
});
