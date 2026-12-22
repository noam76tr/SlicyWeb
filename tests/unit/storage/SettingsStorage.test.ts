/**
 * SlicyWeb
 * Settings Storage Tests
 *
 * settings.json (USER_SETTINGS_SPEC.md, Storage Location, Backward
 * Compatibility): a file written before DATA_SCHEMA.md 3.5.0, without
 * printer, loads without error and keeps the language, theme and units
 * of the user, with the default printer; an invalid field of printer
 * takes its default value only. A file written before 3.7.0, without
 * material, takes the default material settings; an invalid field of
 * material takes its default value only (Phase 8 lot 70). A file written
 * by lot 93 (3.11.0), with gui.propertiesTab, loads without error and
 * keeps every setting; gui is ignored and no longer written (3.12.0,
 * lot 95, Q3 B). A file written before 3.15.0, without cost, takes the
 * currency of its language and no price; the fields of cost are read one
 * by one, each entry of printerPower and filamentPrices on its own
 * (Phase 12, lot 108, ADR-037, Q7 A). A file written before 3.17.0,
 * without layout, takes a space of 10 mm between the objects; an invalid
 * objectGap takes 10 mm (lot 114, ADR-039, Q4 and Q5 A).
 *
 * Based on:
 * - DATA_SCHEMA.md (User Preferences Schema 3.5.0, 3.7.0, 3.12.0, 3.15.0,
 *   3.17.0)
 * - USER_SETTINGS_SPEC.md (Printer Settings, Material Settings)
 * - TEST_PLAN.md
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { SettingsStorage } from "../../../src/storage/SettingsStorage";

let folder: string;
let filePath: string;

beforeEach(() => {
  folder = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-settings-"));
  filePath = path.join(folder, "settings.json");
});

afterEach(() => {
  fs.rmSync(folder, { recursive: true, force: true });
});

function writeSettings(content: unknown): void {
  fs.writeFileSync(filePath, JSON.stringify(content));
}

describe("Settings storage", () => {
  it("loads a settings.json without printer and keeps the language", () => {
    writeSettings({
      preferences: { theme: "light", language: "he", units: "metric" },
    });

    expect(new SettingsStorage(filePath).load()).toEqual({
      theme: "light",
      language: "he",
      units: "metric",
      printer: {
        defaultPrinter: null,
        autoloadLastPrinter: true,
        autoCheckProfiles: true,
      },
      material: {
        defaultMaterial: null,
        defaultFilament: null,
        autoloadLastMaterial: true,
      },
      // No cost before 3.15.0: the currency of the language (Q7 A)
      cost: {
        currency: "ILS",
        electricityPrice: null,
        printerPower: {},
        filamentPrices: {},
      },
      project: { autoSave: true, autoSaveInterval: 300 },
      files: { recentProjects: [] },
      layout: { objectGap: 10 },
      export: { lastSlicer: null, curaProfiles: [] },
      updates: { autoCheck: true },
    });
  });

  it("keeps the language when the file is saved again with a printer", () => {
    writeSettings({
      preferences: { theme: "dark", language: "fr", units: "metric" },
    });
    const storage = new SettingsStorage(filePath);

    storage.save({
      ...storage.load(),
      printer: {
        defaultPrinter: "test-printer",
        autoloadLastPrinter: true,
        autoCheckProfiles: true,
      },
    });

    expect(new SettingsStorage(filePath).load()).toMatchObject({
      language: "fr",
      printer: {
        defaultPrinter: "test-printer",
        autoloadLastPrinter: true,
        autoCheckProfiles: true,
      },
    });
  });

  it("gives its default value to an invalid field of printer only", () => {
    writeSettings({
      preferences: {
        theme: "dark",
        language: "fr",
        units: "metric",
        printer: {
          defaultPrinter: 12,
          autoloadLastPrinter: false,
          autoCheckProfiles: true,
        },
      },
    });

    expect(new SettingsStorage(filePath).load()).toMatchObject({
      language: "fr",
      printer: {
        defaultPrinter: null,
        autoloadLastPrinter: false,
        autoCheckProfiles: true,
      },
    });
  });

  it("gives the default preferences when settings.json is missing or damaged", () => {
    const defaults = {
      theme: "dark",
      language: "en",
      units: "metric",
      printer: {
        defaultPrinter: null,
        autoloadLastPrinter: true,
        autoCheckProfiles: true,
      },
      material: {
        defaultMaterial: null,
        defaultFilament: null,
        autoloadLastMaterial: true,
      },
      cost: {
        currency: "USD",
        electricityPrice: null,
        printerPower: {},
        filamentPrices: {},
      },
      project: { autoSave: true, autoSaveInterval: 300 },
      files: { recentProjects: [] },
      layout: { objectGap: 10 },
      export: { lastSlicer: null, curaProfiles: [] },
      updates: { autoCheck: true },
    };

    expect(new SettingsStorage(filePath).load()).toEqual(defaults);

    fs.writeFileSync(filePath, "{ broken");
    expect(new SettingsStorage(filePath).load()).toEqual(defaults);
  });

  it("gives its default value to an invalid field of material only", () => {
    writeSettings({
      preferences: {
        theme: "dark",
        language: "fr",
        units: "metric",
        material: {
          defaultMaterial: "pla",
          defaultFilament: 7,
          autoloadLastMaterial: false,
        },
      },
    });

    expect(new SettingsStorage(filePath).load()).toMatchObject({
      language: "fr",
      material: {
        defaultMaterial: "pla",
        defaultFilament: null,
        autoloadLastMaterial: false,
      },
    });
  });

  it("reads a settings.json of lot 93 with gui without losing any setting", () => {
    // Written by lot 93 (DATA_SCHEMA.md 3.11.0): gui.propertiesTab is no
    // longer stored since lot 95 (3.12.0, Q3 B)
    writeSettings({
      preferences: {
        theme: "dark",
        language: "he",
        units: "metric",
        printer: {
          defaultPrinter: "bambu_x1c",
          autoloadLastPrinter: false,
          autoCheckProfiles: false,
        },
        material: {
          defaultMaterial: "petg",
          defaultFilament: "bambu_petg_hf",
          autoloadLastMaterial: false,
        },
        gui: { propertiesTab: "object" },
      },
      other: { kept: true },
    });
    const expected = {
      theme: "dark",
      language: "he",
      units: "metric",
      printer: {
        defaultPrinter: "bambu_x1c",
        autoloadLastPrinter: false,
        autoCheckProfiles: false,
      },
      material: {
        defaultMaterial: "petg",
        defaultFilament: "bambu_petg_hf",
        autoloadLastMaterial: false,
      },
      cost: {
        currency: "ILS",
        electricityPrice: null,
        printerPower: {},
        filamentPrices: {},
      },
      project: { autoSave: true, autoSaveInterval: 300 },
      files: { recentProjects: [] },
      layout: { objectGap: 10 },
      export: { lastSlicer: null, curaProfiles: [] },
      updates: { autoCheck: true },
    };
    const storage = new SettingsStorage(filePath);

    expect(storage.load()).toEqual(expected);

    // The next write keeps every setting and no longer writes gui
    storage.save(storage.load());

    const content = JSON.parse(fs.readFileSync(filePath, "utf8")) as {
      preferences: Record<string, unknown>;
      other: unknown;
    };
    expect(content.preferences).toEqual(expected);
    expect(content.preferences).not.toHaveProperty("gui");
    expect(content.other).toEqual({ kept: true });
    expect(new SettingsStorage(filePath).load()).toEqual(expected);
  });

  it("ignores a damaged gui entry", () => {
    writeSettings({
      preferences: {
        theme: "dark",
        language: "fr",
        units: "metric",
        gui: "settings",
      },
    });

    const loaded = new SettingsStorage(filePath).load();
    expect(loaded).not.toHaveProperty("gui");
    expect(loaded.language).toBe("fr");
  });

  it("gives the currency of the language to a settings.json without cost", () => {
    for (const [language, currency] of [
      ["fr", "EUR"],
      ["he", "ILS"],
      ["en", "USD"],
    ]) {
      writeSettings({
        preferences: { theme: "dark", language, units: "metric" },
      });

      expect(new SettingsStorage(filePath).load().cost.currency).toBe(currency);
    }
  });

  it("keeps the cost settings and leaves out each invalid value alone", () => {
    writeSettings({
      preferences: {
        theme: "dark",
        language: "fr",
        units: "metric",
        cost: {
          currency: "CHF",
          electricityPrice: 0.27,
          printerPower: {
            prusa_mk4s: 120,
            broken: -5,
            tooHigh: 20000,
            text: "100",
          },
          filamentPrices: { prusament_pla: 24.99, free: 0, wrong: -1 },
        },
      },
    });
    const storage = new SettingsStorage(filePath);
    const loaded = storage.load();

    expect(loaded.cost).toEqual({
      currency: "CHF",
      electricityPrice: 0.27,
      printerPower: { prusa_mk4s: 120 },
      filamentPrices: { prusament_pla: 24.99, free: 0 },
    });

    // Saved again as read
    storage.save(loaded);
    expect(new SettingsStorage(filePath).load().cost).toEqual(loaded.cost);

    // An unknown currency or a negative price: the default of that field
    writeSettings({
      preferences: {
        theme: "dark",
        language: "fr",
        units: "metric",
        cost: { currency: "BTC", electricityPrice: -1 },
      },
    });
    expect(new SettingsStorage(filePath).load().cost).toEqual({
      currency: "EUR",
      electricityPrice: null,
      printerPower: {},
      filamentPrices: {},
    });
  });

  it("gives 10 mm to a settings.json without layout and keeps a space chosen", () => {
    writeSettings({
      preferences: { theme: "dark", language: "fr", units: "metric" },
    });
    const storage = new SettingsStorage(filePath);
    const loaded = storage.load();

    expect(loaded.layout).toEqual({ objectGap: 10 });

    // A space chosen (decimals) is saved and read again
    storage.save({ ...loaded, layout: { objectGap: 2.5 } });
    expect(new SettingsStorage(filePath).load().layout).toEqual({
      objectGap: 2.5,
    });

    // 0 is a valid space (objects side by side)
    storage.save({ ...loaded, layout: { objectGap: 0 } });
    expect(new SettingsStorage(filePath).load().layout.objectGap).toBe(0);
  });

  it("gives 10 mm to an invalid space and keeps the other settings", () => {
    for (const objectGap of [-1, 50.5, "10", null]) {
      writeSettings({
        preferences: {
          theme: "dark",
          language: "he",
          units: "metric",
          layout: { objectGap },
          project: { autoSave: false, autoSaveInterval: 600 },
        },
      });
      const loaded = new SettingsStorage(filePath).load();

      expect(loaded.layout).toEqual({ objectGap: 10 });
      expect(loaded.language).toBe("he");
      expect(loaded.project).toEqual({
        autoSave: false,
        autoSaveInterval: 600,
      });
    }

    // A space above 50 mm is refused at the write
    const storage = new SettingsStorage(filePath);
    expect(() =>
      storage.save({ ...storage.load(), layout: { objectGap: 51 } }),
    ).toThrow();
  });
  it("keeps the slicer of the last export and ignores an unknown one (lot 117)", () => {
    writeSettings({
      preferences: { theme: "dark", language: "fr", units: "metric" },
    });
    const storage = new SettingsStorage(filePath);

    expect(storage.load().export).toEqual({ lastSlicer: null, curaProfiles: [] });

    storage.save({
      ...storage.load(),
      export: { lastSlicer: "bambustudio", curaProfiles: [] },
    });
    expect(new SettingsStorage(filePath).load().export).toEqual({
      lastSlicer: "bambustudio",
      curaProfiles: [],
    });

    writeSettings({
      preferences: {
        theme: "dark",
        language: "fr",
        units: "metric",
        export: { lastSlicer: "simplify3d" },
      },
    });
    const loaded = new SettingsStorage(filePath).load();

    expect(loaded.export).toEqual({ lastSlicer: null, curaProfiles: [] });
    expect(loaded.language).toBe("fr");
  });

  it("keeps the stable profiles of Cura exported, each entry on its own (lot 181)", () => {
    const good = { name: "SlicyWeb BIQU B1 PLA 0.20", fingerprint: "0a1b2c3d" };

    writeSettings({
      preferences: {
        theme: "dark",
        language: "fr",
        units: "metric",
        export: {
          lastSlicer: "cura",
          curaProfiles: [
            good,
            { name: "Bad", fingerprint: "XYZ" },
            { name: good.name, fingerprint: "ffffffff" },
            "nothing",
          ],
        },
      },
    });

    const storage = new SettingsStorage(filePath);

    // Invalid entries and the repeated name are left out
    expect(storage.load().export).toEqual({
      lastSlicer: "cura",
      curaProfiles: [good],
    });

    // 50 at most
    const many = Array.from({ length: 51 }, (_, index) => ({
      name: `P${index}`,
      fingerprint: "00000000",
    }));

    expect(() =>
      storage.save({
        ...storage.load(),
        export: { lastSlicer: "cura", curaProfiles: many },
      }),
    ).toThrow();
    storage.save({
      ...storage.load(),
      export: { lastSlicer: "cura", curaProfiles: many.slice(0, 50) },
    });
    expect(new SettingsStorage(filePath).load().export.curaProfiles).toHaveLength(50);
  });

  it("searches for a new version by default, keeps the choice, ignores an invalid value (lot 154)", () => {
    writeSettings({
      preferences: { theme: "dark", language: "fr", units: "metric" },
    });
    const storage = new SettingsStorage(filePath);

    // A settings.json written before 3.27.0: the search stays on
    expect(storage.load().updates).toEqual({ autoCheck: true });

    storage.save({ ...storage.load(), updates: { autoCheck: false } });
    expect(new SettingsStorage(filePath).load().updates).toEqual({
      autoCheck: false,
    });

    writeSettings({
      preferences: {
        theme: "dark",
        language: "fr",
        units: "metric",
        updates: { autoCheck: "yes" },
      },
    });
    expect(new SettingsStorage(filePath).load().updates).toEqual({
      autoCheck: true,
    });
  });
});
