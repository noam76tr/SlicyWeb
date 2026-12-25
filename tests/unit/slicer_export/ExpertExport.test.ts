/**
 * SlicyWeb
 * Expert settings of the export (Phase 19, subject 4, lot 183)
 *
 * Decision 187 of Noam (answers to lot 180), Q14 to Q20 A: seam in a
 * corner for a mechanical part, at the back with a scarf joint for a
 * figurine or a vase; variable layer height computed per object; ironing
 * of the highest top when it covers 15 % of the footprint, never for a
 * figurine; 2 walls more where the object is thin or narrow; the outer
 * wall of a small part at half speed; precise outer wall (OrcaSlicer) for
 * a mechanical part. Only choices and computations of SlicyWeb (Q20 A).
 *
 * Based on:
 * - TEST_PLAN.md (Expert Settings, lot 183)
 * - SLICER_EXPORT_SPEC.md 2.8.0 (Expert Settings)
 */

import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";

import {
  BambuMappingSchema,
  CuraMappingSchema,
  PrusaMappingSchema,
} from "../../../src/schemas/SlicerMappingSchema";
import {
  BAMBU_LAYER_HEIGHTS_FILE,
  BAMBU_LAYER_RANGES_FILE,
  BambuFamilyExporter,
  layerConfigRanges,
  layerHeightsProfile,
} from "../../../src/slicer_export/BambuFamilyExporter";
import {
  CURA_ADAPTIVE_SUFFIX,
  CuraSettingsMapper,
} from "../../../src/slicer_export/CuraSettingsMapper";
import {
  EXTRA_WALLS,
  allVariableLayers,
  expertCodes,
  VARIABLE_LAYERS_TREE_STYLE,
  dropsVariableLayers,
  expertPlanOf,
  sections,
  thinnestLayer,
  writtenCodes,
} from "../../../src/slicer_export/ExpertSettings";
import { ExportReportBuilder } from "../../../src/slicer_export/ExportReportBuilder";
import {
  PRUSA_LAYER_HEIGHTS_FILE,
  PRUSA_LAYER_RANGES_FILE,
  PrusaFamilyExporter,
} from "../../../src/slicer_export/PrusaFamilyExporter";
import { PrusaSettingsMapper } from "../../../src/slicer_export/PrusaSettingsMapper";
import { SettingsMapper } from "../../../src/slicer_export/SettingsMapper";
import type { ClassificationCategory } from "../../../src/types/Classification";
import type {
  ExportObject,
  ExportRequest,
  ExportSupports,
} from "../../../src/types/SlicerExport";
import { box, sphere } from "../classification_engine/testModels";

import { curaMapping, mapping, prusaMapping, request } from "./exportTestData";

const BAMBU = BambuMappingSchema.parse(mapping());
const CURA = CuraMappingSchema.parse(curaMapping());
const PRUSA = PrusaMappingSchema.parse(prusaMapping());
const NOZZLE = 0.4;

function unzip(bytes: Uint8Array): Record<string, string> {
  return Object.fromEntries(
    Object.entries(unzipSync(bytes)).map(([name, data]) => [name, strFromU8(data)]),
  );
}

type Shape = "cube" | "sphere" | "stem" | "wall" | "small";

/** Triangles of the test shapes (mm, closed, outward) */
function shape(kind: Shape): Float32Array {
  switch (kind) {
    case "cube":
      return Float32Array.from(box([0, 0, 0], [30, 30, 30]));
    case "sphere":
      return Float32Array.from(sphere(15, 48, 24));
    case "stem":
      // A table: a plate, a narrow stem of 4 x 4 mm, a plate on top
      return Float32Array.from([
        ...box([0, 0, 0], [30, 30, 10]),
        ...box([13, 13, 10], [17, 17, 20]),
        ...box([0, 0, 20], [30, 30, 30]),
      ]);
    case "wall":
      return Float32Array.from(box([0, 0, 0], [40, 1, 20]));
    case "small":
      return Float32Array.from(box([0, 0, 0], [10, 10, 10]));
  }
}

/** The first object of the request with this shape and this category */
function objectOf(
  value: ExportRequest,
  kind: Shape,
  category: ClassificationCategory,
  index = 0,
): ExportObject {
  const copy = structuredClone(value.objects[0]);

  copy.objectId = `object-${index + 1}`;
  copy.positions = shape(kind);
  copy.transform = {
    position: { x: index * 50, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  };
  copy.recommendation!.classification.category = category;

  return copy;
}

/** A request whose objects have these shapes and categories */
function requestOf(
  slicer: ExportRequest["slicer"],
  objects: [Shape, ClassificationCategory][],
): ExportRequest {
  // A printer known by Cura (Ender-3 V2), so that Cura gets the plate
  const value = request(
    slicer === "cura" ? { slicer, printerId: "creality_ender3_v2" } : { slicer },
  );

  return {
    ...value,
    objects: objects.map(([kind, category], index) =>
      objectOf(value, kind, category, index),
    ),
  };
}

describe("The expert plan of an object (Q14 to Q19 A)", () => {
  it("a mechanical part: seam in a corner, precise outer wall, no scarf", () => {
    const plan = expertPlanOf(objectOf(request(), "cube", "mechanical_part"), NOZZLE);

    expect(plan.seam).toBe("corner");
    expect(plan.preciseWall).toBe(true);
    expect(plan.scarf).toBe(false);
  });

  it("a figurine or a vase: seam at the back and scarf joint", () => {
    for (const category of ["figurine", "vase", "decorative_object"] as const) {
      const plan = expertPlanOf(objectOf(request(), "sphere", category), NOZZLE);

      expect(plan.seam).toBe("back");
      expect(plan.scarf).toBe(true);
      expect(plan.preciseWall).toBe(false);
    }
  });

  it("an unknown object: the seam of the slicer", () => {
    expect(expertPlanOf(objectOf(request(), "cube", "unknown"), NOZZLE).seam).toBeNull();
  });

  it("ironing: a flat top over 15 % of the footprint, never for a figurine", () => {
    expect(expertPlanOf(objectOf(request(), "cube", "mechanical_part"), NOZZLE).ironing).toBe(true);
    expect(expertPlanOf(objectOf(request(), "cube", "figurine"), NOZZLE).ironing).toBe(false);
    // A sphere has no flat top
    expect(expertPlanOf(objectOf(request(), "sphere", "prototype"), NOZZLE).ironing).toBe(false);
  });

  it("variable layers: on a sphere, between the thinnest layer and the layer height; none on a cube", () => {
    const object = objectOf(request(), "sphere", "figurine");
    const layer = object.recommendation!.recommendedProfile.quality.layerHeight;
    const profile = expertPlanOf(object, NOZZLE).layerProfile!;

    expect(profile).not.toBeNull();
    expect(profile.length % 2).toBe(0);
    expect(profile[0]).toBe(0);
    expect(profile[profile.length - 2]).toBeCloseTo(30, 1);

    const heights = profile.filter((_, index) => index % 2 === 1);

    expect(Math.min(...heights)).toBeGreaterThanOrEqual(thinnestLayer(NOZZLE));
    expect(Math.min(...heights)).toBeLessThan(layer);
    expect(Math.max(...heights)).toBeLessThanOrEqual(layer);
    // Heights rise from bottom to top, never back down
    for (let index = 2; index < profile.length; index += 2) {
      expect(profile[index]).toBeGreaterThanOrEqual(profile[index - 2]);
    }

    expect(expertPlanOf(objectOf(request(), "cube", "figurine"), NOZZLE).layerProfile).toBeNull();
  });

  it("the thinnest layer: a quarter of the nozzle, never under 0.08 mm", () => {
    expect(thinnestLayer(0.4)).toBe(0.1);
    expect(thinnestLayer(0.6)).toBe(0.15);
    expect(thinnestLayer(0.2)).toBe(0.08);
  });

  it("a narrow stem: 2 walls more in its height range only", () => {
    const plan = expertPlanOf(objectOf(request(), "stem", "mechanical_part"), NOZZLE);

    expect(plan.strongerObject).toBe(false);
    expect(plan.fragileRanges).toHaveLength(1);
    expect(plan.fragileRanges[0].minZ).toBeGreaterThanOrEqual(8);
    expect(plan.fragileRanges[0].minZ).toBeLessThanOrEqual(10);
    expect(plan.fragileRanges[0].maxZ).toBeGreaterThanOrEqual(20);
    expect(plan.fragileRanges[0].maxZ).toBeLessThanOrEqual(22);
  });

  it("a thin wall over the whole height: the whole object", () => {
    const plan = expertPlanOf(objectOf(request(), "wall", "mechanical_part"), NOZZLE);

    expect(plan.strongerObject).toBe(true);
    expect(plan.fragileRanges).toEqual([]);
  });

  it("the sections of a cube: its area and its outline at each height", () => {
    const placed = Float64Array.from(shape("cube"));
    const list = sections(placed, 30);

    expect(list.length).toBeGreaterThan(10);
    for (const section of list) {
      expect(section.area).toBeCloseTo(900, 3);
      expect(section.perimeter).toBeCloseTo(120, 3);
    }
  });

  it("a small part (under 15 x 15 mm): small, a large cube with long layers is not", () => {
    expect(expertPlanOf(objectOf(request(), "small", "mechanical_part"), NOZZLE).smallPart).toBe(true);

    const large = objectOf(request(), "cube", "mechanical_part");

    large.transform.scale = { x: 4, y: 4, z: 1 };
    expect(expertPlanOf(large, NOZZLE).smallPart).toBe(false);
  });

  it("nothing in vase mode or without a recommendation", () => {
    const vase = objectOf(request(), "sphere", "vase");

    vase.recommendation!.recommendedProfile.vaseMode = true;
    expect(expertCodes(expertPlanOf(vase, NOZZLE))).toEqual([]);

    const none = objectOf(request(), "sphere", "vase");

    none.recommendation = null;
    expect(expertCodes(expertPlanOf(none, NOZZLE))).toEqual([]);
  });
});

describe("What each slicer gets (writtenCodes)", () => {
  const mechanical = expertPlanOf(objectOf(request(), "stem", "mechanical_part"), NOZZLE);
  const figurine = expertPlanOf(objectOf(request(), "sphere", "figurine"), NOZZLE);

  it("OrcaSlicer: every setting, precise outer wall included", () => {
    expect(writtenCodes("orcaslicer", mechanical, false)).toEqual([
      "seamCorner",
      "ironing",
      "strongerWalls",
      "preciseWall",
    ]);
  });

  it("Bambu Studio: no scarf joint, no precise outer wall", () => {
    expect(writtenCodes("bambustudio", figurine, false)).toEqual(["seamBack", "variableLayers"]);
    expect(writtenCodes("bambustudio", mechanical, false)).not.toContain("preciseWall");
  });

  it("Cura: variable layers only when every object has them", () => {
    expect(writtenCodes("cura", figurine, false)).toEqual(["seamBack", "scarf"]);
    expect(writtenCodes("cura", figurine, true)).toEqual(["seamBack", "scarf", "variableLayers"]);
    expect(allVariableLayers([figurine, figurine])).toBe(true);
    expect(allVariableLayers([figurine, mechanical])).toBe(false);
    expect(allVariableLayers([])).toBe(false);
  });
});

describe("OrcaSlicer and Bambu Studio: settings and files (Q14 to Q19 A)", () => {
  const mapper = new SettingsMapper(BAMBU);

  it("OrcaSlicer: seam, ironing, precise outer wall, 2 walls more in the range of the stem", () => {
    const value = requestOf("orcaslicer", [["stem", "mechanical_part"]]);
    const object = mapper.map(value).objects[0];
    const walls = value.objects[0].recommendation!.recommendedProfile.quality.wallCount;

    expect(object.settings.seam_position).toBe("aligned");
    expect(object.settings.ironing_type).toBe("topmost");
    expect(object.settings.precise_outer_wall).toBe("1");
    expect(object.settings.seam_slope_type).toBeUndefined();
    expect(object.ranges).toHaveLength(1);
    expect(object.ranges![0].settings.wall_loops).toBe(String(walls + EXTRA_WALLS));
    expect(object.ranges![0].settings.layer_height).toBeDefined();
  });

  it("OrcaSlicer: a figurine, seam at the back and scarf joint on the outer wall", () => {
    const settings = mapper.map(requestOf("orcaslicer", [["sphere", "figurine"]])).objects[0].settings;

    expect(settings.seam_position).toBe("back");
    expect(settings.seam_slope_type).toBe("external");
    expect(settings.ironing_type).toBeUndefined();
  });

  it("Bambu Studio: no scarf joint, no precise outer wall (not settings of Bambu Studio)", () => {
    const settings = mapper.map(requestOf("bambustudio", [["sphere", "figurine"]])).objects[0].settings;

    expect(settings.seam_position).toBe("back");
    expect(settings.seam_slope_type).toBeUndefined();
    expect(settings.precise_outer_wall).toBeUndefined();
  });

  it("a thin wall: 2 walls more on the whole object, no range", () => {
    const value = requestOf("orcaslicer", [["wall", "mechanical_part"]]);
    const object = mapper.map(value).objects[0];
    const walls = value.objects[0].recommendation!.recommendedProfile.quality.wallCount;

    expect(object.settings.wall_loops).toBe(String(walls + EXTRA_WALLS));
    expect(object.ranges).toBeUndefined();
  });

  it("a small part: the outer wall at half speed", () => {
    const value = requestOf("orcaslicer", [["small", "mechanical_part"]]);
    const speed = value.objects[0].recommendation!.recommendedProfile.speed.outerWall;

    expect(Number(mapper.map(value).objects[0].settings.outer_wall_speed)).toBeCloseTo(speed / 2, 1);
  });

  it("the 3MF: the layer heights and the height ranges of each object", () => {
    const value = requestOf("orcaslicer", [
      ["cube", "mechanical_part"],
      ["sphere", "figurine"],
      ["stem", "mechanical_part"],
    ]);
    const plate = mapper.map(value);
    const files = unzip(
      new BambuFamilyExporter(BAMBU.slicers.orcaslicer).build(value, plate, "Plate")[0].bytes,
    );
    const heights = files[BAMBU_LAYER_HEIGHTS_FILE];
    const ranges = files[BAMBU_LAYER_RANGES_FILE];

    // Only the sphere (object 2) has variable layers
    expect(heights.trim().split("\n")).toHaveLength(1);
    expect(heights).toMatch(/^object_id=2\|0;[\d.;]+\n$/);
    // Only the stem (object 3) has a range, with layer_height and wall_loops
    expect(ranges).toContain('<object id="3">');
    expect(ranges).not.toContain('<object id="1">');
    expect(ranges).toMatch(/<range min_z="[\d.]+" max_z="[\d.]+">/);
    expect(ranges).toContain('<option opt_key="layer_height">');
    expect(ranges).toContain('<option opt_key="wall_loops">');
  });

  it("no file of layers or ranges when no object needs one", () => {
    const value = requestOf("orcaslicer", [["cube", "mechanical_part"]]);
    const files = unzip(
      new BambuFamilyExporter(BAMBU.slicers.orcaslicer).build(value, mapper.map(value), "Plate")[0].bytes,
    );

    expect(files[BAMBU_LAYER_HEIGHTS_FILE]).toBeUndefined();
    expect(files[BAMBU_LAYER_RANGES_FILE]).toBeUndefined();
    expect(layerHeightsProfile([])).toBeNull();
    expect(layerConfigRanges([])).toBeNull();
  });
});

describe("PrusaSlicer: settings and files (Q14 to Q18 A)", () => {
  const mapper = new PrusaSettingsMapper(PRUSA);

  it("seam aligned, ironing of the topmost layer, 2 perimeters more in the range", () => {
    const value = requestOf("prusaslicer", [["stem", "mechanical_part"]]);
    const object = mapper.map(value).objects[0];
    const walls = value.objects[0].recommendation!.recommendedProfile.quality.wallCount;

    expect(object.settings.seam_position).toBe("aligned");
    expect(object.settings.ironing).toBe("1");
    expect(object.settings.ironing_type).toBe("topmost");
    expect(object.ranges![0].settings.perimeters).toBe(String(walls + EXTRA_WALLS));
  });

  it("a figurine: seam at the rear, scarf seam on the contours", () => {
    const settings = mapper.map(requestOf("prusaslicer", [["sphere", "figurine"]])).objects[0].settings;

    expect(settings.seam_position).toBe("rear");
    expect(settings.scarf_seam_placement).toBe("contours");
  });

  it("the 3MF: the files of PrusaSlicer for the layers and the ranges", () => {
    const value = requestOf("prusaslicer", [
      ["sphere", "figurine"],
      ["stem", "mechanical_part"],
    ]);
    const files = unzip(
      new PrusaFamilyExporter(PRUSA.slicers.prusaslicer).build(value, mapper.map(value), "Plate")[0].bytes,
    );

    expect(files[PRUSA_LAYER_HEIGHTS_FILE]).toMatch(/^object_id=1\|0;/);
    expect(files[PRUSA_LAYER_RANGES_FILE]).toContain('<object id="2">');
    expect(files[PRUSA_LAYER_RANGES_FILE]).toContain('<option opt_key="perimeters">');
  });
});

describe("Cura: settings of each model and of the plate (Q14 to Q18 A)", () => {
  const mapper = new CuraSettingsMapper(CURA);

  it("a mechanical part: sharpest corner, ironing of the highest layer, 2 walls more on the whole object", () => {
    const value = requestOf("cura", [["stem", "mechanical_part"]]);
    const settings = mapper.map(value).objects[0].settings;
    const walls = value.objects[0].recommendation!.recommendedProfile.quality.wallCount;

    expect(settings.z_seam_type).toBe("sharpest_corner");
    expect(settings.ironing_enabled).toBe("True");
    expect(settings.ironing_only_highest_layer).toBe("True");
    expect(settings.wall_line_count).toBe(String(walls + EXTRA_WALLS));
  });

  it("a figurine: seam at the back (user specified), scarf joint of 10 nozzles", () => {
    const settings = mapper.map(requestOf("cura", [["sphere", "figurine"]])).objects[0].settings;

    expect(settings.z_seam_type).toBe("back");
    expect(settings.z_seam_position).toBe("back");
    expect(Number(settings.scarf_joint_seam_length)).toBeCloseTo(4, 3);
  });

  it("adaptive layers of the plate only when every object has variable layers", () => {
    const all = mapper.map(requestOf("cura", [["sphere", "figurine"], ["sphere", "vase"]]));
    const some = mapper.map(requestOf("cura", [["sphere", "figurine"], ["cube", "mechanical_part"]]));

    expect(all.process?.adaptive_layer_height_enabled).toBe("True");
    expect(some.process?.adaptive_layer_height_enabled).toBeUndefined();
    // A stable profile of its own: the profile without them is unchanged
    expect(all.profileName).toBe(`${some.profileName} ${CURA_ADAPTIVE_SUFFIX}`);
    expect(some.profileName).not.toContain(CURA_ADAPTIVE_SUFFIX);
    expect(all.profileFingerprint).not.toBe(some.profileFingerprint);
  });
});

describe("The report: the expert settings of each object", () => {
  it("lists the codes written for the slicer", () => {
    const value = requestOf("bambustudio", [
      ["stem", "mechanical_part"],
      ["sphere", "figurine"],
    ]);
    const plate = new SettingsMapper(BAMBU).map(value);
    const files = new BambuFamilyExporter(BAMBU.slicers.bambustudio).build(value, plate, "Plate");
    const report = ExportReportBuilder.build(value, ["2.0"], plate, files, "/tmp", "Plate");

    expect(report.objects.map((object) => object.expert)).toEqual([
      writtenCodes("bambustudio", expertPlanOf(value.objects[0], NOZZLE), false),
      ["seamBack", "variableLayers"],
    ]);
    expect(report.objects[0].expert).toContain("strongerWalls");
    expect(report.objects[0].expert).not.toContain("preciseWall");
  });
});

/** The supports of every object: tree, with one zone (lot 182) */
function withTree(value: ExportRequest, enabled = true): ExportRequest {
  return {
    ...value,
    objects: value.objects.map((object) => {
      const copy = structuredClone(object);

      copy.recommendation!.recommendedProfile.supports = { enabled, type: "tree" };
      copy.supports = {
        enabled,
        zones: [Uint32Array.of(0, 1)],
        blocked: [],
        onPart: false,
      } satisfies ExportSupports;

      return copy;
    }),
  };
}

/** The metadata of each object of the config file, by object id */
function objectSettings(config: string): Map<number, Record<string, string>> {
  const result = new Map<number, Record<string, string>>();

  for (const block of config.split(/<object id="/).slice(1)) {
    const id = Number(block.slice(0, block.indexOf('"')));
    const head = block.split(/<(?:part|volume) /)[0];

    result.set(
      id,
      Object.fromEntries(
        [...head.matchAll(/<metadata (?:type="object" )?key="([^"]+)" value="([^"]*)"\/>/g)].map(
          (match) => [match[1], match[2]],
        ),
      ),
    );
  }

  return result;
}

/**
 * The objects of the 3MF that the slicer refuses to slice: variable layers
 * with organic supports ("Variable layer height is not supported with
 * Organic supports", Print::validate of OrcaSlicer, Bambu Studio and
 * PrusaSlicer). In OrcaSlicer the style "default" of a tree is organic.
 */
function refusedObjects(files: Record<string, string>, slicer: ExportRequest["slicer"]): number[] {
  const prusa = slicer === "prusaslicer";
  const heights = files[prusa ? PRUSA_LAYER_HEIGHTS_FILE : BAMBU_LAYER_HEIGHTS_FILE] ?? "";
  const variable = [...heights.matchAll(/^object_id=(\d+)\|/gm)].map((match) => Number(match[1]));
  const settings = objectSettings(
    files[prusa ? "Metadata/Slic3r_PE_model.config" : "Metadata/model_settings.config"],
  );

  return variable.filter((id) => {
    const object = settings.get(id) ?? {};

    if (prusa) {
      return object.support_material === "1" && object.support_material_style === "organic";
    }

    const style = object.support_style ?? "default";
    const organic =
      style === "tree_organic" ||
      style === "organic" ||
      (slicer === "orcaslicer" && style === "default");

    return object.enable_support === "1" && (object.support_type ?? "").startsWith("tree") && organic;
  });
}

describe("Never variable layers with organic supports (lot 183 v2, check 1 of Noam)", () => {
  const shapes: [Shape, ClassificationCategory][] = [
    ["sphere", "figurine"],
    ["sphere", "vase"],
    ["cube", "mechanical_part"],
  ];

  for (const slicer of ["orcaslicer", "bambustudio", "prusaslicer"] as const) {
    it(`${slicer}: no object of the 3MF has variable layers and organic supports`, () => {
      const value = withTree(requestOf(slicer, shapes));
      const files =
        slicer === "prusaslicer"
          ? unzip(
              new PrusaFamilyExporter(PRUSA.slicers.prusaslicer).build(
                value,
                new PrusaSettingsMapper(PRUSA).map(value),
                "Plate",
              )[0].bytes,
            )
          : unzip(
              new BambuFamilyExporter(BAMBU.slicers[slicer]).build(
                value,
                new SettingsMapper(BAMBU).map(value),
                "Plate",
              )[0].bytes,
            );

      expect(refusedObjects(files, slicer)).toEqual([]);
    });
  }

  it("the check finds the combination refused (the 3MF of lot 183 v1)", () => {
    const value = withTree(requestOf("orcaslicer", [["sphere", "figurine"]]));
    const plate = new SettingsMapper(BAMBU).map(value);

    delete plate.objects[0].settings.support_style;
    const files = unzip(
      new BambuFamilyExporter(BAMBU.slicers.orcaslicer).build(value, plate, "Plate")[0].bytes,
    );

    expect(refusedObjects(files, "orcaslicer")).toEqual([1]);
  });

  it("OrcaSlicer and Bambu Studio: variable layers kept, tree supports in the style Tree Hybrid", () => {
    for (const slicer of ["orcaslicer", "bambustudio"] as const) {
      const value = withTree(requestOf(slicer, [["sphere", "figurine"]]));
      const object = new SettingsMapper(BAMBU).map(value).objects[0];

      expect(object.layerProfile).toBeDefined();
      expect(object.settings.support_style).toBe(VARIABLE_LAYERS_TREE_STYLE);
    }
  });

  it("OrcaSlicer: no style written without supports or without variable layers", () => {
    const mapper = new SettingsMapper(BAMBU);

    expect(
      mapper.map(withTree(requestOf("orcaslicer", [["sphere", "figurine"]]), false)).objects[0]
        .settings.support_style,
    ).toBeUndefined();
    expect(
      mapper.map(withTree(requestOf("orcaslicer", [["cube", "mechanical_part"]]))).objects[0]
        .settings.support_style,
    ).toBeUndefined();
  });

  it("PrusaSlicer: the organic supports kept, the variable layers left out, and the report says so", () => {
    const value = withTree(requestOf("prusaslicer", [["sphere", "figurine"]]));
    const plan = expertPlanOf(value.objects[0], NOZZLE);
    const object = new PrusaSettingsMapper(PRUSA).map(value).objects[0];

    expect(dropsVariableLayers("prusaslicer", true)).toBe(true);
    expect(object.settings.support_material_style).toBe("organic");
    expect(object.layerProfile).toBeUndefined();
    expect(writtenCodes("prusaslicer", plan, false, true)).not.toContain("variableLayers");
    expect(writtenCodes("orcaslicer", plan, false, true)).toContain("variableLayers");
    // Without supports, PrusaSlicer keeps the variable layers
    expect(
      new PrusaSettingsMapper(PRUSA).map(withTree(requestOf("prusaslicer", [["sphere", "figurine"]]), false))
        .objects[0].layerProfile,
    ).toBeDefined();
  });
});
