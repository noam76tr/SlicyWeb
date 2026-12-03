/**
 * SlicyWeb
 * Profile File IPC Tests
 *
 * The channels profile:export, profile:read and profile:import (Phase 15
 * subject 3, lot 131, ADR-043; decision 142 of Noam):
 * - profile:export writes the profiles of the user chosen in the file of
 *   the Save dialog, with ".wyprofiles" added; a profile of SlicyWeb is
 *   never written (Q5 A);
 * - profile:read reads the file of the Open dialog or a file dropped, and
 *   gives the status of each profile; a file not readable (PRF_001), of
 *   another kind (PRF_002) or too big (PRF_003) is refused;
 * - profile:import writes the profiles chosen through the managers of the
 *   user (new, Replace, Keep both) and gives the summary (Q11, Q15 A);
 * - past the limit of 100, a profile is not added (limit, Q14 A).
 *
 * The profiles of these tests are test data, not real products.
 *
 * Based on:
 * - API_SPEC.md 2.6.0 (ProfileFileIPC Channels)
 * - IMPORT_EXPORT_SPEC.md 3.9.0 (Profile Files)
 * - SECURITY_SPEC.md 2.4.0 (Profile Files Chosen By The User)
 * - ERROR_CODES_SPEC.md 2.14.0 (PRF_001 to PRF_005)
 * - TEST_PLAN.md
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Handler = (
  event: unknown,
  requestId: string,
  payload?: unknown,
) => Promise<unknown>;

const handlers = new Map<string, Handler>();

vi.mock("electron", () => ({
  ipcMain: {
    handle: (channel: string, handler: Handler) =>
      handlers.set(channel, handler),
  },
  BrowserWindow: { fromWebContents: () => null },
  app: { getPath: () => os.tmpdir() },
  dialog: {},
}));

const { ProfileFileIPC, profileFileName } = await import(
  "../../../src/electron/ipc/ProfileFileIPC"
);
const { PrinterService } = await import("../../../src/services/PrinterService");
const { FilamentService } = await import(
  "../../../src/services/FilamentService"
);
const { UserPresetManager } = await import(
  "../../../src/preset_engine/UserPresetManager"
);
const { PrinterManager } = await import(
  "../../../src/printer_database/PrinterManager"
);
const { FilamentManager } = await import(
  "../../../src/filament_database/FilamentManager"
);
const { PrinterProfileStorage } = await import(
  "../../../src/storage/PrinterProfileStorage"
);

type Response = {
  success: boolean;
  data: Record<string, unknown>;
  errors: string[];
};

const printer = {
  id: "ignored",
  brand: "Home",
  model: "Box",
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
  extruder: { type: "bowden" as const, count: 1 },
  supportedMaterials: ["PLA"],
  supportedFilaments: [],
};

const filament = {
  id: "ignored",
  brand: "Home",
  name: "Basic",
  material: "PLA",
  color: "Red",
  diameter: 1.75 as const,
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

const presetDraft = {
  name: "Fast",
  basePreset: "draft" as const,
  family: "PLA",
  values: { infillDensity: 20 },
};

/** A computer: its folders of profiles, its managers and its channels */
function computer(root: string, name: string) {
  const folder = path.join(root, name);
  let ids = 0;
  const printers = new PrinterService(
    new PrinterManager(new PrinterProfileStorage(), () => `user_${name}_${++ids}`),
  );
  const filaments = new FilamentService(
    new FilamentManager(new PrinterProfileStorage(), () => `user_${name}_${++ids}`),
  );
  const presets = new UserPresetManager(
    new PrinterProfileStorage(),
    () => `user_${name}_${++ids}`,
  );

  printers.loadProfiles([
    { folder: path.join(folder, "printers"), source: "Local Custom" },
  ]);
  filaments.loadProfiles([
    { folder: path.join(folder, "filaments"), source: "Local Custom" },
  ]);
  presets.load(path.join(folder, "presets"));

  const dialogs = {
    savePath: null as string | null,
    openPath: null as string | null,
    showSaveDialog: vi.fn(async () =>
      dialogs.savePath
        ? { canceled: false, filePath: dialogs.savePath }
        : { canceled: true },
    ),
    showOpenDialog: vi.fn(async () =>
      dialogs.openPath
        ? { canceled: false, filePaths: [dialogs.openPath] }
        : { canceled: true, filePaths: [] },
    ),
  };

  handlers.clear();
  new ProfileFileIPC({
    printers,
    filaments,
    presets,
    dialogs,
    defaultFolder: root,
  }).register();
  const channels = new Map(handlers);

  const invoke = async (channel: string, payload: unknown): Promise<Response> => {
    const handler = channels.get(channel);
    if (!handler) throw new Error(`No handler for ${channel}`);
    return (await handler({}, "request-1", payload)) as Response;
  };

  return { folder, printers, filaments, presets, dialogs, invoke };
}

const texts = { title: "Profiles", filterName: "SlicyWeb profiles" };

let root: string;

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-profile-files-"));
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

/** A computer with one printer, one filament and one preset of the user */
function filledComputer(name: string) {
  const one = computer(root, name);
  const added = [
    one.printers.addUserPrinter(printer),
    one.filaments.addUserFilament(filament),
    one.presets.add(presetDraft),
  ];
  expect(added.every((result) => result.ok)).toBe(true);
  return one;
}

function selectionOf(one: ReturnType<typeof computer>) {
  return {
    printerIds: one.printers.getUserPrinterIds(),
    filamentIds: one.filaments.getUserFilamentIds(),
    presetIds: one.presets.getAll().map((preset) => preset.id),
  };
}

async function exportAll(one: ReturnType<typeof computer>): Promise<string> {
  one.dialogs.savePath = path.join(root, "Mine");
  const response = await one.invoke("profile:export", {
    selection: selectionOf(one),
    texts: { ...texts, defaultName: "SlicyWeb Profiles" },
  });
  expect(response).toMatchObject({
    success: true,
    data: { fileName: "Mine.wyprofiles", count: 3 },
  });
  return path.join(root, "Mine.wyprofiles");
}

describe("profile:export", () => {
  it("writes the profiles of the user chosen, never a profile of SlicyWeb", async () => {
    const one = filledComputer("one");
    one.printers.addPrinter({ ...printer, id: "official_box", model: "Official" });

    const selection = selectionOf(one);
    one.dialogs.savePath = path.join(root, "Mine");
    const response = await one.invoke("profile:export", {
      selection: {
        ...selection,
        printerIds: [...selection.printerIds, "official_box"],
      },
      texts: { ...texts, defaultName: "SlicyWeb Profiles" },
    });

    expect(response.data).toEqual({ fileName: "Mine.wyprofiles", count: 3 });
    expect(one.dialogs.showSaveDialog).toHaveBeenCalledWith(
      null,
      expect.objectContaining({
        defaultPath: path.join(root, "SlicyWeb Profiles.wyprofiles"),
      }),
    );

    const content = JSON.parse(
      fs.readFileSync(path.join(root, "Mine.wyprofiles"), "utf8"),
    ) as { format: string; profiles: { type: string; source: string }[] };
    expect(content.format).toBe("SlicyWeb Profiles");
    expect(content.profiles.map((item) => [item.type, item.source])).toEqual([
      ["printer", "Local Custom"],
      ["filament", "Local Custom"],
      ["preset", "Local Custom"],
    ]);
    expect(fs.existsSync(path.join(root, "Mine.wyprofiles.tmp"))).toBe(false);
  });

  it("answers canceled when the Save dialog is closed; refuses an empty choice", async () => {
    const one = filledComputer("one");

    expect(
      await one.invoke("profile:export", { selection: selectionOf(one), texts }),
    ).toMatchObject({ success: true, data: { canceled: true } });
    expect(
      await one.invoke("profile:export", {
        selection: { printerIds: [], filamentIds: [], presetIds: ["user_none"] },
        texts,
      }),
    ).toMatchObject({ success: false });
  });

  it("proposes a file name Windows can hold", () => {
    expect(profileFileName('My: "profiles"?. ')).toBe("My profiles.wyprofiles");
    expect(profileFileName("")).toBe("SlicyWeb Profiles.wyprofiles");
  });
});

describe("profile:read and profile:import", () => {
  it("imports the new profiles on another computer, then finds them the same", async () => {
    const file = await exportAll(filledComputer("one"));
    const two = computer(root, "two");
    two.dialogs.openPath = file;

    const read = await two.invoke("profile:read", { texts });
    expect(read.success).toBe(true);
    expect(read.data.fileName).toBe("Mine.wyprofiles");
    const entries = read.data.entries as { status: string; name: string }[];
    expect(entries.map((entry) => [entry.status, entry.name])).toEqual([
      ["new", "Home Box"],
      ["new", "Home Basic Red"],
      ["new", "Fast"],
    ]);

    const imported = await two.invoke("profile:import", {
      token: read.data.token,
      choices: [0, 1, 2].map((index) => ({ index, action: "import" })),
    });
    expect(imported.data.summary).toEqual({
      added: 3,
      replaced: 0,
      skipped: 0,
      failed: [],
    });
    expect(two.printers.getUserPrinterIds()).toEqual(["user_one_1"]);
    expect(two.filaments.getFilaments()[0]?.pricePerKg).toBe(20);
    expect(two.presets.getAll()[0]?.name).toBe("Fast");

    // The token is used once
    expect(
      await two.invoke("profile:import", { token: read.data.token, choices: [] }),
    ).toMatchObject({ success: false });

    const again = await two.invoke("profile:read", { filePath: file });
    expect(
      (again.data.entries as { status: string }[]).map((entry) => entry.status),
    ).toEqual(["identical", "identical", "identical"]);
  });

  it("Replace keeps the id, Keep both adds a copy with (2)", async () => {
    const one = filledComputer("one");
    const file = await exportAll(one);
    const [id] = one.filaments.getUserFilamentIds();
    const presetId = one.presets.getAll()[0]?.id ?? "";
    expect(
      one.filaments.updateUserFilament({ ...filament, id: id ?? "", pricePerKg: 30 }).ok,
    ).toBe(true);
    expect(
      one.presets.update({ id: presetId, ...presetDraft, values: {} }).ok,
    ).toBe(true);

    const read = await one.invoke("profile:read", { filePath: file });
    expect(
      (read.data.entries as { status: string }[]).map((entry) => entry.status),
    ).toEqual(["identical", "different", "different"]);

    const imported = await one.invoke("profile:import", {
      token: read.data.token,
      choices: [
        { index: 1, action: "replace" },
        { index: 2, action: "keepBoth" },
      ],
    });
    expect(imported.data.summary).toEqual({
      added: 1,
      replaced: 1,
      skipped: 1,
      failed: [],
    });
    expect(one.filaments.getFilaments()[0]).toMatchObject({ id, pricePerKg: 20 });
    expect(one.presets.getAll().map((preset) => preset.name)).toEqual([
      "Fast",
      "Fast (2)",
    ]);
  });

  it("past the limit of 100, a profile is not added", async () => {
    const file = await exportAll(filledComputer("one"));
    const two = computer(root, "two");

    for (let index = 0; index < 99; index += 1) {
      expect(two.presets.add({ ...presetDraft, name: `P ${index}` }).ok).toBe(true);
    }

    const read = await two.invoke("profile:read", { filePath: file });
    const entries = read.data.entries as { status: string }[];
    expect(entries.map((entry) => entry.status)).toEqual(["new", "new", "new"]);

    // A preset added between the reading and the import
    expect(two.presets.add({ ...presetDraft, name: "Last" }).ok).toBe(true);

    const imported = await two.invoke("profile:import", {
      token: read.data.token,
      choices: [{ index: 2, action: "import" }],
    });
    expect(imported.data.summary).toMatchObject({
      added: 0,
      failed: [{ index: 2, name: "Fast", code: "PRE_005", limit: true }],
    });
  });

  it("refuses a file not readable, of another kind or too big", async () => {
    const one = computer(root, "one");
    const write = (name: string, content: string | Buffer): string => {
      const filePath = path.join(root, name);
      fs.writeFileSync(filePath, content);
      return filePath;
    };

    const cases: [string, string][] = [
      [write("broken.wyprofiles", "{ not json"), "PRF_001"],
      [path.join(root, "missing.wyprofiles"), "PRF_001"],
      [write("other.json", "{}"), "PRF_002"],
      [write("other.wyprofiles", '{ "format": "Other" }'), "PRF_002"],
      [
        write("big.wyprofiles", Buffer.alloc(5 * 1024 * 1024 + 1, 32)),
        "PRF_003",
      ],
    ];

    for (const [filePath, code] of cases) {
      const response = await one.invoke("profile:read", { filePath });
      expect(response).toMatchObject({ success: false, data: { code } });
      expect(response.errors[0]).toMatch(new RegExp(`^${code} `));
      expect(response.errors[0]).not.toContain(root);
    }
  });
});
