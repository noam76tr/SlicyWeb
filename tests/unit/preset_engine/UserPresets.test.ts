/**
 * SlicyWeb
 * User Presets Tests (main process)
 *
 * Presets of the user (Phase 15, lot 126, Preset Library; ADR-042;
 * decision 138 of Noam, Q6, Q7, Q15 and Q16 A):
 * - add writes <id>.json in the presets/ folder (Repository Data Schema
 *   envelope, type preset, source Local Custom); the id is chosen by the
 *   main process; the preset is loaded again at the next start;
 * - update replaces the file, remove deletes it;
 * - the same name (case ignored) is refused (PRE_004), an unknown id is
 *   PRE_001, a shipped preset is PRE_003, 100 presets at most (PRE_005,
 *   LIMIT), a file not written changes nothing (PRE_005);
 * - a damaged file is refused (PRE_002) without stopping the others;
 * - the channels preset:add, preset:update, preset:remove validate the
 *   payload.
 *
 * Based on:
 * - DATA_SCHEMA.md (3.23.0: User Preset Schema)
 * - API_SPEC.md 2.5.0 (PresetIPC Channels)
 * - ERROR_CODES_SPEC.md 2.13.0 (PRE_001 to PRE_005)
 * - TEST_PLAN.md (lot 126)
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
}));

const { PresetIPC } = await import("../../../src/electron/ipc/PresetIPC");
const { PresetLoader } = await import("../../../src/preset_engine/PresetLoader");
const { UserPresetManager, LIMIT_REASON } = await import(
  "../../../src/preset_engine/UserPresetManager"
);
const { UserPresetFileSchema, MAX_USER_PRESETS, userPresetNameOf } =
  await import("../../../src/schemas/UserPresetSchema");
const { PrinterProfileStorage } = await import(
  "../../../src/storage/PrinterProfileStorage"
);

type Draft = Parameters<InstanceType<typeof UserPresetManager>["add"]>[0];

function draft(name: string): Draft {
  return {
    name,
    basePreset: "draft",
    family: "PLA",
    values: {
      quality: { wallCount: 4 },
      infillDensity: 20,
      temperature: { nozzle: 215 },
    },
  };
}

let folder: string;
let ids: number;

function newManager(storage = new PrinterProfileStorage()) {
  const manager = new UserPresetManager(storage, () => `user_test_${++ids}`);
  manager.load(folder);
  return manager;
}

beforeEach(() => {
  folder = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-presets-"));
  ids = 0;
  handlers.clear();
});

afterEach(() => {
  fs.rmSync(folder, { recursive: true, force: true });
});

describe("Presets of the user (UserPresetManager)", () => {
  it("adds a preset in its own file and reads it again at the next start", () => {
    const manager = newManager();
    const result = manager.add(draft("Mon PLA rapide"));

    expect(result.ok).toBe(true);
    const file = JSON.parse(
      fs.readFileSync(path.join(folder, "user_test_1.json"), "utf8"),
    ) as unknown;
    const parsed = UserPresetFileSchema.parse(file);
    expect(parsed.type).toBe("preset");
    expect(parsed.source).toBe("Local Custom");
    expect(parsed.data.name).toBe("Mon PLA rapide");

    const again = newManager();
    expect(again.getAll()).toEqual([
      { id: "user_test_1", ...draft("Mon PLA rapide") },
    ]);
  });

  it("keeps the presets sorted by name; updates and removes", () => {
    const manager = newManager();
    manager.add(draft("Zèbre"));
    manager.add(draft("alpha"));
    manager.add(draft("מהיר"));
    expect(manager.getAll().map((preset) => preset.name)).toEqual([
      "alpha",
      "Zèbre",
      "מהיר",
    ]);

    const [alpha] = manager.getAll();
    const renamed = manager.update({ ...alpha, name: "Beta" });
    expect(renamed.ok).toBe(true);
    expect(newManager().getAll().map((preset) => preset.name)).toContain("Beta");

    const removed = manager.remove(alpha.id);
    expect(removed.ok).toBe(true);
    expect(fs.existsSync(path.join(folder, `${alpha.id}.json`))).toBe(false);
    expect(newManager().getAll()).toHaveLength(2);
  });

  it("refuses a name taken, an unknown preset and a shipped preset", () => {
    const manager = newManager();
    manager.add(draft("Mon PLA"));

    expect(manager.add(draft("mon pla"))).toMatchObject({
      ok: false,
      code: "PRE_004",
    });
    expect(
      manager.update({ id: "user_unknown", ...draft("Autre") }),
    ).toMatchObject({ ok: false, code: "PRE_001" });
    expect(manager.remove("balanced")).toMatchObject({
      ok: false,
      code: "PRE_003",
    });
    expect(manager.getAll()).toHaveLength(1);
  });

  it("refuses a preset past the limit of 100", () => {
    const manager = newManager();

    for (let index = 0; index < MAX_USER_PRESETS; index += 1) {
      expect(manager.add(draft(`P ${index}`)).ok).toBe(true);
    }

    expect(manager.add(draft("One more"))).toEqual({
      ok: false,
      code: "PRE_005",
      reason: LIMIT_REASON,
    });
  });

  it("changes nothing when the file is not written (PRE_005, no path)", () => {
    const storage = new PrinterProfileStorage();
    const manager = newManager(storage);
    vi.spyOn(storage, "writeFile").mockImplementation(() => {
      throw Object.assign(new Error(`EACCES: ${folder}`), { code: "EACCES" });
    });

    expect(manager.add(draft("Mon PLA"))).toEqual({
      ok: false,
      code: "PRE_005",
      reason: "EACCES",
    });
    expect(manager.getAll()).toEqual([]);
  });

  it("ignores a damaged file and keeps the others (PRE_002)", () => {
    newManager().add(draft("Bon"));
    fs.writeFileSync(path.join(folder, "broken.json"), "{");
    fs.writeFileSync(
      path.join(folder, "other.json"),
      JSON.stringify({
        id: "user_x",
        type: "preset",
        version: "1.0.0",
        source: "Official",
        data: { id: "user_x", ...draft("Autre") },
        validated: false,
      }),
    );

    const manager = new UserPresetManager();
    const result = manager.load(folder);

    expect(result.loaded).toBe(1);
    expect(result.rejected.map(({ fileName, code }) => [fileName, code])).toEqual([
      ["broken.json", "PRE_002"],
      ["other.json", "PRE_002"],
    ]);
  });

  it("checks the names: 1 to 50 characters, trimmed", () => {
    expect(userPresetNameOf("  Mon PLA  ")).toBe("Mon PLA");
    expect(userPresetNameOf("   ")).toBeNull();
    expect(userPresetNameOf("x".repeat(51))).toBeNull();
    expect(userPresetNameOf("é".repeat(50))).toBe("é".repeat(50));
  });
});

describe("preset:add, preset:update, preset:remove (API_SPEC.md 2.5.0)", () => {
  function register() {
    const manager = newManager();
    new PresetIPC(new PresetLoader(), manager).register();
    return manager;
  }

  it("adds, updates and removes through the channels", async () => {
    register();

    const added = (await handlers.get("preset:add")?.(null, "r1", draft("Rapide"))) as {
      success: boolean;
      data: { preset: { id: string; name: string } };
    };
    expect(added.success).toBe(true);
    expect(added.data.preset.id).toBe("user_test_1");

    const updated = (await handlers.get("preset:update")?.(null, "r2", {
      ...draft("Plus rapide"),
      id: "user_test_1",
    })) as { success: boolean };
    expect(updated.success).toBe(true);

    const all = (await handlers.get("preset:getAll")?.(null, "r3")) as {
      data: { userPresets: { name: string }[] };
    };
    expect(all.data.userPresets.map((preset) => preset.name)).toEqual([
      "Plus rapide",
    ]);

    const removed = (await handlers.get("preset:remove")?.(null, "r4", {
      presetId: "user_test_1",
    })) as { success: boolean; data: { presetId: string } };
    expect(removed).toMatchObject({
      success: true,
      data: { presetId: "user_test_1" },
    });
  });

  it("refuses an invalid payload and gives the code of a refusal", async () => {
    register();

    const invalid = (await handlers.get("preset:add")?.(null, "r1", {
      ...draft("Rapide"),
      basePreset: "custom",
    })) as { success: boolean; errors: string[] };
    expect(invalid.success).toBe(false);
    expect(invalid.errors[0]).toContain("basePreset");

    const missing = (await handlers.get("preset:remove")?.(null, "r2", {
      presetId: "user_nothing",
    })) as { success: boolean; errors: string[] };
    expect(missing.success).toBe(false);
    expect(missing.errors[0]).toMatch(/^PRE_001 /);
  });
});
