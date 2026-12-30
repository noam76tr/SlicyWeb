/**
 * SlicyWeb
 * Project File Tests
 *
 * The WYPROJ project file (Phase 13, lot 111, ADR-038; decision 119 of
 * Noam, Q1 to Q22 A):
 * - the triangles of each object (meshData, base64 of 32-bit numbers,
 *   Q2 A), read back number by number;
 * - a project saved then opened gives back each object value by value,
 *   its analysis, its recommendation, the printer, the material and the
 *   filament (Q3, Q6 A);
 * - writing through a temporary file, the existing file left as it was
 *   when the writing fails (PROJ_004, Q10 and Q16 A);
 * - files refused: not found (PROJ_001), damaged (PROJ_002), other
 *   version (PROJ_003), too large (PROJ_005);
 * - author never written (Q21 A).
 *
 * Based on:
 * - DATA_SCHEMA.md 3.16.0 (Project Schema, Object Schema, Project File
 *   Schema)
 * - IMPORT_EXPORT_SPEC.md 3.2.0
 * - ERROR_CODES_SPEC.md 2.7.0 (PROJ_001 to PROJ_005)
 * - SECURITY_SPEC.md (Project Validation)
 * - TEST_PLAN.md (Project Persistence)
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { MeshDataCodec } from "../../../src/project/MeshDataCodec";
import { ProjectError } from "../../../src/project/ProjectError";
import {
  ProjectManager,
  projectNameOf,
  withoutMeshData,
} from "../../../src/project/ProjectManager";
import { WYPROJExporter } from "../../../src/project/WYPROJExporter";

import { box, content, filament, material } from "./projectTestData";

/**
 * A project file read as JSON, to change it in the tests (any field may
 * be changed)
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FileJson = Record<string, any>;

let folder: string;

beforeEach(() => {
  folder = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-project-"));
});

afterEach(() => {
  fs.rmSync(folder, { recursive: true, force: true });
});

/** The code of the error thrown by a promise */
async function codeOf(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (error) {
    return error instanceof ProjectError ? error.code : "not a ProjectError";
  }

  return "no error";
}

/** The text of a saved project, changed by a function */
async function changedFile(
  change: (file: FileJson) => void,
): Promise<string> {
  const manager = new ProjectManager();
  const filePath = path.join(folder, "cube.wyproj");

  await manager.save(filePath, content(), null);

  const file = JSON.parse(fs.readFileSync(filePath, "utf8"));
  change(file);

  const target = path.join(folder, "changed.wyproj");
  fs.writeFileSync(target, JSON.stringify(file));

  return target;
}


/**
 * These tests read and write real files (projects of several MB, copies
 * of the automatic save): on a slower PC they can pass 5 s (Noam, lot
 * 111: 5.6 s). A longer delay only; what they check does not change.
 */
const FILE_TEST_TIMEOUT_MS = 30_000;

describe("MeshDataCodec (meshData, Q2 A)", () => {
  it("gives back the same numbers", () => {
    const positions = box(20, 10, 30);
    const text = MeshDataCodec.encode(positions);

    expect(text).toHaveLength(Math.ceil((12 * 36) / 3) * 4);
    expect(Array.from(MeshDataCodec.decode(text, 12))).toEqual(
      Array.from(positions),
    );
  });

  it("refuses a text of another length, not base64, or a value not finite", () => {
    const text = MeshDataCodec.encode(box(10, 10, 10));

    expect(() => MeshDataCodec.decode(text, 11)).toThrow();
    expect(() => MeshDataCodec.decode(`${text.slice(0, -4)}!!!!`, 12)).toThrow();

    const bad = box(10, 10, 10);
    bad[5] = Number.NaN;
    expect(() => MeshDataCodec.decode(MeshDataCodec.encode(bad), 12)).toThrow(
      /finite/,
    );
  });

  it("refuses triangle data that is not 9 numbers per triangle", () => {
    expect(() => MeshDataCodec.encode(new Float32Array(10))).toThrow();
    expect(() => MeshDataCodec.encode(new Float32Array(0))).toThrow();
  });
});

describe("ProjectManager (save and open, Q6 A)", { timeout: FILE_TEST_TIMEOUT_MS }, () => {
  it("saves then opens a project: each object value by value, its triangles, analysis, recommendation and profiles", async () => {
    const manager = new ProjectManager();
    const filePath = path.join(folder, "Mon projet.wyproj");
    const saved = content();

    const result = await manager.save(filePath, saved, null);
    const opened = await manager.open(filePath);

    expect(result.projectName).toBe("Mon projet");
    expect(opened.project.projectName).toBe("Mon projet");
    expect(opened.project.projectId).toBe(result.projectId);
    expect(withoutMeshData(opened.project).scene.objects).toEqual(
      saved.objects,
    );

    for (const object of saved.objects) {
      expect(Array.from(opened.meshes[object.objectId])).toEqual(
        Array.from(saved.meshes[object.objectId]),
      );
    }

    expect(opened.project.analysis).toEqual(saved.analysis);
    expect(opened.project.recommendations).toEqual(saved.recommendations);
    expect(opened.project.printer).toEqual(saved.printer);
    expect(opened.project.material).toEqual(saved.material);
    expect(opened.project.filament).toEqual(saved.filament);
    expect(opened.project.preset).toBeNull();
    expect(opened.project.settings).toEqual({});
    // Lot 182 (Q4 A): WYPROJ 3.1.0
    expect(opened.project.version).toBe("3.2.0");
  });

  it("keeps projectId and createdAt at each save; updatedAt changes", async () => {
    const manager = new ProjectManager();
    const filePath = path.join(folder, "cube.wyproj");
    const first = await manager.save(filePath, content(), null);

    await new Promise((resolve) => setTimeout(resolve, 5));
    const second = await manager.save(filePath, content(), first);

    expect(second.projectId).toBe(first.projectId);
    expect(second.createdAt).toBe(first.createdAt);
    expect(second.updatedAt > first.updatedAt).toBe(true);
  });

  it("writes the file, application in metadata, never author (Q21 A), no temporary file left", async () => {
    const manager = new ProjectManager();
    const filePath = path.join(folder, "cube.wyproj");

    await manager.save(filePath, content(), null);

    const file = JSON.parse(fs.readFileSync(filePath, "utf8"));

    expect(Object.keys(file)).toEqual(["format", "version", "project", "metadata"]);
    expect(file.metadata).toEqual({ application: "SlicyWeb Smart Slicer" });
    expect(Object.keys(file.project.scene)).toEqual(["objects"]);
    expect(fs.readdirSync(folder)).toEqual(["cube.wyproj"]);
  });

  it("keeps only the results of the objects of the scene (rules 4 and 5)", () => {
    const saved = content();
    const project = new ProjectManager().createProject(
      { ...saved, objects: [saved.objects[1]] },
      null,
      "",
    );

    expect(Object.keys(project.analysis)).toEqual(["b"]);
    expect(project.recommendations).toEqual({});
  });

  it("refuses a content that is not a valid project (PROJ_002)", () => {
    const saved = content();
    const manager = new ProjectManager();

    // Name not trimmed
    expect(() =>
      manager.createProject(
        { ...saved, objects: [{ ...saved.objects[0], name: " a " }] },
        null,
        "",
      ),
    ).toThrow(/PROJ_002/);

    // A filament of another family than the material
    expect(() =>
      manager.createProject(
        { ...saved, material: material("petg"), filament: filament() },
        null,
        "",
      ),
    ).toThrow(/PROJ_002/);

    // An object without triangles
    expect(() =>
      manager.createProject({ ...saved, meshes: { a: saved.meshes.a } }, null, ""),
    ).toThrow(/PROJ_002/);
  });

  it("a writing that fails gives PROJ_004 and leaves the existing file as it was", async () => {
    const manager = new ProjectManager();
    const filePath = path.join(folder, "cube.wyproj");

    await manager.save(filePath, content(), null);
    const before = fs.readFileSync(filePath, "utf8");

    // The target is a folder: the renaming fails
    const blocked = path.join(folder, "blocked.wyproj");
    fs.mkdirSync(blocked);

    expect(await codeOf(manager.save(blocked, content(), null))).toBe("PROJ_004");
    expect(fs.readFileSync(filePath, "utf8")).toBe(before);
    expect(fs.readdirSync(folder).sort()).toEqual(["blocked.wyproj", "cube.wyproj"]);
  });

  it("saves and opens a large object (500 000 triangles)", async () => {
    const manager = new ProjectManager();
    const filePath = path.join(folder, "large.wyproj");
    const saved = content();
    const triangles = 500_000;
    const positions = new Float32Array(triangles * 9);

    for (let index = 0; index < positions.length; index += 1) {
      positions[index] = Math.sin(index) * 50;
    }

    saved.objects[0] = {
      ...saved.objects[0],
      mesh: { vertices: triangles * 3, triangles },
    };
    saved.meshes.a = positions;

    await manager.save(filePath, saved, null);
    const opened = await manager.open(filePath);

    expect(
      Buffer.compare(
        Buffer.from(opened.meshes.a.buffer),
        Buffer.from(positions.buffer),
      ),
    ).toBe(0);
  });

  it("names a project after its file (Q9 A)", () => {
    expect(projectNameOf(path.join("C:", "Projets", "cube.wyproj"))).toBe("cube");
    expect(projectNameOf("/home/noam/Pièce.WYPROJ")).toBe("Pièce");
  });
});

describe("Files refused (Q16 A)", { timeout: FILE_TEST_TIMEOUT_MS }, () => {
  it("PROJ_001: the file does not exist", async () => {
    expect(
      await codeOf(new ProjectManager().open(path.join(folder, "none.wyproj"))),
    ).toBe("PROJ_001");
  });

  it("PROJ_002: not a .wyproj, not JSON, an unknown field, a damaged triangle, a reference to an object missing", async () => {
    const manager = new ProjectManager();
    const stl = path.join(folder, "cube.stl");
    fs.writeFileSync(stl, "solid cube");
    expect(await codeOf(manager.open(stl))).toBe("PROJ_002");

    const text = path.join(folder, "text.wyproj");
    fs.writeFileSync(text, "{ broken");
    expect(await codeOf(manager.open(text))).toBe("PROJ_002");

    const changes: ((file: FileJson) => void)[] = [
      (file) => {
        file.project.scene.objects[0].color = "red";
      },
      (file) => {
        file.project.extra = true;
      },
      (file) => {
        file.author = "Noam";
      },
      (file) => {
        const meshData: string = file.project.scene.objects[0].meshData;
        file.project.scene.objects[0].meshData = `${meshData.slice(0, -8)}AAAAAAA=`;
      },
      (file) => {
        // 0x7fc00000: NaN
        const bytes = Buffer.from(file.project.scene.objects[0].meshData, "base64");
        bytes.writeUInt32LE(0x7fc00000, 0);
        file.project.scene.objects[0].meshData = bytes.toString("base64");
      },
      (file) => {
        file.project.scene.objects.splice(1, 1);
      },
      (file) => {
        file.project.scene.objects[1].objectId = "a";
      },
    ];

    for (const change of changes) {
      expect(await codeOf(manager.open(await changedFile(change)))).toBe(
        "PROJ_002",
      );
    }
  });

  it("PROJ_003: a newer or an older format version, with the versions", async () => {
    const manager = new ProjectManager();

    for (const [version, newer] of [
      ["3.3.0", true],
      ["4.0.0", true],
      ["2.0.0", false],
    ] as const) {
      const filePath = await changedFile((file) => {
        file.version = version;
        file.project.version = version;
      });

      try {
        await manager.open(filePath);
        expect.unreachable();
      } catch (error) {
        expect(error).toBeInstanceOf(ProjectError);
        expect((error as ProjectError).code).toBe("PROJ_003");
        expect((error as ProjectError).params).toEqual({
          fileVersion: version,
          supportedVersion: "3.2.0",
          newer,
        });
      }
    }
  });

  it("PROJ_005: a file larger than the limit is not read", async () => {
    const filePath = path.join(folder, "cube.wyproj");

    await new ProjectManager().save(filePath, content(), null);

    const size = fs.statSync(filePath).size;

    expect(
      await codeOf(new ProjectManager(undefined, undefined, size - 1).open(filePath)),
    ).toBe("PROJ_005");
    expect(
      await codeOf(new ProjectManager(undefined, undefined, size).open(filePath)),
    ).toBe("no error");
  });

  it("the text of a project is the same at each export (fields in order)", () => {
    const manager = new ProjectManager();
    const project = manager.createProject(content(), null, "cube");

    expect(WYPROJExporter.serialize(project)).toBe(
      WYPROJExporter.serialize(JSON.parse(JSON.stringify(project))),
    );
    expect(manager.openText(WYPROJExporter.serialize(project)).project).toEqual(
      project,
    );
  });
});

describe("Target slicer and vase mode (Phase 14, lot 117)", { timeout: FILE_TEST_TIMEOUT_MS }, () => {
  it("keeps the slicer of the last export", async () => {
    const manager = new ProjectManager();
    const filePath = path.join(folder, "cube.wyproj");

    await manager.save(filePath, { ...content(), targetSlicer: "bambustudio" }, null);

    const opened = await manager.open(filePath);

    expect(opened.project.targetSlicer).toBe("bambustudio");
    expect(opened.project.recommendations.a.recommendedProfile.vaseMode).toBe(
      false,
    );
  });

  it("opens a project of lot 116 or before: no slicer, vase mode from the preset", async () => {
    const filePath = await changedFile((file) => {
      delete file.project.targetSlicer;
      delete file.project.recommendations.a.recommendedProfile.vaseMode;
    });
    const opened = await new ProjectManager().open(filePath);

    expect(opened.project.targetSlicer).toBeNull();
    expect(opened.project.recommendations.a.recommendedProfile.vaseMode).toBe(
      false,
    );
  });

  it("refuses a slicer that is not a target slicer (PROJ_002)", async () => {
    const filePath = await changedFile((file) => {
      file.project.targetSlicer = "simplify3d";
    });

    expect(await codeOf(new ProjectManager().open(filePath))).toBe("PROJ_002");
  });
});

describe("Print settings of the objects (Phase 15, lot 123)", { timeout: FILE_TEST_TIMEOUT_MS }, () => {
  it("keeps the preset chosen and the values changed of each object (Q15 A)", async () => {
    const manager = new ProjectManager();
    const filePath = path.join(folder, "cube.wyproj");
    const saved = content();
    saved.objects[0] = {
      ...saved.objects[0],
      printSettings: {
        preset: "draft",
        values: { quality: { wallCount: 4 }, temperature: { nozzle: 245 } },
      },
    };

    await manager.save(filePath, saved, null);
    const opened = await manager.open(filePath);

    expect(opened.project.scene.objects[0].printSettings).toEqual({
      preset: "draft",
      values: { quality: { wallCount: 4 }, temperature: { nozzle: 245 } },
    });
    expect(opened.project.scene.objects[1].printSettings).toEqual({
      preset: null,
      values: {},
    });
  });

  it("opens a project of lot 122 or before: Automatic, no value changed", async () => {
    const filePath = await changedFile((file) => {
      for (const object of file.project.scene.objects) {
        delete object.printSettings;
      }
    });
    const opened = await new ProjectManager().open(filePath);

    for (const object of opened.project.scene.objects) {
      expect(object.printSettings).toEqual({ preset: null, values: {} });
    }
  });

  it("refuses print settings not valid (PROJ_002): Custom chosen, a value out of its bounds", async () => {
    const custom = await changedFile((file) => {
      file.project.scene.objects[0].printSettings = { preset: "custom", values: {} };
    });
    const bounds = await changedFile((file) => {
      file.project.scene.objects[0].printSettings = {
        preset: null,
        values: { infillDensity: 150 },
      };
    });

    expect(await codeOf(new ProjectManager().open(custom))).toBe("PROJ_002");
    expect(await codeOf(new ProjectManager().open(bounds))).toBe("PROJ_002");
  });
});

describe("Presets of the user in a project (Phase 15, lot 126)", { timeout: FILE_TEST_TIMEOUT_MS }, () => {
  const preset = {
    id: "user_0123456789abcdef0123456789abcdef",
    name: "Mon PLA rapide",
    basePreset: "draft" as const,
    family: "PLA",
    values: { quality: { wallCount: 4 }, temperature: { nozzle: 215 } },
  };
  const other = { ...preset, id: "user_other", name: "Pas utilisé" };

  it("keeps a copy of each preset of the user its objects use, and no other (Q17 A)", async () => {
    const manager = new ProjectManager();
    const filePath = path.join(folder, "cube.wyproj");
    const saved = content();
    saved.objects[0] = {
      ...saved.objects[0],
      printSettings: {
        preset: "draft",
        userPresetId: preset.id,
        values: { infillDensity: 30 },
      },
    };
    saved.userPresets = [preset, other];

    await manager.save(filePath, saved, null);
    const opened = await manager.open(filePath);

    expect(opened.project.userPresets).toEqual([preset]);
    expect(opened.project.scene.objects[0].printSettings).toEqual({
      preset: "draft",
      userPresetId: preset.id,
      values: { infillDensity: 30 },
    });
  });

  it("writes no field userPresets when no object uses a preset of the user", async () => {
    const manager = new ProjectManager();
    const filePath = path.join(folder, "cube.wyproj");
    const saved = content();
    saved.userPresets = [preset];

    await manager.save(filePath, saved, null);
    const file = JSON.parse(fs.readFileSync(filePath, "utf8")) as FileJson;

    expect("userPresets" in file.project).toBe(false);
  });

  it("refuses a preset of the user not valid or the same id twice (PROJ_002)", async () => {
    const twice = await changedFile((file) => {
      file.project.userPresets = [preset, { ...preset, name: "Autre" }];
    });
    const custom = await changedFile((file) => {
      file.project.userPresets = [{ ...preset, basePreset: "custom" }];
    });
    const noBase = await changedFile((file) => {
      file.project.scene.objects[0].printSettings = {
        preset: null,
        userPresetId: preset.id,
        values: {},
      };
    });

    expect(await codeOf(new ProjectManager().open(twice))).toBe("PROJ_002");
    expect(await codeOf(new ProjectManager().open(custom))).toBe("PROJ_002");
    expect(await codeOf(new ProjectManager().open(noBase))).toBe("PROJ_002");
  });
});

describe("Zones of support changed by the user (Phase 19, lot 182, Q4 A)", { timeout: FILE_TEST_TIMEOUT_MS }, () => {
  const edits = {
    added: [3],
    removed: [0, 7],
    basis: {
      rotation: { x: 0, y: 0, z: 90 },
      scale: { x: 1, y: 1, z: 1 },
      z: 0,
    },
  };

  it("writes WYPROJ 3.2.0 (lot 190) and keeps the zones changed of each object", async () => {
    const manager = new ProjectManager();
    const filePath = path.join(folder, "cube.wyproj");
    const saved = content();
    saved.objects[0] = { ...saved.objects[0], supportEdits: edits };

    await manager.save(filePath, saved, null);

    const file = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const opened = await manager.open(filePath);

    expect(file.version).toBe("3.2.0");
    expect(opened.project.scene.objects[0].supportEdits).toEqual(edits);
    expect(opened.project.scene.objects[1].supportEdits).toBeUndefined();
    expect("supportEdits" in file.project.scene.objects[1]).toBe(false);
  });

  it("opens a project of WYPROJ 3.0.0 (lot 181 or before)", async () => {
    const filePath = await changedFile((file) => {
      file.version = "3.0.0";
      file.project.version = "3.0.0";
    });
    const opened = await new ProjectManager().open(filePath);

    expect(opened.project.version).toBe("3.0.0");
    expect(opened.project.scene.objects[0].supportEdits).toBeUndefined();
  });

  it("refuses zones changed not valid (PROJ_002): a key not a whole number, a field unknown", async () => {
    const key = await changedFile((file) => {
      file.project.scene.objects[0].supportEdits = { ...edits, added: [1.5] };
    });
    const field = await changedFile((file) => {
      file.project.scene.objects[0].supportEdits = { ...edits, painted: [] };
    });

    expect(await codeOf(new ProjectManager().open(key))).toBe("PROJ_002");
    expect(await codeOf(new ProjectManager().open(field))).toBe("PROJ_002");
  });
});

describe("Filaments of the project (Phase 20, lot 190, Q16 A, Q20 A)", { timeout: FILE_TEST_TIMEOUT_MS }, () => {
  const slots = (saved: ReturnType<typeof content>) => [
    { color: "#B4B8C0", colorName: null, material: saved.material, filament: saved.filament },
    { color: "#2E7DD7", colorName: "Bleu nuit", material: saved.material, filament: null },
  ];

  it("writes WYPROJ 3.2.0 with the slots, the slot of each object and its parts", async () => {
    const manager = new ProjectManager();
    const filePath = path.join(folder, "robot.wyproj");
    const saved = content();

    saved.filamentSlots = slots(saved);
    saved.objects[0] = {
      ...saved.objects[0],
      filamentSlot: 2,
      parts: [
        { name: "Body", triangleStart: 0, triangleCount: 10, filamentSlot: 1 },
        { name: null, triangleStart: 10, triangleCount: 2, filamentSlot: 2 },
      ],
    };

    await manager.save(filePath, saved, null);

    const file = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const opened = await manager.open(filePath);

    expect(file.version).toBe("3.2.0");
    expect(opened.project.filamentSlots?.map((slot) => [slot.color, slot.colorName])).toEqual([
      ["#B4B8C0", null],
      ["#2E7DD7", "Bleu nuit"],
    ]);
    expect(opened.project.scene.objects[0].filamentSlot).toBe(2);
    expect(opened.project.scene.objects[0].parts?.map((part) => part.filamentSlot)).toEqual([1, 2]);
    // Slot 1: nothing written for the object
    expect("filamentSlot" in file.project.scene.objects[1]).toBe(false);
  });

  it("opens a project of WYPROJ 3.1.0 (lot 189 or before): one slot, the material of the project", async () => {
    const filePath = await changedFile((file) => {
      file.version = "3.1.0";
      file.project.version = "3.1.0";
      delete (file.project as Record<string, unknown>).filamentSlots;
    });
    const opened = await new ProjectManager().open(filePath);

    expect(opened.project.version).toBe("3.1.0");
    expect(opened.project.filamentSlots).toHaveLength(1);
    expect(opened.project.filamentSlots?.[0].material?.id).toBe(opened.project.material?.id);
  });

  it("refuses slots not valid (PROJ_002): an object of a slot missing, parts with a gap, a color", async () => {
    const slot = await changedFile((file) => {
      file.project.scene.objects[0].filamentSlot = 3;
    });
    const gap = await changedFile((file) => {
      file.project.scene.objects[0].parts = [
        { name: null, triangleStart: 0, triangleCount: 5, filamentSlot: 1 },
        { name: null, triangleStart: 6, triangleCount: 6, filamentSlot: 1 },
      ];
    });
    const color = await changedFile((file) => {
      (file.project.filamentSlots as { color: string }[])[0].color = "gray";
    });

    expect(await codeOf(new ProjectManager().open(slot))).toBe("PROJ_002");
    expect(await codeOf(new ProjectManager().open(gap))).toBe("PROJ_002");
    expect(await codeOf(new ProjectManager().open(color))).toBe("PROJ_002");
  });

  it("keeps the painted triangles of an object, their text as it is (lot 191)", async () => {
    const manager = new ProjectManager();
    const filePath = path.join(folder, "painted.wyproj");
    const saved = content();

    saved.filamentSlots = slots(saved);
    saved.objects[0] = { ...saved.objects[0], paint: { triangles: [0, 5], codes: ["841", "8"] } };

    await manager.save(filePath, saved, null);

    const file = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const opened = await manager.open(filePath);

    expect(file.version).toBe("3.2.0");
    expect(opened.project.scene.objects[0].paint).toEqual({ triangles: [0, 5], codes: ["841", "8"] });
    // Not painted: nothing written
    expect("paint" in file.project.scene.objects[1]).toBe(false);
  });

  it("refuses painted triangles not valid (PROJ_002): out of the mesh, not in order, a text", async () => {
    const outside = await changedFile((file) => {
      file.project.scene.objects[0].paint = { triangles: [12], codes: ["8"] };
    });
    const order = await changedFile((file) => {
      file.project.scene.objects[0].paint = { triangles: [3, 1], codes: ["8", "8"] };
    });
    const text = await changedFile((file) => {
      file.project.scene.objects[0].paint = { triangles: [1], codes: ["8g"] };
    });

    expect(await codeOf(new ProjectManager().open(outside))).toBe("PROJ_002");
    expect(await codeOf(new ProjectManager().open(order))).toBe("PROJ_002");
    expect(await codeOf(new ProjectManager().open(text))).toBe("PROJ_002");
  });
});
