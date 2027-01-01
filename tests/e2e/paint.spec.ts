/**
 * SlicyWeb
 * Painted Colors End-To-End Test
 *
 * Phase 20, subject 3 (lot 191, ADR-050; decision 199 of Noam, Q19 A to
 * Q24 A; decision 202): a 3MF file of OrcaSlicer with painted triangles:
 * - its filaments become the slots of the project, with their colors;
 * - the painted triangles are drawn in the color of their slot when the
 *   object is not selected;
 * - the export to OrcaSlicer writes the painted text of each triangle, and
 *   the steps open the project before the profile of each slot is chosen.
 *
 * Based on:
 * - IMPORT_EXPORT_SPEC.md (Painted Colors Of A 3MF File)
 * - SLICER_EXPORT_SPEC.md (Painted Colors)
 * - TEST_PLAN.md (Painted Colors, lot 191)
 */

import fs from "node:fs";

import type { ElectronApplication } from "@playwright/test";
import { strFromU8, unzipSync } from "fflate";

import en from "../../public/locales/en.json";
import { paintedThreeMf } from "../helpers/paint3mf";

import { expect, expectObjectCount, importFiles, openTab, test } from "./fixtures";

/** The next Save dialog answers this file */
async function answerSave(app: ElectronApplication, file: string): Promise<void> {
  await app.evaluate(({ dialog }, filePath) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath });
  }, file);
}

test("a painted 3MF file: its filaments, its painted triangles drawn and exported to OrcaSlicer", async ({
  started,
  files,
}) => {
  const { app, window, errors } = started;
  const target = files("export/Painted.3mf", "");

  fs.rmSync(target);
  await openTab(window, "printer");
  await window.getByLabel(en["printer.selector"]).selectOption("bambu_h2d");
  await window.getByLabel(en["material.selector"]).selectOption("pla");
  await importFiles(window, [
    files(
      "painted.3mf",
      paintedThreeMf({
        name: "Painted",
        size: 20,
        // Top in filament 2, front in filament 3
        paint: { 2: "8", 3: "8", 4: "0C", 5: "0C" },
        colors: ["#FFFFFF", "#E53935", "#1E88E5"],
      }),
    ),
  ]);
  await expectObjectCount(window, 1);

  // Q23 A: the filaments of the file, with their colors
  await expect(window.locator("[data-filament-slot]")).toHaveCount(3);
  await expect(window.locator('[data-filament-slot="1"] [data-slot-color]')).toHaveValue("#ffffff");
  await expect(window.locator('[data-filament-slot="2"] [data-slot-color]')).toHaveValue("#e53935");
  await expect(window.locator('[data-filament-slot="3"] [data-slot-color]')).toHaveValue("#1e88e5");

  // Q19 A: drawn when the object is not selected
  const viewport = window.locator("#renderer-container");

  await window.keyboard.press("Escape");
  await expect(viewport).toHaveAttribute("data-painted-triangles", "4");

  await window.keyboard.press("Control+e");
  const dialog = window.locator("[data-export-window]");

  await expect(dialog).toBeVisible();
  await dialog.locator('[data-export-slicer="orcaslicer"]').check();
  await expect(dialog.locator("[data-export-confirm]")).toBeEnabled();
  await answerSave(app, target);
  await dialog.locator("[data-export-confirm]").click();
  await expect(dialog.locator("[data-export-report]")).toBeVisible();

  // Decision 202: the project opened first, then the profile of each slot
  const steps = dialog.locator("[data-export-steps] li");
  const texts = await steps.allTextContents();
  const open = texts.findIndex((text) => text.startsWith("File > Open Project"));
  const slots = texts.findIndex((text) => text.startsWith("Once the project is open"));

  expect(open).toBeGreaterThan(0);
  // Decision 203: the colors are right only after the profiles are chosen
  expect(texts[open + 1]).toBe(en["export.step.slotColors"]);
  expect(slots).toBe(open + 2);
  expect(texts[slots + 4]).toBe(en["export.step.slotWrongProfile"]);

  // Q24 A: the text of each painted triangle
  const model = strFromU8(unzipSync(fs.readFileSync(target))["3D/3dmodel.model"]);

  expect(model.match(/paint_color="8"/g)).toHaveLength(2);
  expect(model.match(/paint_color="0C"/g)).toHaveLength(2);
  expect(errors).toEqual([]);
});
