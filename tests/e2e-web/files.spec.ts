/**
 * SlicyWeb
 * Online Version Files End-To-End Tests
 *
 * The files of the computer in the site of dist/web/ (lot 172, subject 2
 * of Phase 18; decision 175 Q12 to Q17, Q23):
 * - without File System Access (as Firefox and Safari): Save As and Save
 *   download the project, Open reads it with the file dialog of the
 *   browser; no Recent Projects, no Exit, no Ctrl+N shown; the first
 *   save shows "Save downloads the project" (lot 174, Q11 A), not again
 *   once "Don't show again" is checked;
 * - with File System Access (Chrome, Edge): Save As writes the file
 *   chosen, Recent Projects opens it again after the page is loaded
 *   again. The Save and Open windows of the browser cannot be driven by
 *   a test: they are replaced by files of the private storage of the
 *   site (real handles of the browser);
 * - export: the files are downloaded, no "Show in folder";
 * - closing the tab with changes: only the question of the browser; the
 *   copy of the automatic save is offered in the next tab (Use here).
 *
 * Based on:
 * - TEST_PLAN.md (Online Version)
 * - DECISIONS.md (ADR-048)
 */

import fs from "node:fs";

import { expect, test, type Page } from "@playwright/test";
import { strFromU8, unzipSync } from "fflate";

import en from "../../public/locales/en.json";
import { cubeStl, openTab } from "../e2e/fixtures";

import { notYetPublished, openSite } from "./siteFixtures";

const UNTITLED = en["project.untitled"];

/** Errors written to the console of the page */
function consoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && !notYetPublished(message)) {
      errors.push(message.text());
    }
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

/** A browser without File System Access (Firefox, Safari) */
async function withoutFileSystemAccess(page: Page): Promise<void> {
  await page.addInitScript(() => {
    for (const name of ["showOpenFilePicker", "showSaveFilePicker"]) {
      Object.defineProperty(window, name, {
        value: undefined,
        configurable: true,
      });
    }
  });
}

/**
 * Chrome and Edge: the Save and Open windows answer the file
 * "Mon cube.wyproj" of the private storage of the site
 */
async function pickersOfPrivateStorage(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const file = async (create: boolean) =>
      (await navigator.storage.getDirectory()).getFileHandle(
        "Mon cube.wyproj",
        { create },
      );

    Object.assign(window, {
      showSaveFilePicker: async () => file(true),
      showOpenFilePicker: async () => [await file(false)],
    });
  });
}

/** Size of "Mon cube.wyproj" in the private storage */
function storedSize(page: Page): Promise<number> {
  return page.evaluate(async () => {
    const directory = await navigator.storage.getDirectory();
    const handle = await directory.getFileHandle("Mon cube.wyproj");
    return (await handle.getFile()).size;
  });
}

function objectCount(page: Page) {
  return expect(page.getByRole("contentinfo")).toContainText(
    new RegExp(`${en["statusBar.objectCount"]}:\\s*1(?!\\d)`),
  );
}

async function importCube(page: Page): Promise<void> {
  const chooser = page.waitForEvent("filechooser");
  await page
    .getByRole("toolbar", { name: en["toolbar.title"] })
    .getByRole("button", { name: en["toolbar.import"] })
    .click();
  await (
    await chooser
  ).setFiles({
    name: "cube.stl",
    mimeType: "model/stl",
    buffer: Buffer.from(cubeStl("cube", 20)),
  });
  await objectCount(page);
}

async function openFileMenu(page: Page): Promise<void> {
  await page
    .getByRole("menuitem", { name: en["menu.file"], exact: true })
    .click();
}

/** Clicks an item of the File menu */
async function fileMenu(page: Page, key: keyof typeof en): Promise<void> {
  await openFileMenu(page);
  await page.getByRole("menuitem", { name: en[key] }).click();
  await expect(page.getByRole("menu")).toHaveCount(0);
}

test("without File System Access: Save As and Save download, Open reads the file chosen", async ({
  page,
}, testInfo) => {
  const errors = consoleErrors(page);
  await withoutFileSystemAccess(page);
  await openSite(page);
  await importCube(page);

  let download = page.waitForEvent("download");
  await fileMenu(page, "project.saveAs");
  const saved = await download;
  const name = saved.suggestedFilename();
  expect(name).toMatch(/\.wyproj$/);
  const projectFile = testInfo.outputPath(name);
  await saved.saveAs(projectFile);
  expect(fs.statSync(projectFile).size).toBeGreaterThan(0);
  await expect(page).toHaveTitle(`${name.slice(0, -7)} — SlicyWeb`);

  // The notice of the first save (Q11 A): Don't show again, OK
  const notice = page.locator("[data-download-notice]");
  await expect(notice).toContainText(en["project.downloadNotice.text"]);
  await notice.getByLabel(en["project.downloadNotice.hide"]).check();
  await notice
    .getByRole("button", { name: en["project.downloadNotice.ok"] })
    .click();
  await expect(notice).toHaveCount(0);
  expect(
    await page.evaluate(() => localStorage.getItem("slicyweb.downloadNotice")),
  ).toBe("hidden");

  // Save: downloaded again, with the same name, no notice
  download = page.waitForEvent("download");
  await page.keyboard.press("Control+s");
  expect((await download).suggestedFilename()).toBe(name);
  await expect(page.getByText(en["project.status.saved"])).toBeVisible();
  await expect(notice).toHaveCount(0);

  // No Recent Projects, no Exit, no Ctrl+N
  await openFileMenu(page);
  const menu = page.getByRole("menu");
  await expect(
    menu.getByRole("menuitem", { name: en["project.open"] }),
  ).toBeVisible();
  await expect(page.locator("[data-recent-projects]")).toHaveCount(0);
  await expect(
    menu.getByRole("menuitem", { name: en["app.exit"] }),
  ).toHaveCount(0);
  await expect(
    menu.getByRole("menuitem", { name: en["project.new"] }),
  ).not.toContainText("Ctrl+N");
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);

  await fileMenu(page, "project.new");
  await expect(page).toHaveTitle(`${UNTITLED} — SlicyWeb`);

  // Open: the file dialog of the browser
  const chooser = page.waitForEvent("filechooser");
  await fileMenu(page, "project.open");
  await (await chooser).setFiles(projectFile);
  await objectCount(page);
  await expect(page).toHaveTitle(`${name.slice(0, -7)} — SlicyWeb`);

  expect(errors).toEqual([]);
});

test("with File System Access: Save As writes the file chosen, Recent Projects opens it after a reload", async ({
  page,
}) => {
  const errors = consoleErrors(page);
  await pickersOfPrivateStorage(page);
  await openSite(page);
  await importCube(page);

  await fileMenu(page, "project.saveAs");
  await expect(page).toHaveTitle("Mon cube — SlicyWeb");
  // The file is where the user chose: no notice
  await expect(page.locator("[data-download-notice]")).toHaveCount(0);
  const first = await storedSize(page);
  expect(first).toBeGreaterThan(0);

  // Save: the same file, without a window
  await page.evaluate(async () => {
    const directory = await navigator.storage.getDirectory();
    const writable = await (
      await directory.getFileHandle("Mon cube.wyproj")
    ).createWritable();
    await writable.truncate(0);
    await writable.close();
  });
  await page.keyboard.press("Control+s");
  // Written again (with the analysis when it ended after the first save)
  await expect.poll(() => storedSize(page)).toBeGreaterThanOrEqual(first);

  // After a reload: Recent Projects, by its name only
  await page.reload();
  await expect(page.getByRole("menubar")).toBeVisible();
  await openFileMenu(page);
  await page.locator("[data-recent-projects]").click();
  const recent = page.getByRole("menuitem", { name: "Mon cube", exact: true });
  await expect(recent).not.toHaveAttribute("title");
  await recent.click();
  await objectCount(page);
  await expect(page).toHaveTitle("Mon cube — SlicyWeb");

  expect(errors).toEqual([]);
});

test("export: the files are downloaded, no folder to show", async ({
  page,
}) => {
  const errors = consoleErrors(page);
  await openSite(page);
  await importCube(page);
  await openTab(page, "printer");
  await page.getByLabel(en["printer.selector"]).selectOption("creality_k1");
  await page
    .getByLabel(en["filament.selector"])
    .selectOption("bambu_pla_basic");

  const names: string[] = [];
  page.on("download", (download) => names.push(download.suggestedFilename()));

  await page.keyboard.press("Control+e");
  const dialog = page.locator("[data-export-window]");
  await expect(dialog).toBeVisible();
  await dialog.locator("[data-export-confirm]").click();

  const report = dialog.locator("[data-export-report]");
  await expect(report).toBeVisible();
  await expect(report.locator("[data-export-downloaded]")).toHaveText(
    en["export.downloaded"],
  );
  await expect(report.locator("[data-export-folder]")).toHaveCount(0);
  await expect(
    report.getByRole("button", { name: en["export.showInFolder"] }),
  ).toHaveCount(0);
  await expect
    .poll(() => [...names].sort())
    // Lot 181 (decision 187, Q21 A): no process profile
    .toEqual(["cube - filament.json", "cube.3mf"]);

  expect(errors).toEqual([]);
});

test("closing with changes: the question of the browser only; the copy of the automatic save in the next tab", async ({
  context,
}) => {
  const first = await context.newPage();
  const firstErrors = consoleErrors(first);
  const questions: string[] = [];
  first.on("dialog", (dialog) => {
    questions.push(dialog.type());
    void dialog.accept();
  });
  await openSite(first);
  await importCube(first);

  // Use here in a second tab: the copy written, the first tab reloads
  // without question
  const second = await context.newPage();
  await second.goto("./");
  await second
    .getByRole("button", { name: en["web.otherTab.useHere"] })
    .click();
  await expect(
    first.getByRole("heading", { name: en["web.otherTab.title"] }),
  ).toBeVisible();
  expect(questions).toEqual([]);

  // The copy of the automatic save is offered (Q17 A)
  const recovery = second.locator("[data-recovery]");
  await expect(recovery).toBeVisible();
  await recovery
    .getByRole("button", { name: en["project.recovery.restore"] })
    .click();
  await objectCount(second);

  // Closing the tab: the question of the browser, not that of SlicyWeb
  const asked = new Promise<string>((resolve) => {
    second.once("dialog", (dialog) => {
      resolve(dialog.type());
      void dialog.dismiss();
    });
  });
  await second.close({ runBeforeUnload: true });
  expect(await asked).toBe("beforeunload");
  await expect(second.locator("[data-unsaved-changes]")).toHaveCount(0);

  expect(firstErrors).toEqual([]);
});

test("two filaments on the site (lot 190, Q37 A): right click > Filament > 2, export to Cura with the extruder", async ({
  page,
}) => {
  const errors = consoleErrors(page);
  await openSite(page);
  await importCube(page);
  await openTab(page, "printer");
  await page.getByLabel(en["printer.selector"]).selectOption("ultimaker_s5");
  await page.getByLabel(en["material.selector"]).selectOption("pla");
  await page.locator("[data-slot-add]").click();
  await expect(page.locator("[data-filament-slot]")).toHaveCount(2);

  await page
    .getByRole("list", { name: en["objects.title"] })
    .locator("[data-object-row]")
    .first()
    .click({ button: "right" });
  await page.locator('[data-context-submenu="filament"]').click();
  await page.locator('[data-context-menu="filament"] [data-filament-choice="2"]').click();
  await openTab(page, "object");
  await expect(page.locator("[data-object-filament-select]")).toHaveValue("2");

  const models: string[] = [];
  page.on("download", async (download) => {
    if (download.suggestedFilename().endsWith(".3mf")) {
      const file = await download.path();
      models.push(
        strFromU8(unzipSync(fs.readFileSync(file))["3D/3dmodel.model"]),
      );
    }
  });

  await page.keyboard.press("Control+e");
  const dialog = page.locator("[data-export-window]");
  await expect(dialog).toBeVisible();
  await dialog.locator('[data-export-slicer="cura"]').check();
  await expect(dialog.locator("[data-export-confirm]")).toBeEnabled();
  await dialog.locator("[data-export-confirm]").click();
  await expect(dialog.locator("[data-export-report]")).toBeVisible();
  await expect.poll(() => models.length).toBe(1);
  expect(models[0]).toMatch(/cura:extruder_nr" preserve="true" type="xs:string">1</);

  expect(errors).toEqual([]);
});
