/**
 * SlicyWeb
 * Update Service Tests
 *
 * The search for a new version in the window (Phase 16, subject 4, lot
 * 154, ADR-046; decision 160 of Noam, Q2 to Q4 A):
 * - at start, the setting updates.autoCheck is read; when it is on, a
 *   search is asked (force false) and only a new version is shown in the
 *   bar; when it is off, nothing is asked;
 * - Help > Check For Updates asks a search now (force true) and shows
 *   every result;
 * - × hides the bar; Download asks the main process to open the page;
 * - the setting of Preferences > General is saved (settings:update).
 *
 * The bridge window.slicyWeb is replaced by a fake one: the tests run in
 * Node.js, without Electron.
 *
 * Based on:
 * - GUI_SPEC.md (Update Bar)
 * - USER_SETTINGS_SPEC.md (Update Settings)
 * - TEST_PLAN.md
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { UpdateService } from "../../../src/services/UpdateService";
import { useUpdateStore } from "../../../src/state/updateStore";

let autoCheck: boolean;
let result: Record<string, unknown>;
let invoke: ReturnType<typeof vi.fn>;

beforeEach(() => {
  autoCheck = true;
  result = { status: "notPublished", current: "1.0.0-rc.1" };
  invoke = vi.fn((channel: string, payload?: unknown) => {
    switch (channel) {
      case "settings:get":
        return Promise.resolve({
          success: true,
          data: { settings: { updates: { autoCheck } } },
          errors: [],
        });
      case "settings:update":
        autoCheck = (payload as { updates: { autoCheck: boolean } }).updates
          .autoCheck;
        return Promise.resolve({ success: true, data: {}, errors: [] });
      case "update:check":
        return Promise.resolve({ success: true, data: { result }, errors: [] });
      case "update:download":
        return Promise.resolve({ success: true, data: {}, errors: [] });
      default:
        return Promise.reject(new Error(`Unexpected channel ${channel}`));
    }
  });
  vi.stubGlobal("window", { slicyWeb: { invoke } });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  useUpdateStore.setState({ autoCheck: true, checking: false, notice: null });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function channels(): string[] {
  return invoke.mock.calls.map((call) => call[0] as string);
}

describe("Search at start", () => {
  it("shows only a new version", async () => {
    result = {
      status: "available",
      current: "1.0.0-rc.1",
      version: "1.0.0",
      url: "https://github.com/noam76tr/slicyweb-releases/releases/tag/v1.0.0",
    };

    await UpdateService.start();

    expect(invoke).toHaveBeenCalledWith("update:check", { force: false });
    expect(useUpdateStore.getState().notice).toEqual({
      status: "available",
      version: "1.0.0",
    });
  });

  it("stays silent for any other result", async () => {
    for (const status of [
      "upToDate",
      "notPublished",
      "unreachable",
      "refused",
      "skipped",
    ]) {
      result = { status, current: "1.0.0-rc.1" };
      await UpdateService.start();
      expect(useUpdateStore.getState().notice).toBeNull();
    }

    result = { status: "limited", current: "1.0.0-rc.1", minutes: 38 };
    await UpdateService.start();
    expect(useUpdateStore.getState().notice).toBeNull();
  });

  it("asks nothing when the setting is off", async () => {
    autoCheck = false;

    await UpdateService.start();

    expect(channels()).toEqual(["settings:get"]);
    expect(useUpdateStore.getState().autoCheck).toBe(false);
  });
});

describe("Help > Check For Updates", () => {
  it("searches now and shows every result", async () => {
    const shown: Record<string, unknown> = {
      notPublished: { status: "notPublished" },
      unreachable: { status: "unreachable" },
      refused: { status: "refused" },
      upToDate: { status: "upToDate", version: "1.0.0-rc.1" },
    };

    for (const [status, notice] of Object.entries(shown)) {
      result = { status, current: "1.0.0-rc.1" };
      await UpdateService.check();
      expect(useUpdateStore.getState().notice).toEqual(notice);
      expect(useUpdateStore.getState().checking).toBe(false);
    }
    expect(invoke).toHaveBeenCalledWith("update:check", { force: true });
    expect(invoke).not.toHaveBeenCalledWith("update:check", { force: false });
  });

  it("shows the limit with its minutes, an error with its status", async () => {
    result = { status: "limited", current: "1.0.0-rc.1", minutes: 38 };
    await UpdateService.check();
    expect(useUpdateStore.getState().notice).toEqual({
      status: "limited",
      minutes: 38,
    });

    result = { status: "serverError", current: "1.0.0-rc.1", code: 503 };
    await UpdateService.check();
    expect(useUpdateStore.getState().notice).toEqual({
      status: "serverError",
      code: 503,
    });
  });

  it("refuses an answer of another shape", async () => {
    result = { status: "available", current: "1.0.0-rc.1" };

    await UpdateService.check();

    expect(useUpdateStore.getState().notice).toEqual({ status: "refused" });
  });

  it("closes the bar and opens the page through the main process", async () => {
    result = { status: "available", current: "1", version: "1.0.0", url: "" };

    await UpdateService.check();
    await UpdateService.download();
    UpdateService.close();

    expect(invoke).toHaveBeenCalledWith("update:download", {});
    expect(useUpdateStore.getState().notice).toBeNull();
  });
});

describe("Preferences > General", () => {
  it("saves the setting", async () => {
    await UpdateService.setAutoCheck(false);

    expect(invoke).toHaveBeenCalledWith("settings:update", {
      updates: { autoCheck: false },
    });
    expect(useUpdateStore.getState().autoCheck).toBe(false);
    expect(autoCheck).toBe(false);
  });
});
