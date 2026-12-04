/**
 * SlicyWeb
 * Sunk Object End-To-End Tests
 *
 * Lot 139 (ADR-045, decision 148 of Noam, Q3 to Q19 A): Position Z of one
 * object can go down only; the object is sunk under the plate and the
 * line "Sunk by N mm" is shown; a value above "on the plate" puts it on
 * the plate, at least 0.1 mm stays above; several objects: Position Z is
 * greyed out; one action of the history; the project keeps the height;
 * the export to OrcaSlicer writes only the part above the plate and the
 * report gives the depth cut.
 *
 * The Windows dialogs of the main process are replaced by test functions.
 *
 * Based on:
 * - GUI_SPEC.md (Transform Section)
 * - SLICER_EXPORT_SPEC.md (Sunk Objects)
 * - TEST_PLAN.md (End-To-End Testing)
 */

import fs from "node:fs";

import type { ElectronApplication, Page } from "@playwright/test";
import { strFromU8, unzipSync } from "fflate";

import en from "../../public/locales/en.json";

import {
  cubeStl,
  expect,
  expectObjectCount,
  importFiles,
  objectRows,
  openTab,
  test,
  transformField,
} from "./fixtures";

/** The next Save dialog answers this file */
async function answerSave(app: ElectronApplication, file: string): Promise<void> {
  await app.evaluate(({ dialog }, filePath) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath });
  }, file);
}

/** The next Open dialog answers this file */
async function answerOpen(app: ElectronApplication, file: string): Promise<void> {
  await app.evaluate(({ dialog }, filePath) => {
    dialog.showOpenDialog = async () => ({
      canceled: false,
      filePaths: [filePath],
    });
  }, file);
}

/** Clicks an item of the File menu */
async function fileMenu(window: Page, key: keyof typeof en): Promise<void> {
  await window.getByRole("menuitem", { name: en["menu.file"], exact: true }).click();
  await window.getByRole("menuitem", { name: en[key] }).click();
  // The menu is closed (a shortcut is not read inside an open menu)
  await expect(window.getByRole("menu")).toHaveCount(0);
}

/** Types Position Z and applies it */
async function typeZ(window: Page, value: string): Promise<void> {
  const field = transformField(window, "position", "z");
  await field.fill(value);
  await field.press("Enter");
}

function sunkLine(window: Page) {
  return window.locator("[data-transform-sunk]");
}

test("Position Z sinks one object, inside the limits, one action of the history", async ({
  window,
  files,
  started,
}) => {
  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await openTab(window, "object");
  const z = transformField(window, "position", "z");
  await expect(z).toHaveValue("10");
  await expect(z).not.toHaveAttribute("readonly");
  await expect(sunkLine(window)).toHaveCount(0);

  // 4: sunk by 6 mm
  await typeZ(window, "4");
  await expect(z).toHaveValue("4");
  await expect(sunkLine(window)).toHaveText("Sunk by 6 mm");

  // Higher than on the plate: on the plate
  await typeZ(window, "50");
  await expect(z).toHaveValue("10");
  await expect(sunkLine(window)).toHaveCount(0);

  // Far too low: 0.1 mm stays above the plate
  await typeZ(window, "-100");
  await expect(z).toHaveValue("-9.9");
  await expect(sunkLine(window)).toHaveText("Sunk by 19.9 mm");

  // Undo: back on the plate
  await window
    .getByRole("toolbar", { name: en["toolbar.title"] })
    .getByRole("button", { name: en["toolbar.undo"] })
    .click();
  await expect(z).toHaveValue("10");
  await expect(sunkLine(window)).toHaveCount(0);

  // Several objects: Position Z greyed out
  await importFiles(window, [files("cube2.stl", cubeStl("cube2", 10))]);
  await expectObjectCount(window, 2);
  await objectRows(window).first().click();
  await objectRows(window).nth(1).click({ modifiers: ["Shift"] });
  await expect(z).toHaveAttribute("readonly");

  expect(started.errors).toEqual([]);
});

test("the project keeps a sunk object", async ({ started, files }) => {
  const { app, window, errors } = started;
  const projectFile = files("projets/Enfonce.wyproj", "");
  fs.rmSync(projectFile);

  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await openTab(window, "object");
  await typeZ(window, "4");
  await expect(sunkLine(window)).toHaveText("Sunk by 6 mm");

  await answerSave(app, projectFile);
  await fileMenu(window, "project.saveAs");
  await expect(window).toHaveTitle("Enfonce — SlicyWeb");

  await fileMenu(window, "project.new");
  await expectObjectCount(window, 0);

  await answerOpen(app, projectFile);
  await window.keyboard.press("Control+o");
  await expectObjectCount(window, 1);
  await objectRows(window).first().click();
  await openTab(window, "object");
  await expect(transformField(window, "position", "z")).toHaveValue("4");
  await expect(sunkLine(window)).toHaveText("Sunk by 6 mm");

  expect(errors).toEqual([]);
});

test("the export writes only the part above the plate and gives the depth cut", async ({
  started,
  files,
}) => {
  const { app, window, errors } = started;
  const target = files("export/Sunk.3mf", "");
  fs.rmSync(target);

  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await expectObjectCount(window, 1);
  await openTab(window, "object");
  await typeZ(window, "4");
  await expect(sunkLine(window)).toHaveText("Sunk by 6 mm");

  await openTab(window, "printer");
  await window.getByLabel(en["printer.selector"]).selectOption("creality_k1");
  await window
    .getByLabel(en["filament.selector"])
    .selectOption("bambu_pla_basic");

  await window.keyboard.press("Control+e");
  const dialog = window.locator("[data-export-window]");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-export-slicer="orcaslicer"]')).toBeChecked();

  await answerSave(app, target);
  await dialog.locator("[data-export-confirm]").click();

  const report = dialog.locator("[data-export-report]");
  await expect(report).toBeVisible();
  await expect(report.locator("[data-export-cut]")).toContainText(
    "cut 6 mm from its bottom",
  );

  // The 3MF read back: the vertices placed from Z = 0 to Z = 14
  const model = strFromU8(unzipSync(fs.readFileSync(target))["3D/3dmodel.model"]);
  const item = /<item [^>]*transform="([^"]+)"/.exec(model)![1].split(" ");
  const zs = [...model.matchAll(/<vertex x="[^"]+" y="[^"]+" z="([^"]+)"/g)].map(
    (match) => Number(match[1]) + Number(item[11]),
  );

  expect(Math.min(...zs)).toBeCloseTo(0, 3);
  expect(Math.max(...zs)).toBeCloseTo(14, 3);

  expect(errors).toEqual([]);
});
