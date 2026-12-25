/**
 * SlicyWeb
 * Export IPC Tests
 *
 * The channels of the slicer export (Phase 14, lot 117; API_SPEC.md,
 * ExportIPC Channels): the window never sends a path (the Save dialog of
 * the main process chooses it); a plate that fails a Validation Rule
 * opens no dialog; a dialog cancelled writes nothing; .3mf is added; the
 * folder proposed is the folder of the last export, else of the project;
 * "Show in folder" takes only an export id; an invalid payload is refused
 * without throwing.
 *
 * The Windows dialogs are replaced by test functions.
 *
 * Based on:
 * - API_SPEC.md (ExportIPC Channels)
 * - SECURITY_SPEC.md (Slicer Export Security)
 * - TEST_PLAN.md (Slicer Export)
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
  dialog: {},
  shell: {},
  app: { getPath: () => os.tmpdir() },
}));

const { ExportIPC, exportFileName } = await import(
  "../../../src/electron/ipc/ExportIPC"
);
const { request, TEMPLATES } = await import("../slicer_export/exportTestData");

interface Response {
  success: boolean;
  // The data of each channel, read by the tests
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: Record<string, any>;
  errors: string[];
}

const DIALOG = { title: "Export To Slicer", filterName: "3MF file" };
const TOKEN = "6f1c3a52-8f0e-4d7b-9a51-2b7c4e9d0a11";

let folder: string;
let savePath: string | undefined;
let defaultPaths: string[];
let shown: string[];

async function invoke(channel: string, payload?: unknown): Promise<Response> {
  return (await handlers.get(channel)!({}, "request-1", payload)) as Response;
}

beforeEach(() => {
  handlers.clear();
  folder = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-export-ipc-"));
  savePath = undefined;
  defaultPaths = [];
  shown = [];

  new ExportIPC({
    templatesFolder: TEMPLATES,
    projectPath: (token) =>
      token === TOKEN ? path.join(folder, "project", "Plate.wyproj") : null,
    defaultFolder: path.join(folder, "documents"),
    shell: {
      showSaveDialog: async (_window, options) => {
        defaultPaths.push(options.defaultPath ?? "");

        return { canceled: savePath === undefined, filePath: savePath };
      },
      showItemInFolder: (filePath) => shown.push(filePath),
    },
  }).register();
});

afterEach(() => {
  fs.rmSync(folder, { recursive: true, force: true });
});

describe("Export IPC", () => {
  it("cleans the name of the file proposed", () => {
    expect(exportFileName('Pied: "gauche"?.')).toBe("Pied gauche.3mf");
    expect(exportFileName("  ")).toBe("Untitled.3mf");
  });

  it("proposes the name of an object without the extension of its file", () => {
    expect(exportFileName("tour-20x20x100.stl")).toBe("tour-20x20x100.3mf");
    expect(exportFileName("Support.3MF")).toBe("Support.3mf");
    expect(exportFileName("plaque.stl.")).toBe("plaque.3mf");
    expect(exportFileName("v1.2 bracket")).toBe("v1.2 bracket.3mf");
    expect(exportFileName(".stl")).toBe("Untitled.3mf");
  });

  it("checks the plate without a dialog", async () => {
    const response = await invoke("export:slicer", {
      action: "check",
      request: request(),
      projectToken: null,
    });

    expect(response.success).toBe(true);
    expect(response.data.check.errors).toEqual([]);
    expect(defaultPaths).toEqual([]);
  });

  it("exports to the file chosen, adds .3mf, shows it in its folder", async () => {
    savePath = path.join(folder, "Support");

    const response = await invoke("export:slicer", {
      action: "export",
      request: request(),
      projectToken: TOKEN,
      dialog: DIALOG,
    });

    expect(response.success).toBe(true);
    expect(defaultPaths).toEqual([path.join(folder, "project", "Plate.3mf")]);
    expect(response.data.report.files).toEqual([
      "Support.3mf",
      "Support - filament.json",
    ]);
    expect(fs.existsSync(path.join(folder, "Support.3mf"))).toBe(true);

    const show = await invoke("export:showInFolder", {
      exportId: response.data.exportId,
    });

    expect(show.success).toBe(true);
    expect(shown).toEqual([path.join(folder, "Support.3mf")]);

    // The next export proposes the folder of this one
    savePath = undefined;
    await invoke("export:slicer", {
      action: "export",
      request: request(),
      projectToken: TOKEN,
      dialog: DIALOG,
    });
    expect(defaultPaths[1]).toBe(path.join(folder, "Plate.3mf"));
  });

  it("proposes the documents folder without a project", async () => {
    await invoke("export:slicer", {
      action: "export",
      request: request(),
      projectToken: null,
      dialog: DIALOG,
    });

    expect(defaultPaths).toEqual([path.join(folder, "documents", "Plate.3mf")]);
  });

  it("writes nothing when the dialog is cancelled", async () => {
    const response = await invoke("export:slicer", {
      action: "export",
      request: request(),
      projectToken: null,
      dialog: DIALOG,
    });

    expect(response.data).toEqual({ cancelled: true });
    expect(fs.readdirSync(folder)).toEqual([]);
  });

  it("opens no dialog for a plate that fails a Validation Rule", async () => {
    savePath = path.join(folder, "Support.3mf");

    const response = await invoke("export:slicer", {
      action: "export",
      request: request({ boxes: [{ name: "Cube", size: 20, x: 150, y: 0 }] }),
      projectToken: null,
      dialog: DIALOG,
    });

    expect(response.data.blocked).toBe(true);
    expect(response.data.errors[0].code).toBe("EXP_013");
    expect(defaultPaths).toEqual([]);
  });

  it("gives EXP_006 when the folder cannot be written", async () => {
    savePath = path.join(folder, "missing", "Support.3mf");

    const response = await invoke("export:slicer", {
      action: "export",
      request: request(),
      projectToken: null,
      dialog: DIALOG,
    });

    expect(response.success).toBe(false);
    expect(response.data.code).toBe("EXP_006");
  });

  it("refuses an invalid payload without throwing", async () => {
    const withPath = await invoke("export:slicer", {
      action: "export",
      request: request(),
      projectToken: null,
      dialog: DIALOG,
      filePath: path.join(folder, "x.3mf"),
    });
    const badTriangles = request();

    badTriangles.objects[0].positions = new Float32Array([1, 2, 3]);

    const triangles = await invoke("export:slicer", {
      action: "check",
      request: badTriangles,
      projectToken: null,
    });
    const unknown = await invoke("export:showInFolder", {
      exportId: "6f1c3a52-8f0e-4d7b-9a51-2b7c4e9d0a12",
    });

    expect(withPath.success).toBe(false);
    expect(triangles.success).toBe(false);
    expect(unknown.success).toBe(false);
    expect(shown).toEqual([]);
  });
  // Lot 182: the zones of support name triangles of the object only
  it("refuses zones of support outside the triangles of the object", async () => {
    const good = request();
    const count = good.objects[0].positions.length / 9;

    good.objects[0].supports = {
      enabled: true,
      zones: [Uint32Array.of(0, count - 1)],
      blocked: [],
      onPart: false,
    };

    const bad = request();

    bad.objects[0].supports = {
      enabled: true,
      zones: [],
      blocked: [Uint32Array.of(count)],
      onPart: false,
    };

    const accepted = await invoke("export:slicer", {
      action: "check",
      request: good,
      projectToken: null,
    });
    const refused = await invoke("export:slicer", {
      action: "check",
      request: bad,
      projectToken: null,
    });

    expect(accepted.success).toBe(true);
    expect(refused.success).toBe(false);
  });
});
