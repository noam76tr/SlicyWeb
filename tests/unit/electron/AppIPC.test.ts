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
 *   (never a page given by the window).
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
});
