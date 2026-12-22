/**
 * SlicyWeb
 * Web Files Tests
 *
 * The files of the computer in the online version (lot 172, subject 2 of
 * Phase 18, decision 175 Q12 to Q15): the windows of the browser (File
 * System Access in Chrome and Edge, a file input elsewhere), the files
 * written by the handlers sent after the channel (same file, or a
 * download), the files read removed, the dropped files, the recent
 * projects. The browser is replaced by fakes.
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 * - API_SPEC.md (Online Version Bridge)
 * - TEST_PLAN.md (Online Version)
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The preferences (recent projects) in the file system of the page
vi.mock(
  "node:fs",
  async () => await import("../../../src/web/platform/node-fs"),
);
vi.mock(
  "node:path",
  async () => await import("../../../src/web/platform/node-path"),
);

import { SettingsStorage } from "../../../src/storage/SettingsStorage";
import {
  WebFiles,
  WebRecentProjects,
  fileIdOf,
  type WebFileHandle,
  type WebFilesEnvironment,
} from "../../../src/web/WebFiles";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  resetFileSystem,
  writeFileSync,
} from "../../../src/web/platform/node-fs";

/** Files of the fake computer, by name */
type Disk = Map<string, Uint8Array>;

class FakeHandle implements WebFileHandle {
  public permission: PermissionState = "granted";
  public answer: PermissionState = "granted";
  public asked: string[] = [];

  public constructor(
    public readonly name: string,
    private readonly disk: Disk,
  ) {}

  public async getFile(): Promise<File> {
    const bytes = this.disk.get(this.name);

    if (!bytes) {
      throw new DOMException("Gone", "NotFoundError");
    }
    return new File([bytes as BlobPart], this.name);
  }

  public async createWritable() {
    const chunks: Uint8Array[] = [];

    return {
      write: async (data: Uint8Array) => {
        chunks.push(data.slice());
      },
      close: async () => {
        this.disk.set(this.name, chunks[0] ?? new Uint8Array());
      },
    };
  }

  public async isSameEntry(other: WebFileHandle): Promise<boolean> {
    return other instanceof FakeHandle && other.name === this.name;
  }

  public async queryPermission(): Promise<PermissionState> {
    return this.permission;
  }

  public async requestPermission(options: {
    mode: string;
  }): Promise<PermissionState> {
    this.asked.push(options.mode);
    if (this.answer === "granted") {
      this.permission = "granted";
    }
    return this.answer;
  }
}

const text = (value: string) => new TextEncoder().encode(value);
const read = (bytes: Uint8Array | undefined) =>
  new TextDecoder().decode(bytes ?? new Uint8Array());
const abort = () => new DOMException("Cancelled", "AbortError");
const ok = (channel: string) => ({
  channel,
  requestId: "r",
  success: true,
  data: {},
  errors: [],
});

const PROJECT_FILTERS = [{ name: "SlicyWeb project", extensions: ["wyproj"] }];

let disk: Disk;
let downloads: { name: string; text: string }[];
let ids: number;
let picked: FakeHandle | Error | null;
let saved: FakeHandle | Error | null;
let chosen: File | null;
let suggested: string[];

/** Chrome and Edge (File System Access), or another browser */
function environment(fileSystemAccess: boolean): WebFilesEnvironment {
  return {
    ...(fileSystemAccess
      ? {
          showOpenFilePicker: async () => {
            if (picked instanceof Error) throw picked;
            return picked ? [picked] : [];
          },
          showSaveFilePicker: async (options) => {
            suggested.push(options.suggestedName);
            if (saved instanceof Error) throw saved;
            return saved!;
          },
        }
      : {}),
    chooseFile: async () => chosen,
    download: (name, bytes) => downloads.push({ name, text: read(bytes) }),
    randomId: () => `id${++ids}`,
  };
}

beforeEach(() => {
  resetFileSystem();
  disk = new Map();
  downloads = [];
  ids = 0;
  picked = null;
  saved = null;
  chosen = null;
  suggested = [];
});

afterEach(() => {
  resetFileSystem();
});

function settings(): SettingsStorage {
  mkdirSync("/userData", { recursive: true });
  return new SettingsStorage("/userData/settings.json");
}

describe("Open window", () => {
  it("Chrome and Edge: the file chosen is read at its path, then removed after the channel", async () => {
    const files = new WebFiles({ environment: environment(true) });
    disk.set("cube.wyproj", text("project"));
    picked = new FakeHandle("cube.wyproj", disk);

    const result = await files.projectDialogs.showOpenDialog(null, {
      filters: PROJECT_FILTERS,
    });

    expect(result).toEqual({
      canceled: false,
      filePaths: ["/files/id1/cube.wyproj"],
    });
    expect(read(readFileSync("/files/id1/cube.wyproj") as Uint8Array)).toBe(
      "project",
    );

    await files.after("project:open", ok("project:open"));
    expect(existsSync("/files/id1/cube.wyproj")).toBe(false);
  });

  it("the same file opened again keeps its id", async () => {
    const files = new WebFiles({ environment: environment(true) });
    disk.set("cube.wyproj", text("project"));

    picked = new FakeHandle("cube.wyproj", disk);
    await files.projectDialogs.showOpenDialog(null, {});
    picked = new FakeHandle("cube.wyproj", disk);
    const again = await files.projectDialogs.showOpenDialog(null, {});

    expect(again.filePaths).toEqual(["/files/id1/cube.wyproj"]);
  });

  it("a window closed is cancelled", async () => {
    const files = new WebFiles({ environment: environment(true) });
    picked = abort();

    expect(await files.projectDialogs.showOpenDialog(null, {})).toEqual({
      canceled: true,
      filePaths: [],
    });

    const other = new WebFiles({ environment: environment(false) });
    expect(await other.profileDialogs.showOpenDialog(null, {})).toEqual({
      canceled: true,
      filePaths: [],
    });
  });

  it("Firefox and Safari: the file input", async () => {
    const files = new WebFiles({ environment: environment(false) });
    chosen = new File([text("profiles")], "Mine.wyprofiles");

    const result = await files.profileDialogs.showOpenDialog(null, {});

    expect(result.filePaths).toEqual(["/files/id1/Mine.wyprofiles"]);
    await files.after("profile:read", ok("profile:read"));
    expect(existsSync("/files/id1/Mine.wyprofiles")).toBe(false);
  });
});

describe("files written by the handlers", () => {
  it("Chrome and Edge: Save As writes the file chosen, then Save the same file", async () => {
    const files = new WebFiles({ environment: environment(true) });
    saved = new FakeHandle("cube.wyproj", disk);

    const result = await files.projectDialogs.showSaveDialog(null, {
      defaultPath: "/files/cube.wyproj",
      filters: PROJECT_FILTERS,
    });

    expect(suggested).toEqual(["cube.wyproj"]);
    expect(result).toEqual({
      canceled: false,
      filePath: "/files/id1/cube.wyproj",
    });

    // As ProjectManager.save: a temporary file, renamed
    writeFileSync("/files/id1/.cube.tmp", "first");
    renameSync("/files/id1/.cube.tmp", "/files/id1/cube.wyproj");
    expect(await files.after("project:saveAs", ok("project:saveAs"))).toEqual(
      ok("project:saveAs"),
    );
    expect(read(disk.get("cube.wyproj"))).toBe("first");
    expect(existsSync("/files/id1/cube.wyproj")).toBe(false);
    expect(downloads).toEqual([]);

    // Save: the same path, the same file of the computer
    expect(
      await files.before("project:save", "r", { token: "t" }),
    ).toBeUndefined();
    writeFileSync("/files/id1/cube.wyproj", "second");
    await files.after("project:save", ok("project:save"));
    expect(read(disk.get("cube.wyproj"))).toBe("second");
  });

  it("Firefox and Safari: Save As and Save download a file of the same name", async () => {
    const files = new WebFiles({ environment: environment(false) });

    const result = await files.projectDialogs.showSaveDialog(null, {
      defaultPath: "/files/cube.wyproj",
    });

    expect(result.filePath).toBe("/files/id1/cube.wyproj");
    writeFileSync(result.filePath!, "project");
    await files.after("project:saveAs", ok("project:saveAs"));
    writeFileSync(result.filePath!, "again");
    await files.after("project:save", ok("project:save"));

    expect(downloads).toEqual([
      { name: "cube.wyproj", text: "project" },
      { name: "cube.wyproj", text: "again" },
    ]);
    expect(existsSync(result.filePath!)).toBe(false);
  });

  it("export: always downloads, even in Chrome and Edge; nothing to show in a folder", async () => {
    const files = new WebFiles({ environment: environment(true) });

    const result = await files.exportShell.showSaveDialog(null, {
      defaultPath: "/files/id9/Plate.3mf",
    });

    expect(suggested).toEqual([]);
    expect(result.filePath).toBe("/files/id1/Plate.3mf");
    writeFileSync("/files/id1/.Plate.3mf.x.tmp", "model");
    renameSync("/files/id1/.Plate.3mf.x.tmp", "/files/id1/Plate.3mf");
    writeFileSync("/files/id1/Plate - filament.json", "{}");
    await files.after("export:slicer", ok("export:slicer"));

    expect(downloads.map((file) => file.name)).toEqual([
      "Plate.3mf",
      "Plate - filament.json",
    ]);
    expect(() => files.exportShell.showItemInFolder("/files/x")).not.toThrow();
  });

  it("a file not sent makes the channel fail with its code", async () => {
    const files = new WebFiles({
      environment: {
        ...environment(false),
        download: () => {
          throw new Error("Blocked");
        },
      },
    });

    for (const [channel, code] of [
      ["project:saveAs", "PROJ_004"],
      ["export:slicer", "EXP_006"],
      ["profile:export", "PRF_005"],
    ]) {
      mkdirSync("/files/x", { recursive: true });
      writeFileSync("/files/x/file", "bytes");

      expect(await files.after(channel, ok(channel))).toMatchObject({
        success: false,
        data: { code, params: {} },
      });
    }
  });

  it("Save of a project without its file: Chrome and Edge ask where once; permission refused cancels", async () => {
    const files = new WebFiles({ environment: environment(true) });
    let projectPath = "/files/id7/cube.wyproj";
    files.connect(new WebRecentProjects(settings(), files), () => projectPath);

    saved = abort();
    expect(
      await files.before("project:save", "r", { token: "t" }),
    ).toMatchObject({ success: true, data: { cancelled: true } });

    saved = new FakeHandle("cube.wyproj", disk);
    expect(
      await files.before("project:save", "r", { token: "t" }),
    ).toBeUndefined();
    expect(suggested).toEqual(["cube.wyproj", "cube.wyproj"]);

    const refused = new FakeHandle("other.wyproj", disk);
    refused.permission = "prompt";
    refused.answer = "denied";
    saved = refused;
    projectPath = "/files/id8/other.wyproj";
    await files.before("project:save", "r", { token: "t" });
    expect(
      await files.before("project:save", "r", { token: "t" }),
    ).toMatchObject({ data: { cancelled: true } });
    expect(refused.asked).toEqual(["readwrite"]);
  });
});

describe("files dropped on the window", () => {
  it("gives a path at once; the bytes are read before the next channel and removed after it", async () => {
    const files = new WebFiles({ environment: environment(false) });

    const filePath = files.pathForFile(
      new File([text("dropped")], "cube.wyproj"),
    );

    expect(filePath).toBe("/files/id1/cube.wyproj");
    await files.before("project:openPath", "r", { filePath });
    expect(read(readFileSync(filePath) as Uint8Array)).toBe("dropped");
    await files.after("project:openPath", ok("project:openPath"));
    expect(existsSync(filePath)).toBe(false);
  });
});

describe("recent projects", () => {
  it("Firefox and Safari: the list stays empty", () => {
    const files = new WebFiles({ environment: environment(false) });
    const recent = new WebRecentProjects(settings(), files);

    expect(recent.add("/files/id1/cube.wyproj")).toEqual([]);
  });

  it("Chrome and Edge: keeps the file of each recent project, opened again with permission", async () => {
    const kept: string[][] = [];
    const store = {
      putHandle: async (id: string) => {
        kept.push(["put", id]);
      },
      keepHandles: async (keep: ReadonlySet<string>) => {
        kept.push(["keep", ...keep]);
      },
    };
    const handle = new FakeHandle("cube.wyproj", disk);
    disk.set("cube.wyproj", text("on disk"));
    const files = new WebFiles({
      environment: environment(true),
      handleStore: store,
      handles: new Map([["id5", handle]]),
    });
    const recent = new WebRecentProjects(settings(), files);
    files.connect(recent, () => null);

    // A file without handle (dropped): not added
    expect(recent.add("/files/id6/drop.wyproj")).toEqual([]);
    expect(recent.add("/files/id5/cube.wyproj")).toEqual([
      "/files/id5/cube.wyproj",
    ]);
    await files.flush();
    expect(kept).toEqual([["put", "id5"], ["keep", "id5"]]);

    // After a new start: permission asked again
    handle.permission = "prompt";
    handle.answer = "denied";
    expect(
      await files.before("project:openRecent", "r", { index: 0 }),
    ).toMatchObject({ data: { cancelled: true } });
    expect(existsSync("/files/id5/cube.wyproj")).toBe(false);

    handle.answer = "granted";
    expect(
      await files.before("project:openRecent", "r", { index: 0 }),
    ).toBeUndefined();
    expect(read(readFileSync("/files/id5/cube.wyproj") as Uint8Array)).toBe(
      "on disk",
    );
    expect(handle.asked).toEqual(["read", "read"]);
  });

  it("reads the id of a path of the files", () => {
    expect(fileIdOf("/files/abc/cube.wyproj")).toBe("abc");
    expect(fileIdOf("/userData/settings.json")).toBeNull();
    expect(fileIdOf("/files/cube.wyproj")).toBeNull();
  });
});
