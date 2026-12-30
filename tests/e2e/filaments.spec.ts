/**
 * SlicyWeb
 * Filaments Of Each Object End-To-End Tests
 *
 * Phase 20, subject 2, lot 190 (ADR-050; decision 199 of Noam, answers to
 * lot 188): the filaments of the project (Printer tab), the filament of
 * each object and part (Object tab, right click), and their export.
 * - Q7 A: "Add a filament" greyed, with the reason, on a printer of one
 *   filament; up to the filaments of the printer otherwise.
 * - Q17 A: right click > Filament > 2; one action of the history.
 * - Q20 A: a 3MF file with parts keeps its parts and their filaments.
 * - Q27 A, Q36 A: OrcaSlicer, one filament profile per slot; Cura, the
 *   extruder of each object on a printer with two heads.
 *
 * Based on:
 * - GUI_SPEC.md (Filaments Of The Project, Filament Of The Object)
 * - TEST_PLAN.md (End-To-End Testing; lot 190)
 */

import fs from "node:fs";

import type { ElectronApplication } from "@playwright/test";
import { strFromU8, unzipSync } from "fflate";

import en from "../../public/locales/en.json";
import { partsThreeMf } from "../helpers/parts3mf";

import {
  cubeStl,
  expect,
  expectObjectCount,
  importFiles,
  objectRows,
  openTab,
  test,
} from "./fixtures";

/** The next Save dialog answers this file */
async function answerSave(app: ElectronApplication, file: string): Promise<void> {
  await app.evaluate(({ dialog }, filePath) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath });
  }, file);
}

function unzip(file: string): Record<string, string> {
  return Object.fromEntries(
    Object.entries(unzipSync(fs.readFileSync(file))).map(([name, data]) => [name, strFromU8(data)]),
  );
}

test("a printer of one filament: Add a filament is greyed, with the reason", async ({ started }) => {
  const { window } = started;

  await openTab(window, "printer");
  await expect(window.locator('[data-slot-add-reason="noPrinter"]')).toHaveText(
    en["filamentSlots.addBlocked.noPrinter"],
  );
  await window.getByLabel(en["printer.selector"]).selectOption("creality_k1");
  await expect(window.locator("[data-slot-add]")).toBeDisabled();
  await expect(window.locator('[data-slot-add-reason="single"]')).toHaveText(
    en["filamentSlots.addBlocked.single"],
  );
  await expect(window.locator("[data-filament-slot]")).toHaveCount(1);
});

test("two filaments on a printer with two heads: right click > Filament > 2, Undo, export to Cura", async ({
  started,
  files,
}) => {
  const { app, window, errors } = started;
  const target = files("export/Two.3mf", "");

  fs.rmSync(target);
  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await expectObjectCount(window, 1);
  await openTab(window, "printer");
  await window.getByLabel(en["printer.selector"]).selectOption("ultimaker_s5");
  await window.getByLabel(en["material.selector"]).selectOption("pla");

  // Q7 A: two heads, two filaments at most
  await window.locator("[data-slot-add]").click();
  await expect(window.locator("[data-filament-slot]")).toHaveCount(2);
  await expect(window.locator('[data-slot-add-reason="full"]')).toBeVisible();
  await expect(window.locator('[data-filament-slot="2"] [data-slot-color]')).toHaveValue("#2e7dd7");

  // Q17 A: right click > Filament > 2
  const row = objectRows(window).first();

  await row.locator("[data-object-row]").click({ button: "right" });
  await window.locator('[data-context-submenu="filament"]').click();
  await window.locator('[data-context-menu="filament"] [data-filament-choice="2"]').click();
  await expect(row.locator('[data-slot-dot="#2E7DD7"]')).toHaveCount(1);

  await openTab(window, "object");
  await expect(window.locator("[data-object-filament-select]")).toHaveValue("2");

  // One action of the history
  await window.keyboard.press("Control+z");
  await expect(window.locator("[data-object-filament-select]")).toHaveValue("1");
  await window.keyboard.press("Control+y");
  await expect(window.locator("[data-object-filament-select]")).toHaveValue("2");

  // Cura: the extruder of the object (from 0)
  await window.keyboard.press("Control+e");
  const dialog = window.locator("[data-export-window]");

  await expect(dialog).toBeVisible();
  await dialog.locator('[data-export-slicer="cura"]').check();
  await expect(dialog.locator("[data-export-confirm]")).toBeEnabled();
  await answerSave(app, target);
  await dialog.locator("[data-export-confirm]").click();
  await expect(dialog.locator("[data-export-report]")).toBeVisible();
  await expect(dialog.locator("[data-export-steps] li")).toContainText([
    en["export.step.curaSlot"]
      .replace("{number}", "2")
      .replace("{material}", "PLA")
      .replace("{color}", en["filamentSlots.color.blue"]),
  ]);
  expect(unzip(target)["3D/3dmodel.model"]).toMatch(
    /cura:extruder_nr" preserve="true" type="xs:string">1</,
  );
  expect(errors).toEqual([]);
});

test("a 3MF file with parts: its parts and filaments kept, exported to OrcaSlicer", async ({
  started,
  files,
}) => {
  const { app, window, errors } = started;
  const target = files("export/Robot.3mf", "");

  fs.rmSync(target);
  await openTab(window, "printer");
  await window.getByLabel(en["printer.selector"]).selectOption("bambu_h2d");
  await window.getByLabel(en["material.selector"]).selectOption("pla");
  await importFiles(window, [
    files(
      "robot.3mf",
      partsThreeMf("Robot", [
        { name: "Body", size: 20, z: 0, extruder: 1 },
        { name: "Head", size: 10, z: 20, extruder: 2 },
      ]),
    ),
  ]);
  await expectObjectCount(window, 1);

  // Q20 A: one object, two parts, two slots
  await expect(window.locator("[data-filament-slot]")).toHaveCount(2);
  await openTab(window, "object");
  await expect(window.locator("[data-object-part]")).toHaveCount(2);
  await expect(window.locator('[data-object-part="2"]')).toContainText("Head");
  await expect(window.locator('[data-object-part="2"] [data-object-part-select]')).toHaveValue("2");
  // The parts under the object in the Object Panel, with their colors
  await expect(objectRows(window)).toHaveCount(1);
  await expect(window.locator("[data-object-part-row]")).toHaveCount(2);
  await expect(window.locator('[data-object-part-row="2"] [data-slot-dot="#2E7DD7"]')).toHaveCount(1);

  await window.keyboard.press("Control+e");
  const dialog = window.locator("[data-export-window]");

  await expect(dialog).toBeVisible();
  await dialog.locator('[data-export-slicer="orcaslicer"]').check();
  await expect(dialog.locator("[data-export-confirm]")).toBeEnabled();
  await answerSave(app, target);
  await dialog.locator("[data-export-confirm]").click();

  const report = dialog.locator("[data-export-report]");

  await expect(report.locator("[data-export-file]")).toHaveText([
    "Robot.3mf",
    "Robot - filament 1.json",
    "Robot - filament 2.json",
  ]);

  const config = unzip(target)["Metadata/model_settings.config"];

  expect(config).toMatch(/<part id="\d+" subtype="normal_part">\s*<metadata key="name" value="Head"\/>\s*<metadata key="extruder" value="2"\/>/);
  expect(errors).toEqual([]);
});
