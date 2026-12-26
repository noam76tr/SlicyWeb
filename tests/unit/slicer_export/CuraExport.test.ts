/**
 * SlicyWeb
 * Cura Export Tests
 *
 * Export of Phase 14 for Cura (lot 118; SLICER_EXPORT_SPEC.md 2.2.0;
 * TEST_PLAN.md, Slicer Export):
 * - the mapping file is valid and names printers of the database;
 * - the settings of each object, with the names of Cura;
 * - the rules of the plate: smallest layer height, strongest adhesion,
 *   tree supports, vase mode, common values (EXP_015);
 * - EXP_004 (print speed), EXP_007, EXP_008, EXP_009, EXP_016, EXP_017;
 * - the 3MF read back (settings of each object in the namespace of Cura,
 *   placement on the plate of SlicyWeb) and the profile (.curaprofile);
 * - the files written and the report.
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.2.0
 * - ERROR_CODES_SPEC.md 2.10.0 (Export Errors)
 * - TEST_PLAN.md (Slicer Export)
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { strFromU8, unzipSync } from "fflate";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { CuraMappingSchema } from "../../../src/schemas/SlicerMappingSchema";
import {
  CURA_NAMESPACE,
  CuraFamilyExporter,
  curaFileNames,
} from "../../../src/slicer_export/CuraFamilyExporter";
import {
  CuraSettingsMapper,
  curaProfileName,
  fingerprint,
} from "../../../src/slicer_export/CuraSettingsMapper";
import { ExportValidator } from "../../../src/slicer_export/ExportValidator";
import { slicerNumber } from "../../../src/slicer_export/SettingsMapper";
import { SlicerExportManager } from "../../../src/slicer_export/SlicerExportManager";
import type { ExportIssue, ExportRequest } from "../../../src/types/SlicerExport";

import {
  curaMapping,
  request,
  TEMPLATES,
  withProfile,
  type RequestOptions,
} from "./exportTestData";

const MAPPING = CuraMappingSchema.parse(curaMapping());
const PRINTERS = path.resolve(__dirname, "../../../data/printers");
const mapper = new CuraSettingsMapper(MAPPING);

const codes = (issues: ExportIssue[]) => issues.map((issue) => issue.code);
const keys = (issues: ExportIssue[]) => issues.map((issue) => issue.key);

/** A request for Cura; the Ender-3 V2 by default (bowden extruder) */
function cura(options: RequestOptions = {}): ExportRequest {
  return request({
    printerId: "creality_ender3_v2",
    ...options,
    slicer: "cura",
  });
}

function unzip(bytes: Uint8Array): Record<string, string> {
  const files = unzipSync(bytes);

  return Object.fromEntries(
    Object.entries(files).map(([name, data]) => [name, strFromU8(data)]),
  );
}

/** The settings cura:* of the object id of 3D/3dmodel.model */
function objectSettings(model: string, id: number): Record<string, string> {
  const block = model.split(`<object id="${id}"`)[1].split("<mesh>")[0];

  return Object.fromEntries(
    [
      ...block.matchAll(
        /<metadata name="cura:([^"]+)" preserve="true" type="xs:string">([^<]*)<\/metadata>/g,
      ),
    ].map((match) => [match[1], match[2]]),
  );
}

/** The [section] key = value lines of the profile */
function ini(text: string): Record<string, Record<string, string>> {
  const sections: Record<string, Record<string, string>> = {};
  let current = "";

  for (const line of text.split("\n")) {
    const section = /^\[(.+)\]$/.exec(line);

    if (section) {
      current = section[1];
      sections[current] = {};
    } else if (line.includes(" = ")) {
      const [key, ...rest] = line.split(" = ");

      sections[current][key] = rest.join(" = ");
    }
  }

  return sections;
}

describe("Cura mapping file", () => {
  it("is valid and made for Cura 5.13", () => {
    expect(CuraMappingSchema.safeParse(curaMapping()).success).toBe(true);
    expect(MAPPING.slicers.cura.versions).toEqual(["5.13"]);
    expect(MAPPING.slicers.cura.settingVersion).toBe(27);
    expect(MAPPING.slicers.cura.printers.biqu_b1).toMatchObject({
      printer: "Biqu B1",
      definition: "biqu_base",
      qualityType: "standard",
      plateShifted: false,
    });
  });

  it("keeps no size of Cura, only a yes or no (decision 130)", () => {
    const printers = MAPPING.slicers.cura.printers;

    for (const printer of Object.values(printers)) {
      expect(Object.keys(printer).sort()).toEqual([
        "definition",
        "plateShifted",
        "printer",
        "qualityType",
      ]);
    }

    expect(
      Object.keys(printers)
        .filter((id) => printers[id].plateShifted)
        .sort(),
    ).toEqual([
      "anycubic_kobra3_v2",
      "biqu_hurakan",
      "creality_ender3_v2",
      "creality_ender3_v2_neo",
      "elegoo_neptune4",
      "elegoo_neptune4_max",
      "elegoo_neptune4_plus",
      "elegoo_neptune4_pro",
    ]);
  });

  it("names only printers of the printer database", () => {
    for (const id of Object.keys(MAPPING.slicers.cura.printers)) {
      expect(fs.existsSync(path.join(PRINTERS, `${id}.json`)), id).toBe(true);
    }
  });

  it("refuses an unknown setting and a definition with a capital", () => {
    const extra = curaMapping() as unknown as Record<string, unknown>;

    extra.unknown = 1;
    expect(CuraMappingSchema.safeParse(extra).success).toBe(false);

    const capital = curaMapping();

    capital.slicers.cura.printers.biqu_b1.definition = "Biqu_base";
    expect(CuraMappingSchema.safeParse(capital).success).toBe(false);
  });
});

describe("Cura settings mapper", () => {
  it("maps the settings of each object with the names of Cura", () => {
    const value = cura();
    const profile = value.objects[0].recommendation!.recommendedProfile;
    const plate = mapper.map(value);
    const settings = plate.objects[0].settings;

    expect(settings.wall_line_count).toBe(String(profile.quality.wallCount));
    expect(settings.top_layers).toBe(String(profile.quality.topLayers));
    expect(settings.bottom_layers).toBe(String(profile.quality.bottomLayers));
    // A number, not a percentage
    expect(settings.infill_sparse_density).toBe(String(profile.infillDensity));
    expect(settings.infill_pattern).toBe(
      MAPPING.values.infillPattern[profile.infillPattern],
    );
    expect(settings.support_enable).toBe(
      profile.supports.enabled && profile.supports.type !== "none"
        ? "True"
        : "False",
    );
    expect(settings.speed_print).toBe(slicerNumber(profile.speed.print));
    expect(settings.speed_wall_0).toBe(slicerNumber(profile.speed.outerWall));
    expect(settings.speed_wall_x).toBe(slicerNumber(profile.speed.innerWall));
    expect(settings.speed_infill).toBe(slicerNumber(profile.speed.infill));
    // The layer height is for the whole plate in Cura
    expect(settings.layer_height).toBeUndefined();
    expect(plate.printerProfile).toBe("Creality Ender-3 / Ender-3 v2");
    expect(plate.filamentProfile).toBeNull();
    // The print speed is exported to Cura: no EXP_007
    expect(keys(plate.warnings)).not.toContain("export.issue.printSpeed");
  });

  it("writes the common settings in the profile of the plate", () => {
    const value = cura();
    const profile = value.objects[0].recommendation!.recommendedProfile;
    const values = mapper.map(value).process!;

    expect(values.layer_height).toBe(slicerNumber(profile.quality.layerHeight));
    expect(values.material_print_temperature).toBe(String(profile.temperature.nozzle));
    expect(values.material_print_temperature_layer_0).toBe(
      String(profile.temperature.nozzle),
    );
    expect(values.material_bed_temperature).toBe(String(profile.temperature.bed));
    expect(values.material_bed_temperature_layer_0).toBe(
      String(profile.temperature.bed),
    );
    expect(values.cool_fan_speed_min).toBe(String(profile.cooling.fanSpeed));
    expect(values.cool_fan_speed_max).toBe(String(profile.cooling.fanSpeed));
    expect(values.cool_min_layer_time).toBe(
      slicerNumber(profile.cooling.minimumLayerTime),
    );
    expect(values.speed_travel).toBe(slicerNumber(profile.speed.travel));
    expect(values.retraction_amount).toBe(slicerNumber(profile.retraction.distance));
    expect(values.retraction_speed).toBe(slicerNumber(profile.retraction.speed));
    expect(values.magic_spiralize).toBe("False");
  });

  it("keeps the smallest layer height of the plate (EXP_015)", () => {
    const value = withProfile(
      cura({
        boxes: [
          { name: "A", size: 20, x: -30, y: 0 },
          { name: "B", size: 20, x: 30, y: 0 },
        ],
      }),
      1,
      (profile) => {
        profile.quality.layerHeight = 0.28;
      },
    );
    const first = value.objects[0].recommendation!.recommendedProfile;
    const plate = mapper.map(value);

    // The recommendation of A is finer than 0.28 mm
    expect(first.quality.layerHeight).toBeLessThan(0.28);
    expect(plate.process!.layer_height).toBe(slicerNumber(first.quality.layerHeight));
    expect(plate.warnings).toContainEqual({
      code: "EXP_015",
      severity: "warning",
      key: "export.issue.plateLayer",
      params: { height: slicerNumber(first.quality.layerHeight), objects: "B" },
    });
  });

  it("keeps the strongest adhesion and the tree supports (EXP_015)", () => {
    let value = cura({
      boxes: [
        { name: "A", size: 20, x: -30, y: 0 },
        { name: "B", size: 20, x: 30, y: 0 },
        { name: "C", size: 20, x: 0, y: 40 },
      ],
    });

    value = withProfile(value, 0, (profile) => {
      profile.adhesion = "skirt";
      profile.supports = { enabled: true, type: "standard" };
    });
    value = withProfile(value, 1, (profile) => {
      profile.adhesion = "brim";
      profile.supports = { enabled: true, type: "tree" };
    });
    value = withProfile(value, 2, (profile) => {
      profile.adhesion = "none";
      profile.supports = { enabled: false, type: "none" };
    });

    const plate = mapper.map(value);

    expect(plate.process!.adhesion_type).toBe("brim");
    expect(plate.process!.skirt_line_count).toBeUndefined();
    expect(plate.process!.support_structure).toBe("tree");
    expect(plate.objects.map((object) => object.settings.support_enable)).toEqual([
      "True",
      "True",
      "False",
    ]);
    expect(plate.warnings).toContainEqual(
      expect.objectContaining({
        key: "export.issue.plateAdhesion",
        params: { object: "B", objects: "A, C" },
      }),
    );
    expect(plate.warnings).toContainEqual(
      expect.objectContaining({
        key: "export.issue.plateSupport",
        params: { objects: "A" },
      }),
    );
  });

  it("writes the skirt with one line, and the standard supports", () => {
    const value = withProfile(cura(), 0, (profile) => {
      profile.adhesion = "skirt";
      profile.supports = { enabled: true, type: "standard" };
    });
    const plate = mapper.map(value);

    expect(plate.process!.adhesion_type).toBe("skirt");
    expect(plate.process!.skirt_line_count).toBe("1");
    expect(plate.process!.support_structure).toBe("normal");
    expect(codes(plate.warnings)).not.toContain("EXP_015");
  });

  it("turns the vase mode on only when every object is a vase", () => {
    const one = withProfile(cura(), 0, (profile) => {
      profile.vaseMode = true;
    });

    expect(mapper.map(one).process!.magic_spiralize).toBe("True");

    const two = withProfile(
      cura({
        boxes: [
          { name: "Vase", size: 20, x: -30, y: 0 },
          { name: "Cube", size: 20, x: 30, y: 0 },
        ],
      }),
      0,
      (profile) => {
        profile.vaseMode = true;
      },
    );
    const plate = mapper.map(two);

    expect(plate.process!.magic_spiralize).toBe("False");
    expect(keys(plate.warnings)).toContain("export.issue.plateVase");
  });

  it("does not export a raft (EXP_007) nor a pattern without name (EXP_008)", () => {
    const value = withProfile(cura(), 0, (profile) => {
      profile.adhesion = "raft";
      (profile as { infillPattern: string }).infillPattern = "honeycomb3d";
    });
    const plate = mapper.map(value);

    expect(plate.process!.adhesion_type).toBeUndefined();
    expect(plate.objects[0].settings.infill_pattern).toBeUndefined();
    expect(keys(plate.warnings)).toEqual(
      expect.arrayContaining(["export.issue.raft", "export.issue.infillPattern"]),
    );
  });

  it("does not export the retraction of an unknown extruder (EXP_009)", () => {
    const plate = mapper.map(cura({ printerId: "biqu_hurakan" }));

    expect(plate.process!.retraction_amount).toBeUndefined();
    expect(plate.process!.retraction_speed).toBeUndefined();
    expect(codes(plate.warnings)).toContain("EXP_009");
  });

  it("warns that the objects are shifted in Cura (EXP_017)", () => {
    expect(mapper.map(cura()).warnings).toContainEqual({
      code: "EXP_017",
      severity: "warning",
      key: "export.issue.plateShift",
      params: { printer: "Creality Ender-3 / Ender-3 v2" },
    });
    expect(codes(mapper.map(cura({ printerId: "biqu_b1" })).warnings)).not.toContain(
      "EXP_017",
    );
  });

  it("exports only the objects for a printer without a definition (EXP_016)", () => {
    const plate = mapper.map(cura({ printerId: "creality_k1" }));

    expect(plate.objects).toHaveLength(1);
    expect(plate.process).toBeNull();
    expect(plate.printerProfile).toBeNull();
    expect(plate.warnings).toContainEqual(
      expect.objectContaining({
        code: "EXP_016",
        key: "export.issue.noPrinter",
        params: { printer: "Creality K1", slicer: "Cura" },
      }),
    );
  });
});

describe("Cura validation", () => {
  it("checks the print speed against the printer, for Cura only (EXP_004)", () => {
    const fast = (slicer: "cura" | "orcaslicer") =>
      withProfile(
        request({ printerId: "creality_ender3_v2", slicer }),
        0,
        (profile) => {
          profile.speed.print = 400;
        },
      );
    const validator = new ExportValidator();

    expect(validator.validate(fast("cura"))).toContainEqual(
      expect.objectContaining({
        code: "EXP_004",
        params: expect.objectContaining({ setting: "printSpeed", value: "400" }),
      }),
    );
    expect(codes(validator.validate(fast("orcaslicer")))).not.toContain("EXP_004");
  });
});

describe("Cura family exporter", () => {
  const exporter = new CuraFamilyExporter(MAPPING.slicers.cura);

  /** Name of the stable profile of the plate of cura() (lot 181) */
  const STABLE = "SlicyWeb Creality Ender-3 V2 Bambu Lab PLA Basic 0.20";

  it("names the files: the stable profile of the printer, filament and layer (lot 181, Q22 A)", () => {
    expect(curaFileNames("Support", STABLE)).toEqual({
      model: "Support.3mf",
      profile: `${STABLE}.curaprofile`,
    });
    expect(curaProfileName(cura(), 0.2)).toBe(STABLE);
    // Without a filament: the material; the layer height with 2 decimals
    expect(curaProfileName(cura({ filamentId: null }), 0.12)).toBe(
      `SlicyWeb Creality Ender-3 V2 ${cura({ filamentId: null }).material.name} 0.12`,
    );

    // A name of Windows: no forbidden character, no final point
    const odd = cura();

    odd.printer = { ...odd.printer, brand: 'A<b>:c"d/e\\f|g?h*', model: "M\tN." };
    expect(curaProfileName(odd, 0.2)).toBe(
      "SlicyWeb A-b--c-d-e-f-g-h- M N. Bambu Lab PLA Basic 0.20",
    );
  });

  it("gives the profile a fingerprint that changes only with its values (lot 181, Q22 A)", () => {
    const value = cura();
    const plate = mapper.map(value);

    expect(plate.profileName).toBe(STABLE);
    expect(plate.profileFingerprint).toMatch(/^[0-9a-f]{8}$/);

    // Other objects, other names, same values: the same profile
    const other = cura({
      boxes: [
        { name: "Autre", size: 30, x: 10, y: 10 },
        { name: "Encore", size: 10, x: -40, y: 0 },
      ],
    });

    expect(mapper.map(other).profileFingerprint).toBe(plate.profileFingerprint);

    // A value of the plate changed: the same name, another fingerprint
    const brim = withProfile(value, 0, (profile) => {
      profile.adhesion = profile.adhesion === "brim" ? "skirt" : "brim";
    });

    expect(mapper.map(brim).profileName).toBe(STABLE);
    expect(mapper.map(brim).profileFingerprint).not.toBe(plate.profileFingerprint);
    expect(fingerprint(["a"])).not.toBe(fingerprint(["b"]));
    expect(fingerprint([])).toBe("811c9dc5");
  });

  it("writes a 3MF with the settings of each object for Cura", () => {
    const value = cura({
      boxes: [
        { name: "Pied <gauche>", size: 20, x: -20, y: 0 },
        { name: "B", size: 10, x: 30, y: 15 },
      ],
    });
    const plate = mapper.map(value);
    const files = exporter.build(value, plate, "Plate");

    expect(files.map((file) => file.name)).toEqual([
      "Plate.3mf",
      `${STABLE}.curaprofile`,
    ]);

    const model = unzip(files[0].bytes);
    const xml = model["3D/3dmodel.model"];

    expect(Object.keys(model).sort()).toEqual([
      "3D/3dmodel.model",
      "[Content_Types].xml",
      "_rels/.rels",
    ]);
    expect(xml).toContain(`xmlns:cura="${CURA_NAMESPACE}"`);
    expect(xml).toContain('name="Pied &lt;gauche&gt;"');
    expect(objectSettings(xml, 1)).toEqual(plate.objects[0].settings);
    expect(objectSettings(xml, 2)).toEqual(plate.objects[1].settings);
    // The settings come before the mesh (libSavitar reads both)
    expect(xml.indexOf("<metadatagroup>")).toBeLessThan(xml.indexOf("<mesh>"));
    // Placement: from the corner of the plate of SlicyWeb, 220 x 220 mm
    // for the Ender-3 V2 (Cura shifts it: EXP_017)
    expect(xml).toContain(
      '<item objectid="1" transform="1 0 0 0 1 0 0 0 1 90 110 10" printable="1"/>',
    );
    expect(xml).toContain(
      '<item objectid="2" transform="1 0 0 0 1 0 0 0 1 140 125 5" printable="1"/>',
    );
  });

  it("writes the profile Cura imports (quality_changes)", () => {
    const value = cura();
    const plate = mapper.map(value);
    const files = exporter.build(value, plate, "Plate");
    const profile = unzipSync(files[1].bytes);

    expect(Object.keys(profile)).toEqual(["creality_base_slicyweb"]);

    const sections = ini(strFromU8(profile.creality_base_slicyweb));

    expect(sections.general).toEqual({
      version: "4",
      name: STABLE,
      definition: "creality_base",
    });
    expect(sections.metadata).toEqual({
      type: "quality_changes",
      quality_type: "standard",
      setting_version: "27",
    });
    expect(sections.values).toEqual(plate.process);
  });

  it("writes only the 3MF for a printer without a definition (EXP_016)", () => {
    const value = cura({ printerId: "creality_k1" });
    const files = exporter.build(value, mapper.map(value), "Plate");

    expect(files.map((file) => file.name)).toEqual(["Plate.3mf"]);
    // The plate of SlicyWeb places the objects: K1, 220 x 220 mm
    expect(unzip(files[0].bytes)["3D/3dmodel.model"]).toContain(
      'transform="1 0 0 0 1 0 0 0 1 110 110 10"',
    );
  });
});

describe("Cura export manager", () => {
  let folder: string;

  beforeEach(() => {
    folder = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-cura-"));
  });

  afterEach(() => {
    fs.rmSync(folder, { recursive: true, force: true });
  });

  it("checks the plate for Cura", () => {
    const check = new SlicerExportManager(TEMPLATES).check(cura());

    expect(check.errors).toEqual([]);
    expect(check.versions).toEqual(["5.13"]);
    expect(check.printerProfile).toBe("Creality Ender-3 / Ender-3 v2");
    expect(check.filamentProfile).toBeNull();
  });

  it("writes the 3MF and the profile, and gives the report", async () => {
    const manager = new SlicerExportManager(TEMPLATES);
    const result = await manager.export(cura(), path.join(folder, "Support.3mf"));
    const report = (result as Extract<typeof result, { report: unknown }>).report;

    const stable = "SlicyWeb Creality Ender-3 V2 Bambu Lab PLA Basic 0.20";

    expect(fs.readdirSync(folder).sort()).toEqual([
      `${stable}.curaprofile`,
      "Support.3mf",
    ]);
    expect(report.slicer).toBe("cura");
    expect(report.versions).toEqual(["5.13"]);
    expect(report.files).toEqual(["Support.3mf", `${stable}.curaprofile`]);
    // Lot 181 (Q22 A): the stable profile and the fingerprint of its values
    expect(report.presetName).toBe(stable);
    expect(report.profileFingerprint).toBe(mapper.map(cura()).profileFingerprint);
    expect(report.printerProfile).toBe("Creality Ender-3 / Ender-3 v2");
    expect(report.processProfile).toBeNull();
    expect(report.filamentProfile).toBeNull();
    expect(report.material).toBe("Bambu Lab PLA Basic");
    expect(manager.fileNames(path.join(folder, "Support.3mf"), "cura")).toEqual([
      report.files[0],
    ]);
  });

  it("gives EXP_005 for a damaged Cura mapping file", () => {
    const templates = path.join(folder, "templates");

    fs.mkdirSync(path.join(templates, "cura_family"), { recursive: true });
    fs.writeFileSync(
      path.join(templates, "cura_family", "mapping.json"),
      JSON.stringify({ ...curaMapping(), family: "bambu" }),
    );

    expect(() => new SlicerExportManager(templates).check(cura())).toThrow(
      expect.objectContaining({ code: "EXP_005" }),
    );
  });
});
