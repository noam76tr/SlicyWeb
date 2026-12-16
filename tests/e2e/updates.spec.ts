/**
 * SlicyWeb
 * Installer And Updates End-To-End Tests
 *
 * Phase 16, subject 4 (lot 154, ADR-046; decision 152 and decision 160 of
 * Noam, Q1 to Q8 A):
 * - a .wyproj given on the command line (double click in Windows) opens
 *   at start;
 * - a second double click opens the project in the window already open,
 *   after "Save the changes?" (Q1 A);
 * - a real second start (without Playwright) gives its .wyproj to the
 *   SlicyWeb open, which opens it once, and quits at once (lot 154 v4);
 * - Help > Check For Updates: a new version in the bar, Download opens its
 *   page in the browser, × hides the bar (Q2, Q4 A); "No version of
 *   SlicyWeb published" while slicyweb-releases has no release (Q8 A);
 *   latest.json read on raw.githubusercontent.com (lot 154 v5, Q5 B); an
 *   error of the server: its status, never "Check the Internet
 *   connection"; a limit: the minutes to wait (lot 154 v5);
 * - Preferences > General: the setting of the search at start, kept after
 *   a restart (Q3 A).
 *
 * The server of latest.json is replaced by a fake one in the main process (fetch),
 * and the browser by a test function (shell.openExternal): nothing goes
 * to the network.
 *
 * Based on:
 * - GUI_SPEC.md (Update Bar, Help Menu, Preferences Window)
 * - SECURITY_SPEC.md (Application Update Check)
 * - TEST_PLAN.md (End-To-End Testing)
 */

import fs from "node:fs";

import type { ElectronApplication, Page } from "@playwright/test";

import en from "../../public/locales/en.json";

import {
  closePreferences,
  cubeStl,
  expect,
  expectObjectCount,
  importFiles,
  openPreferences,
  startDirect,
  test,
} from "./fixtures";

const PAGE =
  "https://github.com/noam76tr/slicyweb-releases/releases/tag/v9.9.9";

/** Saves the scene with File > Save As in this file */
async function saveAs(
  app: ElectronApplication,
  window: Page,
  file: string,
): Promise<void> {
  await app.evaluate(({ dialog }, filePath) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath });
  }, file);
  await window.getByRole("menuitem", { name: en["menu.file"] }).click();
  await window.getByRole("menuitem", { name: en["project.saveAs"] }).click();
  await expect(window).toHaveTitle("cube — SlicyWeb");
  await expect(window.getByRole("menu")).toHaveCount(0);
}

/** raw.githubusercontent.com answers this status, latest.json and headers (main process) */
async function fakeGitHub(
  app: ElectronApplication,
  status: number,
  release: Record<string, unknown>,
  headers: Record<string, string> = {},
): Promise<void> {
  await app.evaluate(
    ({ shell }, answer) => {
      const state = globalThis as unknown as {
        fetch: typeof fetch;
        __opened: string[];
        __asked: string[];
      };

      state.__opened = [];
      state.__asked = [];
      state.fetch = async (input: RequestInfo | URL) => {
        state.__asked.push(String(input));
        return new Response(JSON.stringify(answer.release), {
          status: answer.status,
          headers: answer.headers,
        });
      };
      shell.openExternal = async (url: string) => {
        state.__opened.push(url);
      };
    },
    { status, release, headers },
  );
}

async function checkForUpdates(window: Page): Promise<void> {
  await window.getByRole("menuitem", { name: en["menu.help"] }).click();
  await window.getByRole("menuitem", { name: en["help.checkUpdates"] }).click();
  await expect(window.getByRole("menu")).toHaveCount(0);
}

test("opens the .wyproj of the command line at start", async ({
  launch,
  files,
}) => {
  const project = files("cube.wyproj", "");
  fs.rmSync(project);

  const first = await launch();
  await importFiles(first.window, [files("cube.stl", cubeStl("cube", 20))]);
  await expectObjectCount(first.window, 1);
  await saveAs(first.app, first.window, project);
  await first.app.close();

  // Windows starts SlicyWeb with the file (double click on cube.wyproj)
  const second = await launch([project]);
  await expect(second.window).toHaveTitle("cube — SlicyWeb");
  await expectObjectCount(second.window, 1);
  expect(second.errors).toEqual([]);
});

test("opens a second double click in the window open, after Save the changes?", async ({
  started,
  files,
}) => {
  const { app, window, errors } = started;
  const project = files("cube.wyproj", "");
  fs.rmSync(project);

  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await saveAs(app, window, project);
  // Modified: a second object
  await importFiles(window, [files("other.stl", cubeStl("other", 10))]);
  await expectObjectCount(window, 2);

  // What Electron gives to the first SlicyWeb when Windows starts a second
  await app.evaluate(({ app: electronApp }, filePath) => {
    electronApp.emit(
      "second-instance",
      {},
      ["C:\\SlicyWeb\\SlicyWeb.exe", filePath],
      "C:\\",
      {},
    );
  }, project);

  const dialog = window.locator("[data-unsaved-changes]");
  await expect(dialog).toBeVisible();
  await dialog
    .getByRole("button", { name: en["project.unsaved.discard"] })
    .click();
  await expect(window).toHaveTitle("cube — SlicyWeb");
  await expectObjectCount(window, 1);
  expect(
    await app.evaluate(
      ({ BrowserWindow }) => BrowserWindow.getAllWindows().length,
    ),
  ).toBe(1);
  expect(errors).toEqual([]);
});

test("a second start gives its .wyproj to the SlicyWeb open, once, and quits at once", async ({
  started,
  userDataDir,
  files,
}) => {
  const { app, window, errors } = started;
  const project = files("cube.wyproj", "");
  fs.rmSync(project);

  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await saveAs(app, window, project);
  // Modified: a second object
  await importFiles(window, [files("other.stl", cubeStl("other", 10))]);
  await expectObjectCount(window, 2);

  // Starts told to the first SlicyWeb
  await app.evaluate(({ app: electronApp }) => {
    const state = globalThis as unknown as { __starts: number };

    state.__starts = 0;
    electronApp.on("second-instance", () => {
      state.__starts += 1;
    });
  });

  // Windows starts a second SlicyWeb (double click on cube.wyproj): it
  // gives the file to the first one and quits, without a window
  const begin = Date.now();
  const code = await startDirect(userDataDir, [project]);

  expect(code).toBe(0);
  expect(Date.now() - begin).toBeLessThan(15_000);

  const dialog = window.locator("[data-unsaved-changes]");
  await expect(dialog).toBeVisible();
  await dialog
    .getByRole("button", { name: en["project.unsaved.discard"] })
    .click();
  await expect(window).toHaveTitle("cube — SlicyWeb");
  await expectObjectCount(window, 1);

  // Opened once: one start told, no second "Save the changes?"
  await window.waitForTimeout(1_000);
  await expect(dialog).toHaveCount(0);
  expect(
    await app.evaluate(
      () => (globalThis as unknown as { __starts: number }).__starts,
    ),
  ).toBe(1);
  expect(
    await app.evaluate(
      ({ BrowserWindow }) => BrowserWindow.getAllWindows().length,
    ),
  ).toBe(1);
  expect(errors).toEqual([]);
});

test("shows a new version, opens its page, hides the bar", async ({
  started,
}) => {
  const { app, window, errors } = started;
  const bar = window.locator("[data-update-bar]");

  await fakeGitHub(app, 200, {
    format: 1,
    version: "9.9.9",
    url: PAGE,
  });
  await checkForUpdates(window);

  await expect(bar).toHaveAttribute("data-update-bar", "available");
  await expect(bar).toContainText(
    en["update.available"].replace("{version}", "9.9.9"),
  );
  await bar.getByRole("button", { name: en["update.download"] }).click();
  await expect
    .poll(() =>
      app.evaluate(
        () => (globalThis as unknown as { __opened: string[] }).__opened,
      ),
    )
    .toEqual([PAGE]);
  expect(
    await app.evaluate(
      () => (globalThis as unknown as { __asked: string[] }).__asked,
    ),
  ).toEqual([
    "https://raw.githubusercontent.com/noam76tr/slicyweb-releases/main/latest.json",
  ]);

  await bar.getByRole("button", { name: en["update.close"] }).click();
  await expect(bar).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("says no version is published while slicyweb-releases is empty", async ({
  started,
}) => {
  const { app, window, errors } = started;
  const bar = window.locator("[data-update-bar]");

  await fakeGitHub(app, 404, { message: "Not Found" });
  await checkForUpdates(window);

  await expect(bar).toHaveText(en["update.notPublished"]);
  await expect(
    bar.getByRole("button", { name: en["update.download"] }),
  ).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("never says to check the connection when the server answers", async ({
  started,
}) => {
  const { app, window, errors } = started;
  const bar = window.locator("[data-update-bar]");

  // An error of the server: its status, not the Internet connection
  await fakeGitHub(app, 503, { message: "Service Unavailable" });
  await checkForUpdates(window);

  await expect(bar).toHaveAttribute("data-update-bar", "serverError");
  await expect(bar).toHaveText(
    en["update.serverError"].replace("{code}", "503"),
  );

  // A limit of the server (as GitHub answered Noam, 2026-12-11): the wait
  await fakeGitHub(
    app,
    403,
    { message: "API rate limit exceeded" },
    {
      "x-ratelimit-limit": "60",
      "x-ratelimit-remaining": "0",
      "x-ratelimit-reset": String(Math.floor(Date.now() / 1000) + 37 * 60),
    },
  );
  await checkForUpdates(window);

  await expect(bar).toHaveAttribute("data-update-bar", "limited");
  await expect(bar).toContainText(en["update.limited"].split("{duration}")[0]);
  await expect(bar).toContainText(/\b3[78] min/);
  await expect(bar).not.toContainText(en["update.unreachable"]);
  expect(errors).toEqual([]);
});

test("keeps the setting of the search at start after a restart", async ({
  launch,
}) => {
  const first = await launch();
  let general = await openPreferences(first.window, "general");
  const box = (dialog: typeof general) =>
    dialog.getByRole("checkbox", { name: en["preferences.autoCheckUpdates"] });

  // The e2e start without the search at start (decision 172)
  await expect(box(general)).not.toBeChecked();
  await box(general).click();
  await expect(box(general)).toBeChecked();
  await closePreferences(first.window);
  await first.app.close();

  const second = await launch();
  general = await openPreferences(second.window, "general");
  await expect(box(general)).toBeChecked();
  expect(second.errors).toEqual([]);
});
