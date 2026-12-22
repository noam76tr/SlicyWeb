/**
 * SlicyWeb
 * Preferences Service Tests
 *
 * Preferences window (lot 114, ADR-039; decision 123 of Noam, Q1 to
 * Q12 A): the space between the objects typed is read from 0 to 50 mm,
 * decimals, comma accepted, never empty (Q5 A); the interval of the
 * automatic save in whole minutes from 1 to 60, given in seconds (Q9 A);
 * load() reads layout, the settings of the start and project; each change
 * is shown at once and saved as a whole block (settings:update), the
 * other fields of printer and material kept (Q10 A); a change of the
 * automatic save starts it again; a save refused reads the settings
 * again.
 *
 * The bridge window.slicyWeb is replaced by a fake one: the tests run in
 * Node.js, without Electron.
 *
 * Based on:
 * - USER_SETTINGS_SPEC.md (2.5.0)
 * - DATA_SCHEMA.md (3.17.0: User Preferences Schema)
 * - TEST_PLAN.md
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  parseAutoSaveMinutes,
  parseObjectGap,
  PreferencesService,
} from "../../../src/services/PreferencesService";
import { ProjectService } from "../../../src/services/ProjectService";
import { UserPreferencesUpdateSchema } from "../../../src/schemas/UserPreferencesSchema";
import {
  DEFAULT_PREFERENCES_VALUES,
  usePreferencesStore,
} from "../../../src/state/preferencesStore";

import type { UserPreferences } from "../../../src/types/UserPreferences";

let settings: Omit<UserPreferences, "cost" | "files">;
let refuse: boolean;
let invoke: ReturnType<typeof vi.fn>;

function response(): unknown {
  return { success: true, data: { settings }, errors: [] };
}

beforeEach(() => {
  refuse = false;
  settings = {
    theme: "dark",
    language: "fr",
    units: "metric",
    printer: {
      defaultPrinter: "prusa_mk4s",
      autoloadLastPrinter: true,
      autoCheckProfiles: false,
    },
    material: {
      defaultMaterial: "pla",
      defaultFilament: "prusament_pla",
      autoloadLastMaterial: true,
    },
    project: { autoSave: true, autoSaveInterval: 90 },
    layout: { objectGap: 7.5 },
    export: { lastSlicer: null, curaProfiles: [] },
    updates: { autoCheck: true },
  };
  invoke = vi.fn((channel: string, payload?: unknown) => {
    if (channel === "settings:get") {
      return Promise.resolve(response());
    }

    if (channel === "settings:update") {
      if (refuse) {
        return Promise.resolve({ success: false, errors: ["refused"] });
      }

      settings = { ...settings, ...(payload as object) };
      return Promise.resolve(response());
    }

    return Promise.reject(new Error(`Unexpected channel ${channel}`));
  });
  vi.stubGlobal("window", { slicyWeb: { invoke } });
  vi.spyOn(ProjectService, "startAutoSave").mockResolvedValue();
  vi.spyOn(console, "error").mockImplementation(() => {});
  usePreferencesStore.setState({
    ...DEFAULT_PREFERENCES_VALUES,
    loaded: false,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Values typed", () => {
  it("reads the space between the objects: 0 to 50 mm, decimals, comma", () => {
    expect(parseObjectGap("10")).toEqual({ ok: true, value: 10 });
    expect(parseObjectGap(" 2,5 ")).toEqual({ ok: true, value: 2.5 });
    expect(parseObjectGap("0")).toEqual({ ok: true, value: 0 });
    expect(parseObjectGap("50")).toEqual({ ok: true, value: 50 });

    for (const text of ["", "  ", "-1", "50.1", "abc", "1e3"]) {
      expect(parseObjectGap(text)).toEqual({
        ok: false,
        error: "preferences.error.objectGap",
      });
    }
  });

  it("reads the interval in whole minutes, 1 to 60, given in seconds", () => {
    expect(parseAutoSaveMinutes("5")).toEqual({ ok: true, value: 300 });
    expect(parseAutoSaveMinutes("1")).toEqual({ ok: true, value: 60 });
    expect(parseAutoSaveMinutes("60")).toEqual({ ok: true, value: 3600 });

    for (const text of ["", "0", "61", "1,5", "2.5", "x"]) {
      expect(parseAutoSaveMinutes(text)).toEqual({
        ok: false,
        error: "preferences.error.autoSaveInterval",
      });
    }
  });
});

describe("settings:update", () => {
  it("accepts layout, and refuses an unknown field or a space out of range", () => {
    expect(
      UserPreferencesUpdateSchema.safeParse({ layout: { objectGap: 12.5 } })
        .success,
    ).toBe(true);

    for (const layout of [
      { objectGap: 51 },
      { objectGap: -0.5 },
      { objectGap: 10, other: 1 },
      {},
    ]) {
      expect(UserPreferencesUpdateSchema.safeParse({ layout }).success).toBe(
        false,
      );
    }
  });
});

describe("PreferencesService", () => {
  it("reads the settings of the window", async () => {
    await PreferencesService.load();

    expect(usePreferencesStore.getState()).toMatchObject({
      objectGap: 7.5,
      autoloadLastPrinter: true,
      autoloadLastMaterial: true,
      autoSave: true,
      autoSaveInterval: 90,
      loaded: true,
    });
  });

  it("saves the space between the objects", async () => {
    await PreferencesService.setObjectGap(0);

    expect(usePreferencesStore.getState().objectGap).toBe(0);
    expect(invoke).toHaveBeenCalledWith("settings:update", {
      layout: { objectGap: 0 },
    });
    expect(settings.layout).toEqual({ objectGap: 0 });
  });

  it("saves the settings of the start, the other fields kept", async () => {
    await PreferencesService.setAutoloadLastPrinter(false);
    await PreferencesService.setAutoloadLastMaterial(false);

    expect(usePreferencesStore.getState()).toMatchObject({
      autoloadLastPrinter: false,
      autoloadLastMaterial: false,
    });
    expect(settings.printer).toEqual({
      defaultPrinter: "prusa_mk4s",
      autoloadLastPrinter: false,
      autoCheckProfiles: false,
    });
    expect(settings.material).toEqual({
      defaultMaterial: "pla",
      defaultFilament: "prusament_pla",
      autoloadLastMaterial: false,
    });
  });

  it("saves the automatic save and starts it again", async () => {
    await PreferencesService.load();
    await PreferencesService.setAutoSaveInterval(600);

    expect(settings.project).toEqual({ autoSave: true, autoSaveInterval: 600 });
    expect(ProjectService.startAutoSave).toHaveBeenCalledTimes(1);

    await PreferencesService.setAutoSave(false);

    expect(settings.project).toEqual({
      autoSave: false,
      autoSaveInterval: 600,
    });
    expect(ProjectService.startAutoSave).toHaveBeenCalledTimes(2);
  });

  it("reads the settings again when a save is refused", async () => {
    await PreferencesService.load();
    refuse = true;

    await PreferencesService.setObjectGap(20);

    expect(usePreferencesStore.getState().objectGap).toBe(7.5);
    expect(settings.layout).toEqual({ objectGap: 7.5 });
  });

  it("keeps the values in memory outside Electron", async () => {
    vi.stubGlobal("window", undefined);

    await PreferencesService.setObjectGap(12);

    expect(usePreferencesStore.getState().objectGap).toBe(12);
    expect(invoke).not.toHaveBeenCalled();
  });
});
