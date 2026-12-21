/**
 * SlicyWeb
 * Application IPC Tests
 *
 * The channels app:launchFile, update:check and update:download (Phase 16,
 * subject 4, lot 154, ADR-046; decision 152 and decision 160 of Noam):
 * - the project file of the command line (double click on a .wyproj in
 *   Windows) is given once to the window (Q1 A);
 * - the search at start is made at most once in 24 hours; Help > Check
 *   For Updates searches whatever the time; a failure does not count;
 * - Download opens only the page of the version found by the last search
 *   (never a page given by the window);
 * - app:info (lot 157, decision 165 Q11 and Q14 A): the versions, and
 *   newlyInstalled at the first start of a newer version only;
 * - app:open (Q13, Q14 A): the page of the versions, and
 *   LICENSES.chromium.html of the installation folder; no other target.
 *
 * fetch is replaced by a fake one: nothing goes to the network.
 *
 * Based on:
 * - API_SPEC.md (Application IPC)
 * - SECURITY_SPEC.md (Application Update Check)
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
  shell: { openExternal: () => Promise.reject(new Error("not in tests")) },
}));

const { AppIPC } = await import("../../../src/electron/ipc/AppIPC");
const { projectFileFromArgs } =
  await import("../../../src/electron/LaunchFile");

type Response = {
  success: boolean;
  data: Record<string, unknown>;
  errors: string[];
};

const PAGE =
  "https://github.com/noam76tr/slicyweb-releases/releases/tag/v1.0.0";

let dir: string;
let stateFile: string;
let now: Date;
let answer: () => Response | globalThis.Response;
let fetchCalls: number;
let opened: string[];
const realFetch = globalThis.fetch;

function latest(tag: string): () => globalThis.Response {
  return () =>
    new globalThis.Response(
      JSON.stringify({
        format: 1,
        version: tag,
        url: PAGE,
      }),
      { status: 200 },
    );
}

async function call(channel: string, payload?: unknown): Promise<Response> {
  const handler = handlers.get(channel);

  if (!handler) {
    throw new Error(`no handler ${channel}`);
  }

  return (await handler({}, "r1", payload)) as Response;
}

function register(launchFile: string | null = null): void {
  handlers.clear();
  new AppIPC({
    version: "1.0.0-rc.1",
    stateFile,
    launchFile,
    openExternal: async (url) => {
      opened.push(url);
    },
    now: () => now,
  }).register();
}

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-app-ipc-"));
  stateFile = path.join(dir, "update-check.json");
  now = new Date("2026-12-10T10:00:00.000Z");
  answer = latest("v1.0.0");
  fetchCalls = 0;
  opened = [];
  globalThis.fetch = (async () => {
    fetchCalls++;
    return answer();
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = realFetch;
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("Launch file", () => {
  it("takes the last .wyproj of the command line that exists", () => {
    const exists = (file: string): boolean => !file.includes("missing");

    expect(
      projectFileFromArgs(
        ["C:\\SlicyWeb\\SlicyWeb.exe", "--flag", "a.wyproj", "B.WYPROJ"],
        exists,
      ),
    ).toBe(path.resolve("B.WYPROJ"));
    expect(projectFileFromArgs(["a.wyproj", "missing.wyproj"], exists)).toBe(
      path.resolve("a.wyproj"),
    );
    expect(projectFileFromArgs(["model.stl", "--x.wyproj"], exists)).toBeNull();
    expect(projectFileFromArgs([], exists)).toBeNull();
  });

  it("checks that the file exists on the disk", () => {
    const file = path.join(dir, "cube.wyproj");

    expect(projectFileFromArgs([file])).toBeNull();
    fs.writeFileSync(file, "{}");
    expect(projectFileFromArgs([file])).toBe(file);
    expect(projectFileFromArgs([dir + ".wyproj"])).toBeNull();
  });

  it("is given once to the window", async () => {
    register("C:\\Users\\Noam\\cube.wyproj");

    await expect(call("app:launchFile", {})).resolves.toMatchObject({
      success: true,
      data: { filePath: "C:\\Users\\Noam\\cube.wyproj" },
    });
    await expect(call("app:launchFile")).resolves.toMatchObject({
      success: true,
      data: { filePath: null },
    });
    await expect(
      call("app:launchFile", { filePath: "x" }),
    ).resolves.toMatchObject({ success: false });
  });
});

describe("Update search", () => {
  it("searches at start at most once in 24 hours", async () => {
    register();
    answer = latest("v0.9.0");

    const first = await call("update:check", { force: false });

    expect(first.data.result).toEqual({
      status: "upToDate",
      current: "1.0.0-rc.1",
    });
    expect(first.data.result).not.toHaveProperty("url");
    expect(JSON.parse(fs.readFileSync(stateFile, "utf8"))).toEqual({
      checkedAt: "2026-12-10T10:00:00.000Z",
    });

    now = new Date("2026-12-11T09:59:00.000Z");
    await expect(call("update:check", { force: false })).resolves.toMatchObject(
      { data: { result: { status: "skipped" } } },
    );
    expect(fetchCalls).toBe(1);

    now = new Date("2026-12-11T10:00:00.000Z");
    await call("update:check", { force: false });
    expect(fetchCalls).toBe(2);
  });

  it("searches now from the Help menu, whatever the time", async () => {
    register();

    await call("update:check", { force: false });
    await call("update:check", { force: true });

    expect(fetchCalls).toBe(2);
  });

  it("does not count a failure, nor a date in the future", async () => {
    register();
    answer = () => {
      throw new TypeError("offline");
    };

    await expect(call("update:check", { force: false })).resolves.toMatchObject(
      { data: { result: { status: "unreachable" } } },
    );
    expect(fs.existsSync(stateFile)).toBe(false);

    fs.writeFileSync(
      stateFile,
      JSON.stringify({ checkedAt: "2027-01-01T00:00:00.000Z" }),
    );
    answer = latest("v1.0.0");
    await call("update:check", { force: false });
    expect(fetchCalls).toBe(2);

    fs.writeFileSync(stateFile, "not json");
    await call("update:check", { force: false });
    expect(fetchCalls).toBe(3);
  });

  it("does not count a search stopped by a limit or an error of the server", async () => {
    register();
    answer = () =>
      new Response("{}", {
        status: 429,
        headers: { "retry-after": "600" },
      });

    await expect(call("update:check", { force: false })).resolves.toMatchObject(
      { data: { result: { status: "limited", minutes: 10 } } },
    );
    expect(fs.existsSync(stateFile)).toBe(false);

    answer = () => new Response("error", { status: 503 });
    await expect(call("update:check", { force: false })).resolves.toMatchObject(
      { data: { result: { status: "serverError", code: 503 } } },
    );
    expect(fs.existsSync(stateFile)).toBe(false);
  });

  it("refuses a payload that is not { force }", async () => {
    register();

    for (const payload of [
      undefined,
      {},
      { force: "yes" },
      { force: true, url: "x" },
    ]) {
      await expect(call("update:check", payload)).resolves.toMatchObject({
        success: false,
      });
    }
    expect(fetchCalls).toBe(0);
  });

  it("opens only the page of the version found", async () => {
    register();
    answer = latest("v1.0.0");

    await expect(call("update:download", {})).resolves.toMatchObject({
      success: false,
    });

    await expect(call("update:check", { force: true })).resolves.toMatchObject({
      data: {
        result: {
          status: "available",
          current: "1.0.0-rc.1",
          version: "1.0.0",
          url: PAGE,
        },
      },
    });
    await expect(
      call("update:download", { url: "https://example.com" }),
    ).resolves.toMatchObject({ success: false });
    await expect(call("update:download", {})).resolves.toMatchObject({
      success: true,
    });
    expect(opened).toEqual([PAGE]);

    // The next search finds nothing newer: Download opens nothing
    answer = () => new globalThis.Response("{}", { status: 404 });
    await call("update:check", { force: true });
    await expect(call("update:download", {})).resolves.toMatchObject({
      success: false,
    });
    expect(opened).toEqual([PAGE]);
  });

  // Lot 166 (decision 172): the search at start ended after the search of
  // the Help menu and set the page to null; Download opened nothing
  it("keeps the page of the last search started when an older one ends later", async () => {
    register();
    let release: (response: globalThis.Response) => void = () => undefined;
    const slow = new Promise<globalThis.Response>((resolve) => {
      release = resolve;
    });
    globalThis.fetch = (async () => {
      fetchCalls++;
      return fetchCalls === 1 ? slow : latest("v1.0.0")();
    }) as typeof fetch;

    const atStart = call("update:check", { force: false });
    await expect(call("update:check", { force: true })).resolves.toMatchObject({
      data: { result: { status: "available", url: PAGE } },
    });

    // The search at start ends now: nothing newer
    release(latest("v0.9.0")());
    await expect(atStart).resolves.toMatchObject({
      data: { result: { status: "upToDate" } },
    });

    await expect(call("update:download", {})).resolves.toMatchObject({
      success: true,
    });
    expect(opened).toEqual([PAGE]);
  });
});

describe("app:info and app:open (lot 157)", () => {
  let versionFile: string;
  let paths: string[];

  function registerHelp(version: string, programFolder = dir): void {
    handlers.clear();
    new AppIPC({
      version,
      stateFile,
      launchFile: null,
      openExternal: async (url) => {
        opened.push(url);
      },
      lastVersionFile: versionFile,
      programFolder,
      runtimeVersions: {
        electron: "45.6.2",
        chrome: "156.0.1",
        node: "24.23.0",
      },
      openPath: async (filePath) => {
        paths.push(filePath);
        return "";
      },
    }).register();
  }

  beforeEach(() => {
    versionFile = path.join(dir, "last-version.json");
    paths = [];
  });

  it("gives the versions; no bar at a first installation, the version written", async () => {
    registerHelp("1.0.0");

    const response = await call("app:info", {});

    expect(response.success).toBe(true);
    expect(response.data).toEqual({
      version: "1.0.0",
      electron: "45.6.2",
      chrome: "156.0.1",
      node: "24.23.0",
      newlyInstalled: false,
    });
    expect(JSON.parse(fs.readFileSync(versionFile, "utf8"))).toEqual({
      version: "1.0.0",
    });
  });

  it("is newly installed at the first start of a newer version only", async () => {
    fs.writeFileSync(versionFile, JSON.stringify({ version: "1.0.0-rc.1" }));
    registerHelp("1.0.0");

    expect((await call("app:info", {})).data.newlyInstalled).toBe(true);
    // A reload of the window: the same answer during the session
    expect((await call("app:info", {})).data.newlyInstalled).toBe(true);
    expect(JSON.parse(fs.readFileSync(versionFile, "utf8")).version).toBe(
      "1.0.0",
    );

    // The next start
    registerHelp("1.0.0");
    expect((await call("app:info", {})).data.newlyInstalled).toBe(false);
  });

  it("is not newly installed for the same, an older or an unreadable version", async () => {
    for (const content of [
      JSON.stringify({ version: "1.0.0" }),
      JSON.stringify({ version: "1.2.0" }),
      JSON.stringify({ version: "not a version" }),
      "{",
    ]) {
      fs.writeFileSync(versionFile, content);
      registerHelp("1.0.0");
      expect((await call("app:info", {})).data.newlyInstalled).toBe(false);
    }
  });

  it("refuses a payload with fields", async () => {
    registerHelp("1.0.0");

    expect((await call("app:info", { x: 1 })).success).toBe(false);
  });

  it("opens the page of the versions in the browser", async () => {
    registerHelp("1.0.0");

    expect((await call("app:open", { target: "releases" })).success).toBe(true);
    expect(opened).toEqual([
      "https://github.com/noam76tr/slicyweb-releases/releases",
    ]);
  });

  // Lot 177 (decision 183 Q39 A): SlicyWeb online, from About
  it("opens SlicyWeb online in the browser", async () => {
    registerHelp("1.0.0");

    expect((await call("app:open", { target: "site" })).success).toBe(true);
    expect(opened).toEqual(["https://slicyweb.pages.dev/"]);
  });

  it("opens LICENSES.chromium.html of the installation folder, an error when missing", async () => {
    registerHelp("1.0.0");

    const missing = await call("app:open", { target: "chromiumLicenses" });
    expect(missing.success).toBe(false);
    expect(missing.errors[0]).toContain("LICENSES.chromium.html");
    expect(paths).toEqual([]);

    fs.writeFileSync(path.join(dir, "LICENSES.chromium.html"), "<html>");
    expect(
      (await call("app:open", { target: "chromiumLicenses" })).success,
    ).toBe(true);
    expect(paths).toEqual([path.join(dir, "LICENSES.chromium.html")]);
  });

  it("opens no address and no path given by the window", async () => {
    registerHelp("1.0.0");

    for (const payload of [
      { target: "https://example.com" },
      { target: "releases", url: "https://example.com" },
      { path: "C:\\Windows\\notepad.exe" },
      undefined,
    ]) {
      expect((await call("app:open", payload)).success).toBe(false);
    }
    expect(opened).toEqual([]);
    expect(paths).toEqual([]);
  });
});
