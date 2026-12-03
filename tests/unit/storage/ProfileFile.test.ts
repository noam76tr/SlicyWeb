/**
 * SlicyWeb
 * Profile File Tests
 *
 * The file of profiles of the user (.wyprofiles, Phase 15 subject 3, lot
 * 131, ADR-043; decision 142 of Noam):
 * - the file written has its header and the envelopes of the user data
 *   folder, and is read again as it was written (Q3 A);
 * - a whole file is refused when it is not JSON (PRF_001), of another
 *   format or of a newer major version (PRF_002), or with more than 300
 *   profiles (PRF_003) (Q13 A);
 * - a profile not valid, a profile of SlicyWeb or the same id twice is
 *   refused alone (Q5, Q13 A);
 * - each profile is new, already here (same or different), or refused;
 *   the new profiles past the limit of 100 of their kind are refused
 *   (Q10, Q14 A);
 * - "Keep both" gives a new id; a name already taken gets "(2)", "(3)"
 *   (Q11, Q12 A).
 *
 * The profiles of these tests are test data, not real products.
 *
 * Based on:
 * - DATA_SCHEMA.md 3.24.0 (Profile File Schema)
 * - IMPORT_EXPORT_SPEC.md 3.9.0 (Profile Files)
 * - ERROR_CODES_SPEC.md 2.14.0 (PRF_001 to PRF_003)
 * - TEST_PLAN.md
 */

import { describe, expect, it } from "vitest";

import { APPLICATION_VERSION } from "../../../src/constants/ApplicationConstants";
import {
  MAX_PROFILES_PER_FILE,
  PROFILE_FILE_FORMAT,
  PROFILE_FILE_FORMAT_VERSION,
} from "../../../src/constants/ProfileFileConstants";
import {
  buildProfileFile,
  planImport,
  prepareImport,
  readProfileFile,
  type CurrentProfiles,
} from "../../../src/storage/ProfileFile";
import type { Filament } from "../../../src/types/Filament";
import type { Printer } from "../../../src/types/Printer";
import type { KindedProfile } from "../../../src/types/ProfileFile";
import type { UserPreset } from "../../../src/types/UserPreset";

function testPrinter(id: string, model: string): Printer {
  return {
    id,
    brand: "Home",
    model,
    series: "",
    manufacturer: "Home",
    firmware: "",
    releaseDate: "",
    supported: true,
    buildVolume: { x: 220, y: 220, z: 250 },
    defaultNozzle: 0.4,
    supportedNozzles: [0.4],
    motion: {
      maxPrintSpeed: 200,
      maxTravelSpeed: null,
      maxAcceleration: null,
      maxJerk: null,
    },
    thermal: { maxNozzleTemp: 260, maxBedTemp: 100, maxChamberTemp: null },
    cooling: { partFan: true, auxFan: false, chamberFan: false },
    extruder: { type: "bowden", count: 1 },
    supportedMaterials: ["PLA"],
    supportedFilaments: [],
  };
}

function testFilament(id: string, name: string): Filament {
  return {
    id,
    brand: "Home",
    name,
    material: "PLA",
    color: "Red",
    diameter: 1.75,
    density: 1.24,
    pricePerKg: 20,
    temperature: { minNozzle: 190, maxNozzle: 230, minBed: null, maxBed: 60 },
    manufacturerSettings: {
      retractionDistance: null,
      retractionSpeed: null,
      fanSpeed: 100,
      nozzleTemperature: 210,
      bedTemperature: null,
    },
    recommendedProfile: {},
  };
}

function testPreset(id: string, name: string): UserPreset {
  return {
    id,
    name,
    basePreset: "draft",
    family: "PLA",
    values: { infillDensity: 20 },
  };
}

const printer = testPrinter("user_box", "Box");
const filament = testFilament("user_red", "Basic");
const preset = testPreset("user_fast", "Fast");

const profiles: KindedProfile[] = [
  { kind: "printer", profile: printer },
  { kind: "filament", profile: filament },
  { kind: "preset", profile: preset },
];

function fileText(items: unknown[], header: Record<string, unknown> = {}): string {
  return JSON.stringify({
    ...buildProfileFile([], "2026-12-03T10:00:00.000Z"),
    profiles: items,
    ...header,
  });
}

function envelope<T extends { id: string }>(
  type: string,
  data: T,
  source = "Local Custom",
): Record<string, unknown> {
  return { id: data.id, type, version: "1.0.0", source, data, validated: false };
}

function nothingHere(): CurrentProfiles {
  return {
    printers: [],
    userPrinterIds: [],
    filaments: [],
    userFilamentIds: [],
    presets: [],
  };
}

function readOk(text: string) {
  const reading = readProfileFile(text);

  if (!reading.ok) {
    throw new Error(`refused: ${reading.code}`);
  }

  return reading.profiles;
}

describe("Profile file: writing and reading", () => {
  it("writes the header and the envelopes, then reads them again", () => {
    const content = buildProfileFile(profiles, "2026-12-03T10:00:00.000Z");

    expect(content).toMatchObject({
      format: PROFILE_FILE_FORMAT,
      formatVersion: PROFILE_FILE_FORMAT_VERSION,
      applicationVersion: APPLICATION_VERSION,
      createdAt: "2026-12-03T10:00:00.000Z",
    });
    expect((content.profiles as unknown[])[1]).toEqual(
      envelope("filament", filament),
    );

    const read = readOk(JSON.stringify(content));
    expect(read.map((item) => item.value)).toEqual(profiles);
    expect(read.map((item) => item.name)).toEqual([
      "Home Box",
      "Home Basic Red",
      "Fast",
    ]);
  });

  it("refuses a whole file: not JSON, other format, newer version, too many", () => {
    expect(readProfileFile('{ "format": ')).toMatchObject({
      ok: false,
      code: "PRF_001",
    });
    expect(readProfileFile(fileText([], { format: "Other" }))).toMatchObject({
      ok: false,
      code: "PRF_002",
    });
    expect(readProfileFile(fileText([], { formatVersion: "2.0.0" }))).toMatchObject({
      ok: false,
      code: "PRF_002",
    });
    expect(
      readProfileFile(
        fileText(
          Array.from({ length: MAX_PROFILES_PER_FILE + 1 }, () =>
            envelope("preset", preset),
          ),
        ),
      ),
    ).toMatchObject({ ok: false, code: "PRF_003" });

    // A newer minor version is read
    expect(readProfileFile(fileText([], { formatVersion: "1.4.0" })).ok).toBe(
      true,
    );
  });

  it("refuses alone a profile not valid, of SlicyWeb or twice in the file", () => {
    const read = readOk(
      fileText([
        envelope("printer", { ...printer, buildVolume: { x: -1, y: 1, z: 1 } }),
        envelope("filament", filament, "Official"),
        envelope("preset", preset),
        envelope("preset", { ...preset, name: "Again" }),
        { id: "x", type: "camera", data: {} },
        envelope("preset", testPreset("user_ok", "Ok")),
      ]),
    );

    expect(read.map((item) => [item.kind, item.refusal])).toEqual([
      ["printer", "invalid"],
      ["filament", "official"],
      ["preset", null],
      ["preset", "duplicate"],
      [null, "invalid"],
      ["preset", null],
    ]);
    expect(read[0]?.name).toBe("Home Box");
    expect(read[0]?.detail).toContain("buildVolume");
  });
});

describe("Profile file: status of each profile", () => {
  it("new, already here (same or different), of SlicyWeb", () => {
    const read = readOk(
      fileText([
        envelope("printer", printer),
        envelope("filament", { ...filament, pricePerKg: 25 }),
        envelope("preset", preset),
        envelope("printer", testPrinter("official_box", "Box")),
      ]),
    );
    const entries = planImport(read, {
      printers: [printer, testPrinter("official_box", "Official")],
      userPrinterIds: [printer.id],
      filaments: [filament],
      userFilamentIds: [filament.id],
      presets: [],
    });

    expect(entries.map((entry) => [entry.status, entry.refusal])).toEqual([
      ["identical", null],
      ["different", null],
      ["new", null],
      ["refused", "official"],
    ]);
  });

  it("refuses the new profiles past the limit of 100 of their kind", () => {
    const presets = Array.from({ length: 99 }, (_, index) =>
      testPreset(`user_p${index}`, `P${index}`),
    );
    const read = readOk(
      fileText([
        envelope("preset", testPreset("user_a", "A")),
        envelope("preset", testPreset("user_b", "B")),
        envelope("preset", presets[0] as UserPreset),
      ]),
    );
    const entries = planImport(read, { ...nothingHere(), presets });

    expect(entries.map((entry) => [entry.status, entry.refusal])).toEqual([
      ["new", null],
      ["refused", "limit"],
      ["identical", null],
    ]);
  });
});

describe("Profile file: profiles to write", () => {
  it("keeps the id of a new profile; Keep both gives a new id and (2)", () => {
    const changed = { ...filament, pricePerKg: 25 };
    const read = readOk(
      fileText([
        envelope("filament", changed),
        envelope("preset", testPreset("user_new", "Fast")),
        envelope("preset", testPreset("user_other", "fast")),
        envelope("printer", printer),
      ]),
    );
    const current: CurrentProfiles = {
      ...nothingHere(),
      filaments: [filament],
      userFilamentIds: [filament.id],
      presets: [preset],
    };
    const entries = planImport(read, current);
    const operations = prepareImport(
      read,
      entries,
      [
        { index: 0, action: "keepBoth" },
        { index: 1, action: "import" },
        { index: 2, action: "import" },
        { index: 3, action: "import" },
      ],
      current,
      (kind) => `user_copy_${kind}`,
    );

    expect(
      operations.map((operation) => [
        operation.action,
        operation.value.profile.id,
        operation.value.kind === "filament"
          ? operation.value.profile.name
          : operation.value.kind === "preset"
            ? operation.value.profile.name
            : operation.value.profile.model,
      ]),
    ).toEqual([
      ["add", "user_copy_filament", "Basic (2)"],
      ["add", "user_new", "Fast (2)"],
      ["add", "user_other", "fast (3)"],
      ["add", "user_box", "Box"],
    ]);
  });

  it("Replace keeps the id and the name; identical and refused are ignored", () => {
    const changed = { ...filament, pricePerKg: 25 };
    const read = readOk(
      fileText([
        envelope("filament", changed),
        envelope("preset", preset),
        envelope("printer", printer, "Official"),
      ]),
    );
    const current: CurrentProfiles = {
      ...nothingHere(),
      filaments: [filament],
      userFilamentIds: [filament.id],
      presets: [preset],
    };
    const operations = prepareImport(
      read,
      planImport(read, current),
      [
        { index: 0, action: "replace" },
        { index: 1, action: "replace" },
        { index: 2, action: "import" },
      ],
      current,
      () => "user_never",
    );

    expect(operations).toEqual([
      { index: 0, action: "replace", value: { kind: "filament", profile: changed } },
    ]);
  });

  it("a preset name of 50 characters keeps 50 characters with (2)", () => {
    const long = "L".repeat(50);
    const read = readOk(fileText([envelope("preset", testPreset("user_long", long))]));
    const current: CurrentProfiles = {
      ...nothingHere(),
      presets: [testPreset("user_here", long)],
    };
    const [operation] = prepareImport(
      read,
      planImport(read, current),
      [{ index: 0, action: "import" }],
      current,
      () => "user_never",
    );

    expect(operation?.value.kind === "preset" && operation.value.profile.name).toBe(
      `${"L".repeat(46)} (2)`,
    );
  });
});
