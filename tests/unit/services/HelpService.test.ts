/**
 * SlicyWeb
 * Help Service Tests
 *
 * The Help menu in the window (Phase 16, subject 5, lot 157, ADR-046;
 * decision 165 of Noam, Q6, Q11, Q13, Q14 A):
 * - at start, the versions are read (app:info); "SlicyWeb X is
 *   installed." at the first start of a newer version, never over a
 *   message already shown; What's New opens the release notes and hides
 *   the bar;
 * - the manual of a language is read from public/help/<language>/;
 *   a file that cannot be read gives null;
 * - the list of the open-source components is checked;
 * - the licence of the language shown, without byte order mark;
 * - the page of the versions and LICENSES.chromium.html are asked from
 *   the main process by their target only;
 * - online (lot 174, decision 175 Q29 A), Copy Information names the
 *   browser, not Electron.
 *
 * The bridge window.slicyWeb and fetch are replaced by fake ones.
 *
 * Based on:
 * - GUI_SPEC.md (Help Menu, Update Bar)
 * - TEST_PLAN.md
 */

import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HelpService } from "../../../src/services/HelpService";
import { useHelpStore } from "../../../src/state/helpStore";
import { useUpdateStore } from "../../../src/state/updateStore";

const ROOT = path.resolve(__dirname, "../../..");

let newlyInstalled: boolean;
let invoke: ReturnType<typeof vi.fn>;
let files: Record<string, string>;

beforeEach(() => {
  newlyInstalled = false;
  files = {};
  invoke = vi.fn((channel: string) => {
    switch (channel) {
      case "app:info":
        return Promise.resolve({
          success: true,
          data: {
            version: "1.0.0",
            electron: "45.6.2",
            chrome: "156.0.1",
            node: "24.23.0",
            newlyInstalled,
          },
          errors: [],
        });
      case "app:open":
        return Promise.resolve({ success: true, data: {}, errors: [] });
      default:
        return Promise.reject(new Error(`Unexpected channel ${channel}`));
    }
  });
  vi.stubGlobal("window", { slicyWeb: { invoke, platform: "win32" } });
  vi.stubGlobal("fetch", async (input: string) =>
    input in files
      ? new Response(files[input], { status: 200 })
      : new Response("", { status: 404 }),
  );
  vi.spyOn(console, "warn").mockImplementation(() => {});
  useUpdateStore.setState({ autoCheck: true, checking: false, notice: null });
  useHelpStore.setState({ window: null, info: null });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Help Service", () => {
  it("reads the versions; no bar when not newly installed", async () => {
    await HelpService.start();

    expect(invoke).toHaveBeenCalledWith("app:info", {});
    expect(useHelpStore.getState().info).toEqual({
      version: "1.0.0",
      electron: "45.6.2",
      chrome: "156.0.1",
      node: "24.23.0",
    });
    expect(useUpdateStore.getState().notice).toBeNull();
  });

  it("shows SlicyWeb X is installed, What's New opens the release notes", async () => {
    newlyInstalled = true;
    await HelpService.start();

    expect(useUpdateStore.getState().notice).toEqual({
      status: "installed",
      version: "1.0.0",
    });
    // Nothing opens by itself
    expect(useHelpStore.getState().window).toBeNull();

    HelpService.showWhatsNew();
    expect(useHelpStore.getState().window).toBe("releaseNotes");
    expect(useUpdateStore.getState().notice).toBeNull();
  });

  it("never covers a message already shown", async () => {
    newlyInstalled = true;
    useUpdateStore.setState({
      notice: { status: "available", version: "1.0.1" },
    });
    await HelpService.start();

    expect(useUpdateStore.getState().notice).toEqual({
      status: "available",
      version: "1.0.1",
    });
  });

  it("reads the manual of a language, null when the file is missing", async () => {
    files["./help/fr/manual.md"] =
      "# Manuel\n\n## Installer {#install}\nTexte.";

    const document = await HelpService.loadDocument("manual", "fr");
    expect(document?.title).toBe("Manuel");
    expect(document?.sections[0].id).toBe("install");
    expect(await HelpService.loadDocument("releaseNotes", "fr")).toBeNull();
  });

  it("checks the list of the open-source components", async () => {
    files["./licenses/third-party.json"] = JSON.stringify({
      format: 1,
      packages: [
        { name: "three", version: "0.186.1", license: "MIT", text: "MIT text" },
      ],
    });
    expect(await HelpService.loadComponents()).toEqual([
      { name: "three", version: "0.186.1", license: "MIT", text: "MIT text" },
    ]);

    files["./licenses/third-party.json"] = JSON.stringify({
      format: 2,
      packages: [],
    });
    expect(await HelpService.loadComponents()).toBeNull();
    files["./licenses/third-party.json"] = "{";
    expect(await HelpService.loadComponents()).toBeNull();
  });

  it("gives the licence of the language, the text of the installer", () => {
    const fr = HelpService.licenseText("fr");
    const file = fs
      .readFileSync(
        path.join(ROOT, "assets/installer/license_fr_FR.txt"),
        "utf8",
      )
      .replace(/^\uFEFF/, "")
      .replace(/\r\n/g, "\n");

    expect(fr).toBe(file);
    expect(fr.startsWith("LICENCE D'UTILISATION DE SLICYWEB")).toBe(true);
    expect(HelpService.licenseText("en")).toContain(
      "the English text prevails",
    );
    expect(HelpService.licenseText("he")).toContain("הנוסח האנגלי גובר");
  });

  it("asks the main process to open its targets only", async () => {
    expect(await HelpService.openReleasesPage()).toBe(true);
    expect(await HelpService.openChromiumLicenses()).toBe(true);
    expect(
      invoke.mock.calls.filter(([channel]) => channel === "app:open"),
    ).toEqual([
      ["app:open", { target: "releases" }],
      ["app:open", { target: "chromiumLicenses" }],
    ]);
  });

  it("copies the versions, with the names of the products", () => {
    expect(
      HelpService.infoText({
        version: "1.0.0",
        electron: "45.6.2",
        chrome: "156.0.1",
        node: "24.23.0",
      }),
    ).toBe(
      "SlicyWeb 1.0.0\nElectron 45.6.2\nChromium 156.0.1\nNode.js 24.23.0\nwin32",
    );
  });

  it("online: copies the version and the browser", () => {
    vi.stubGlobal("window", { slicyWeb: { invoke, platform: "web" } });
    vi.stubGlobal("navigator", {
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:143.0) Gecko/20100101 Firefox/143.0",
    });

    expect(
      HelpService.infoText({
        version: "1.1.0",
        electron: "",
        chrome: "",
        node: "",
      }),
    ).toBe("SlicyWeb 1.1.0 (online)\nFirefox 143.0\nweb");
  });
});
