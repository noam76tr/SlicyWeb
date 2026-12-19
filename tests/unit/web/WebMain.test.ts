/**
 * SlicyWeb
 * Online Version Handlers Tests
 *
 * The handlers shared with the Windows version (SharedHandlers.ts) and
 * those of the online version (WebAppIPC.ts, WebProjectIPC.ts) run on the
 * platform layer of the site (lot 171, ADR-048): node:fs, node:path,
 * node:crypto and electron are replaced here by the modules of
 * src/web/platform/, as vite.config.mts does for the site. The profiles
 * are those of app-data.json (data/ of the project); the data of the user
 * written by the handlers go to the persistence and are read back at the
 * next start, as from IndexedDB in the browser. The web bridge calls the
 * handlers only for the channels of the allow list, and copies the data.
 *
 * Based on:
 * - DECISIONS.md (ADR-048, decision 175 Q18 to Q24)
 * - API_SPEC.md (IPC Layer, PrinterIPC, SettingsIPC, AppIPC Channels)
 * - TEST_PLAN.md (Online Version)
 */

import { execFileSync } from "node:child_process";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock(
  "node:fs",
  async () => await import("../../../src/web/platform/node-fs"),
);
vi.mock(
  "node:path",
  async () => await import("../../../src/web/platform/node-path"),
);
vi.mock(
  "node:crypto",
  async () => await import("../../../src/web/platform/node-crypto"),
);
vi.mock(
  "electron",
  async () => await import("../../../src/web/platform/electron"),
);

import {
  registerSharedHandlers,
  sharedFolders,
} from "../../../src/electron/SharedHandlers";
import { DATA_FOLDER, readAppData } from "../../../src/web/AppData";
import { createWebBridge } from "../../../src/web/WebBridge";
import { WebAppIPC } from "../../../src/web/WebAppIPC";
import { WebProjectIPC } from "../../../src/web/WebProjectIPC";
import { resetHandlers } from "../../../src/web/platform/electron";
import {
  PERSISTENT_ROOT,
  mkdirSync,
  mountFiles,
  resetFileSystem,
  setPersistence,
} from "../../../src/web/platform/node-fs";

/**
 * app-data.json of data/, built by Node.js itself (scripts/build/
 * web-app-data.mjs), outside the file system of the page given to this test
 */
const appDataText = execFileSync(
  process.execPath,
  [
    "--input-type=module",
    "-e",
    "const m = await import('./scripts/build/web-app-data.mjs'); process.stdout.write(m.buildAppData('data'));",
  ],
  { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
);
const appData = readAppData(appDataText);

/** What the browser keeps between two visits (IndexedDB) */
let kept: Map<string, Uint8Array>;
let opened: string[];

async function startSite(): Promise<Window["slicyWeb"]> {
  resetHandlers();
  resetFileSystem();
  mountFiles(kept);
  setPersistence({
    put: (file, bytes) => kept.set(file, bytes),
    remove: (file) => kept.delete(file),
  });
  mkdirSync(PERSISTENT_ROOT, { recursive: true });
  mountFiles(appData);

  await registerSharedHandlers(sharedFolders(DATA_FOLDER, PERSISTENT_ROOT));
  new WebAppIPC({
    version: "1.2.3",
    openPage: (url) => opened.push(url),
  }).register();
  new WebProjectIPC().register();

  return createWebBridge({ version: "1.2.3" });
}

const userPrinter = {
  id: "test-printer",
  brand: "Test",
  model: "Mine",
  series: "",
  manufacturer: "Test",
  firmware: "",
  releaseDate: "",
  supported: true,
  buildVolume: { x: 200, y: 200, z: 180 },
  defaultNozzle: 0.4,
  supportedNozzles: [0.4],
  motion: {
    maxPrintSpeed: null,
    maxTravelSpeed: null,
    maxAcceleration: null,
    maxJerk: null,
  },
  thermal: { maxNozzleTemp: 300, maxBedTemp: 100, maxChamberTemp: null },
  cooling: { partFan: true, auxFan: false, chamberFan: false },
  extruder: { type: "direct_drive", count: 1 },
  supportedMaterials: [],
  supportedFilaments: [],
};

type Answer = {
  success: boolean;
  data: Record<string, unknown>;
  errors: string[];
};

beforeEach(() => {
  kept = new Map();
  opened = [];
});

afterEach(() => {
  resetHandlers();
  resetFileSystem();
});

describe("shared handlers in the page", () => {
  it("serves the printers, materials, filaments and presets of app-data.json", async () => {
    const bridge = await startSite();
    const index = JSON.parse(
      (JSON.parse(appDataText) as { files: Record<string, string> }).files[
        "printers/index.json"
      ],
    ) as {
      tag: string;
      profiles: unknown[];
    };

    const printers = (await bridge.invoke("printer:getAll")) as Answer;
    expect(printers.success).toBe(true);
    expect(printers.data.printers).toHaveLength(index.profiles.length);
    expect(printers.data.profiles).toMatchObject({
      origin: "application",
      tag: index.tag,
    });

    for (const channel of [
      "material:getAll",
      "filament:getAll",
      "preset:getAll",
    ]) {
      expect(await bridge.invoke(channel)).toMatchObject({ success: true });
    }
    expect(
      ((await bridge.invoke("material:getAll")) as Answer).data.materials,
    ).not.toEqual([]);
  });

  it("keeps the preferences and the printers of the user for the next visit", async () => {
    let bridge = await startSite();

    expect(
      await bridge.invoke("settings:update", { language: "fr" }),
    ).toMatchObject({
      success: true,
    });
    const added = (await bridge.invoke("printer:add", userPrinter)) as Answer;
    expect(added.success).toBe(true);
    const id = (added.data.printer as { id: string }).id;

    expect([...kept.keys()].sort()).toEqual([
      "/userData/printers/" + `${id}.json`,
      "/userData/settings.json",
    ]);

    // Next visit: only what the browser kept, and app-data.json
    bridge = await startSite();
    expect(await bridge.invoke("settings:get")).toMatchObject({
      data: { settings: { language: "fr" } },
    });
    expect(await bridge.invoke("printer:getAll")).toMatchObject({
      data: { userPrinterIds: [id] },
    });
  });

  it("never writes into the shipped profiles", async () => {
    const bridge = await startSite();
    const printers = (await bridge.invoke("printer:getAll")) as Answer;
    const official = (printers.data.printers as { id: string }[])[0];

    expect(
      await bridge.invoke("printer:remove", { id: official.id }),
    ).toMatchObject({
      success: false,
    });
    expect(kept.size).toBe(0);
  });
});

describe("handlers of the online version", () => {
  it("answers the application channels without Windows", async () => {
    const bridge = await startSite();

    expect(await bridge.invoke("app:launchFile", {})).toMatchObject({
      success: true,
      data: { filePath: null },
    });
    expect(await bridge.invoke("update:check", { force: true })).toMatchObject({
      data: { result: { status: "skipped", current: "1.2.3" } },
    });
    expect(await bridge.invoke("app:info", {})).toMatchObject({
      data: {
        version: "1.2.3",
        electron: "",
        chrome: "",
        node: "",
        newlyInstalled: false,
      },
    });
    expect(await bridge.invoke("update:download", {})).toMatchObject({
      success: false,
    });
    expect(
      await bridge.invoke("app:open", { target: "chromiumLicenses" }),
    ).toMatchObject({
      success: false,
    });
    expect(
      await bridge.invoke("app:open", { target: "releases" }),
    ).toMatchObject({
      success: true,
    });
    expect(opened).toEqual([
      "https://github.com/noam76tr/slicyweb-releases/releases",
    ]);
    expect(
      await bridge.invoke("app:open", { target: "https://example.com" }),
    ).toMatchObject({
      success: false,
    });
  });

  it("starts without project file: no recent project, no copy to recover", async () => {
    const bridge = await startSite();

    expect(await bridge.invoke("project:recent")).toMatchObject({
      success: true,
      data: { recentProjects: [] },
    });
    expect(
      await bridge.invoke("project:recovery", { action: "check" }),
    ).toMatchObject({
      data: { available: false, quarantined: false },
    });
    expect(
      await bridge.invoke("project:recovery", { action: "restore" }),
    ).toMatchObject({
      success: false,
    });
    await expect(bridge.invoke("project:save", {})).rejects.toThrow(
      /No handler/,
    );
  });
});

describe("web bridge", () => {
  it("refuses the channels outside the allow list", async () => {
    const bridge = await startSite();

    await expect(
      bridge.invoke("fs:readFile", { path: "/userData" }),
    ).rejects.toThrow("IPC channel not allowed: fs:readFile");
    expect(() => bridge.send("printer:getAll")).toThrow(/not allowed/);
    expect(() => bridge.on("printer:getAll", () => undefined)).toThrow(
      /not allowed/,
    );
    expect(typeof bridge.on("app:openFile", () => undefined)).toBe("function");
    expect(bridge.isElectron).toBe(false);
    expect(bridge.getPathForFile(new File([], "a.wyproj"))).toBe("");
  });

  it("copies the data both ways: the window never holds an object of the handlers", async () => {
    const bridge = await startSite();
    const first = (await bridge.invoke("printer:getAll")) as Answer;
    const printers = first.data.printers as { model: string }[];

    printers[0].model = "Changed by the window";

    const second = (await bridge.invoke("printer:getAll")) as Answer;
    expect((second.data.printers as { model: string }[])[0].model).not.toBe(
      "Changed by the window",
    );
  });
});
