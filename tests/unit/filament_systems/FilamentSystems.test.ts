/**
 * SlicyWeb
 * Filament System Tests
 *
 * Phase 20, subject 1 (ADR-050; decision 199 of Noam, Q3 A to Q11 A):
 * - every file of data/filament-systems/ passes FilamentSystemFileSchema,
 *   names a printer of data/printers/ and is listed in index.json with
 *   its SHA-256 and in SOURCES.md; no printer profile changed format;
 * - a printer with several toolheads and no accessory: maxFilaments is
 *   its number of toolheads (Q10 A); Bambu Lab H2C 24, 7 without the AMS
 *   (Q11 A); Prusa CORE One L+ has no file (Q8 A);
 * - the schema refuses an unknown field, 0 filaments, more filaments
 *   without the accessory than with it, and an id that is not its
 *   printer;
 * - FilamentSystemService loads the folder and refuses a bad file
 *   (SCH_001) without stopping the others;
 * - FilamentCapacity: the line Filaments of the Printer section (single,
 *   toolheads, system with or without accessory, number not published,
 *   printer of the user with two toolheads);
 * - FilamentSystemRepositorySync refuses a file that is not the one of
 *   its entry (SYNC_004).
 *
 * Based on:
 * - DATA_SCHEMA.md (Filament System Schema)
 * - DECISIONS.md (ADR-050)
 * - TEST_PLAN.md
 */

import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { FilamentSystemRepositorySync } from "../../../src/repositories/FilamentSystemRepositorySync";
import { PROFILE_REPOSITORY_URL } from "../../../src/repositories/ProfileRepositorySync";
import {
  FilamentSystemFileSchema,
  FilamentSystemSchema,
} from "../../../src/schemas/FilamentSystemSchema";
import { PrinterProfileFileSchema } from "../../../src/schemas/PrinterSchema";
import { FilamentSystemIndexSchema } from "../../../src/schemas/ProfileRepositorySchema";
import { filamentCapacity } from "../../../src/services/FilamentCapacity";
import { FilamentSystemService } from "../../../src/services/FilamentSystemService";
import type { FilamentSystem } from "../../../src/types/FilamentSystem";
import { SIGNED, withSignatures } from "../../helpers/profileSigning";

const DATA = path.resolve(__dirname, "../../../data");
const FOLDER = path.join(DATA, "filament-systems");

const files = fs
  .readdirSync(FOLDER)
  .filter((name) => name.endsWith(".json") && name !== "index.json")
  .sort();

function printer(id: string) {
  return PrinterProfileFileSchema.parse(
    JSON.parse(
      fs.readFileSync(path.join(DATA, "printers", `${id}.json`), "utf8"),
    ) as unknown,
  ).data;
}

function system(id: string): FilamentSystem {
  return FilamentSystemFileSchema.parse(
    JSON.parse(fs.readFileSync(path.join(FOLDER, `${id}.json`), "utf8")),
  ).data;
}

const SYSTEM: FilamentSystem = {
  printerId: "bambu_x1c",
  name: "AMS",
  maxFilaments: 16,
  requiresAccessory: true,
  maxFilamentsWithoutAccessory: null,
};

describe("Filament systems of data/filament-systems", () => {
  it.each(files)("%s passes the schema and names a printer", (name) => {
    const file = FilamentSystemFileSchema.parse(
      JSON.parse(fs.readFileSync(path.join(FOLDER, name), "utf8")),
    );

    expect(`${file.id}.json`).toBe(name);
    expect(file.source).toBe("Official");
    expect(file.validated).toBe(false);
    expect(printer(file.id).id).toBe(file.id);
  });

  it("lists each file in index.json with its SHA-256, and in SOURCES.md", () => {
    const index = FilamentSystemIndexSchema.parse(
      JSON.parse(fs.readFileSync(path.join(FOLDER, "index.json"), "utf8")),
    );
    const sources = fs.readFileSync(path.join(FOLDER, "SOURCES.md"), "utf8");

    expect(index.profiles.map(({ file }) => file)).toEqual(files);
    for (const { file, id, sha256 } of index.profiles) {
      expect(`${id}.json`).toBe(file);
      expect(
        createHash("sha256")
          .update(fs.readFileSync(path.join(FOLDER, file)))
          .digest("hex"),
      ).toBe(sha256);
      expect(sources).toContain(id);
    }
  });

  it("keeps the number of toolheads for a printer without accessory", () => {
    for (const name of files) {
      const data = system(name.slice(0, -".json".length));
      if (data.name === null) {
        expect(data.maxFilaments).toBe(printer(data.printerId).extruder.count);
        expect(data.requiresAccessory).toBe(false);
      }
    }
    expect(system("prusa_xl_plus_5_toolhead").maxFilaments).toBe(5);
    expect(system("bambu_h2c")).toMatchObject({
      name: "AMS",
      maxFilaments: 24,
      maxFilamentsWithoutAccessory: 7,
    });
    expect(files).not.toContain("prusa_core_one_l_plus.json");
    expect(files).not.toContain("prusa_xl_plus.json");
  });

  it("refuses an unknown field, 0, too many without accessory, another id", () => {
    expect(FilamentSystemSchema.safeParse(SYSTEM).success).toBe(true);
    expect(
      FilamentSystemSchema.safeParse({ ...SYSTEM, colors: 16 }).success,
    ).toBe(false);
    expect(
      FilamentSystemSchema.safeParse({ ...SYSTEM, maxFilaments: 0 }).success,
    ).toBe(false);
    expect(
      FilamentSystemSchema.safeParse({
        ...SYSTEM,
        maxFilamentsWithoutAccessory: 17,
      }).success,
    ).toBe(false);
    expect(
      FilamentSystemFileSchema.safeParse({
        id: "bambu_p1s",
        type: "filament-system",
        version: "1.0.0",
        source: "Official",
        data: SYSTEM,
        validated: false,
      }).success,
    ).toBe(false);
  });
});

describe("FilamentSystemService", () => {
  let root = "";

  afterEach(() => {
    if (root) fs.rmSync(root, { recursive: true, force: true });
  });

  it("loads data/filament-systems/, none refused", () => {
    const service = new FilamentSystemService();

    expect(service.loadProfiles(FOLDER)).toEqual({
      loaded: files.length,
      rejected: [],
    });
    expect(
      service
        .getFilamentSystems()
        .find((item) => item.printerId === "bambu_x1c"),
    ).toEqual(SYSTEM);
  });

  it("refuses a bad file (SCH_001) and keeps the others", () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-systems-"));
    fs.copyFileSync(
      path.join(FOLDER, "bambu_x1c.json"),
      path.join(root, "bambu_x1c.json"),
    );
    fs.writeFileSync(path.join(root, "broken.json"), '{ "id": ');
    fs.writeFileSync(
      path.join(root, "bambu_p1s.json"),
      JSON.stringify({
        id: "bambu_p1s",
        type: "filament-system",
        version: "1.0.0",
        source: "Community",
        data: { ...SYSTEM, printerId: "bambu_p1s" },
        validated: false,
      }),
    );

    const service = new FilamentSystemService();
    const result = service.loadProfiles(root);

    expect(result.loaded).toBe(1);
    expect(
      result.rejected.map(({ fileName, code }) => [fileName, code]),
    ).toEqual([
      ["broken.json", "SCH_001"],
      ["bambu_p1s.json", "SCH_001"],
    ]);
    expect(service.getFilamentSystems()).toEqual([SYSTEM]);
  });
});

describe("FilamentCapacity", () => {
  const one = { extruder: { type: "direct_drive" as const, count: 1 } };
  const two = { extruder: { type: "bowden" as const, count: 2 } };

  it("gives the line Filaments of each case", () => {
    expect(filamentCapacity(one, undefined)).toEqual({
      kind: "single",
      limit: 1,
    });
    expect(filamentCapacity(two, undefined)).toEqual({
      kind: "toolheads",
      limit: 2,
      toolheads: 2,
    });
    expect(filamentCapacity(one, SYSTEM)).toEqual({
      kind: "system",
      limit: 16,
      system: "AMS",
      requiresAccessory: true,
      withoutAccessory: null,
    });
    expect(
      filamentCapacity(one, { ...SYSTEM, name: "CANVAS", maxFilaments: null }),
    ).toEqual({ kind: "notPublished", limit: 1, system: "CANVAS" });
    expect(
      filamentCapacity(two, {
        ...SYSTEM,
        name: null,
        maxFilaments: 2,
        requiresAccessory: false,
      }),
    ).toEqual({ kind: "toolheads", limit: 2, toolheads: 2 });
    expect(
      filamentCapacity(printer("bambu_h2c"), system("bambu_h2c")),
    ).toMatchObject({ kind: "system", limit: 24, withoutAccessory: 7 });
  });
});

describe("FilamentSystemRepositorySync", () => {
  it("refuses a file that is not the one of its entry (SYNC_004)", async () => {
    const text = fs.readFileSync(path.join(FOLDER, "bambu_p1s.json"), "utf8");
    const index = {
      type: "filament-system-index",
      version: "1.0.0",
      tag: "v1.5.0",
      profiles: [
        {
          file: "bambu_x1c.json",
          id: "bambu_x1c",
          sha256: createHash("sha256").update(text, "utf8").digest("hex"),
        },
      ],
    };
    const repository = new Map([
      ["main/filament-systems/index.json", JSON.stringify(index)],
      ["v1.5.0/filament-systems/bambu_x1c.json", text],
    ]);
    const result = await new FilamentSystemRepositorySync({
      ...SIGNED,
      fetch: (input: RequestInfo | URL) => {
        const content = withSignatures(
          repository,
          String(input).slice(PROFILE_REPOSITORY_URL.length),
        );
        return Promise.resolve(
          content === undefined
            ? new Response("Not Found", { status: 404 })
            : new Response(content, { status: 200 }),
        );
      },
    }).download();

    expect(result).toMatchObject({ ok: false, code: "SYNC_004" });
  });
});
