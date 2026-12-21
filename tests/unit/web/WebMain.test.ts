/**
 * SlicyWeb
 * Online Version Handlers Tests
 *
 * The handlers shared with the Windows version (SharedHandlers.ts) and
 * those of the online version (WebAppIPC.ts; the files with WebFiles.ts,
 * lot 172) run on the
 * platform layer of the site (lot 171, ADR-048): node:fs, node:path,
 * node:crypto and electron are replaced here by the modules of
 * src/web/platform/, as vite.config.mts does for the site. The profiles
 * are those of app-data.json (data/ of the project); the data of the user
 * written by the handlers go to the persistence and are read back at the
 * next start, as from IndexedDB in the browser. The web bridge calls the
 * handlers only for the channels of the allow list, and copies the data.
 * Lot 177 v3: the question "keep the data of the site" (Q19 A) never
 * throws; refused or failed, its answer is kept, and it is not asked
 * again.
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

import { DATA_FOLDER, readAppData } from "../../../src/web/AppData";
import { createWebBridge } from "../../../src/web/WebBridge";
import { WebFiles, type WebFileHandle } from "../../../src/web/WebFiles";
import {
  askPersistentStorage,
  registerWebHandlers,
} from "../../../src/web/WebMain";
import { resetHandlers } from "../../../src/web/platform/electron";
import webPath from "../../../src/web/platform/node-path";
import {
  PERSISTENT_ROOT,
  existsSync,
  mkdirSync,
  mountFiles,
  readFileSync,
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
/**
 * Test data of the projects and of the export: imported once the data
 * are in the file system of the page (they read them at import)
 */
async function testData() {
  const [{ content }, { request }] = await Promise.all([
    import("../project/projectTestData"),
    import("../slicer_export/exportTestData"),
  ]);
  return { content, request };
}

const DIALOG = { title: "Open", filterName: "SlicyWeb project" };

/**
 * data/ as the test data (tests/unit/project/, tests/unit/slicer_export/,
 * as deep as this folder) find it with node:path of the page
 */
const TEST_DATA = webPath.resolve(__dirname, "../../../data");

/** What the browser keeps between two visits (IndexedDB) */
let kept: Map<string, Uint8Array>;
let opened: string[];
/** Files downloaded by the browser (Firefox: no File System Access) */
let downloads: Map<string, Uint8Array>;
/** The file chosen in the Open window */
let chosen: File | null;
let ids: number;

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
  // The data read by the test data of the projects and of the export,
  // at the path they compute with node:path of the page (Windows too:
  // "C:/…" gives "/C:/…", never the "C:\…" of process.cwd())
  mountFiles(
    appData.map(([file, bytes]) => [
      file.replace(DATA_FOLDER, TEST_DATA),
      bytes,
    ]),
  );

  const files = new WebFiles({
    environment: {
      chooseFile: async () => chosen,
      download: (name, bytes) => downloads.set(name, bytes),
      randomId: () => `id${++ids}`,
    },
    handles: new Map<string, WebFileHandle>(),
  });

  await registerWebHandlers(files, {
    version: "1.2.3",
    openPage: (url) => opened.push(url),
  });

  return createWebBridge({ version: "1.2.3", files });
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
  downloads = new Map();
  chosen = null;
  ids = 0;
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
    expect(await bridge.invoke("app:open", { target: "site" })).toMatchObject({
      success: true,
    });
    expect(opened).toHaveLength(2);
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
  });
});

describe("files of the online version (lot 172)", () => {
  it("Save As downloads the project, Open reads it back; no recent project without File System Access", async () => {
    const bridge = await startSite();
    const { content } = await testData();
    const saved = (await bridge.invoke("project:saveAs", {
      content: content(),
      identity: null,
      suggestedName: "cube",
      dialog: DIALOG,
    })) as Answer;

    expect(saved).toMatchObject({
      success: true,
      data: { recentProjects: [] },
    });
    expect([...downloads.keys()]).toEqual(["cube.wyproj"]);

    chosen = new File(
      [downloads.get("cube.wyproj") as BlobPart],
      "cube.wyproj",
    );
    const opened = (await bridge.invoke("project:open", {
      dialog: DIALOG,
    })) as Answer;

    expect(opened).toMatchObject({
      success: true,
      data: { projectName: "cube", recentProjects: [] },
    });
    expect(Object.keys(opened.data.meshes as object)).toEqual(
      Object.keys(content().meshes),
    );
    // Nothing of the files of the computer stays in the page
    expect([...kept.keys()].some((file) => file.startsWith("/files"))).toBe(
      false,
    );
  });

  it("keeps the copy of the automatic save in the browser for the next visit (Q17 A)", async () => {
    let bridge = await startSite();
    const { content } = await testData();

    expect(
      await bridge.invoke("project:autosave", {
        content: content(),
        identity: null,
        token: null,
        projectName: "cube",
      }),
    ).toMatchObject({ success: true });

    bridge = await startSite();
    expect(
      await bridge.invoke("project:recovery", { action: "check" }),
    ).toMatchObject({ data: { available: true, projectName: "cube" } });
    expect(
      await bridge.invoke("project:recovery", { action: "restore" }),
    ).toMatchObject({ success: true, data: { projectName: "cube" } });

    await bridge.invoke("project:discardRecovery");
    bridge = await startSite();
    expect(
      await bridge.invoke("project:recovery", { action: "check" }),
    ).toMatchObject({ data: { available: false } });
  });

  it("export downloads its files; the profile file is downloaded and read back", async () => {
    const bridge = await startSite();
    const { request } = await testData();
    const exported = (await bridge.invoke("export:slicer", {
      action: "export",
      request: request(),
      projectToken: null,
      dialog: { title: "Export To Slicer", filterName: "3MF file" },
    })) as Answer;

    expect(exported.success).toBe(true);
    expect([...downloads.keys()]).toEqual(
      (exported.data.report as { files: string[] }).files,
    );

    const added = (await bridge.invoke("printer:add", userPrinter)) as Answer;
    const printerId = (added.data.printer as { id: string }).id;
    downloads.clear();
    expect(
      await bridge.invoke("profile:export", {
        selection: {
          printerIds: [printerId],
          filamentIds: [],
          presetIds: [],
        },
        texts: {
          title: "Profiles",
          filterName: "SlicyWeb profiles",
          defaultName: "Mine",
        },
      }),
    ).toMatchObject({ success: true, data: { fileName: "Mine.wyprofiles" } });
    expect([...downloads.keys()]).toEqual(["Mine.wyprofiles"]);

    const filePath = bridge.getPathForFile(
      new File(
        [downloads.get("Mine.wyprofiles") as BlobPart],
        "Mine.wyprofiles",
      ),
    );
    expect(filePath).toMatch(/^\/files\/id\d+\/Mine\.wyprofiles$/);
    expect(await bridge.invoke("profile:read", { filePath })).toMatchObject({
      success: true,
      data: { fileName: "Mine.wyprofiles" },
    });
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
    expect(
      createWebBridge({ version: "1" }).getPathForFile(new File([], "a")),
    ).toBe("");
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

describe("keep the data of the site (Q19 A, lot 177 v3)", () => {
  const ASKED = `${PERSISTENT_ROOT}/web-storage.json`;

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function browser(persist: () => Promise<boolean>) {
    const calls = { persist: 0 };
    vi.stubGlobal("navigator", {
      storage: {
        persisted: () => Promise.resolve(false),
        persist: () => {
          calls.persist += 1;
          return persist();
        },
      },
    });
    return calls;
  }

  it("keeps a refusal and does not ask again", async () => {
    const calls = browser(() => Promise.resolve(false));

    await askPersistentStorage();
    expect(
      (
        JSON.parse(readFileSync(ASKED, "utf8") as string) as {
          persisted: boolean;
        }
      ).persisted,
    ).toBe(false);
    await askPersistentStorage();
    expect(calls.persist).toBe(1);
  });

  it("does not throw when the browser fails", async () => {
    browser(() => Promise.reject(new Error("refused")));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    await expect(askPersistentStorage()).resolves.toBeUndefined();
    expect(existsSync(ASKED)).toBe(true);
    warn.mockRestore();
  });
});
