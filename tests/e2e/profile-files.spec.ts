/**
 * SlicyWeb
 * Profile Files End-To-End Tests
 *
 * Phase 15, subject 3, lot 131 (import and export of profiles; ADR-043;
 * decision 142 of Noam, answers to lot 130, Q1 to Q22 A):
 * - File > Import Profiles… reads a .wyprofiles file (Open dialog of
 *   Windows) and shows each profile: new, or refused with its reason (a
 *   profile of SlicyWeb, Q5 A); "Import" adds the new ones (Q10, Q11 A);
 * - the same file read again: "Already here (same)"; a filament changed
 *   in the file: "Already here (different)", "Replace" takes it (Q11 A);
 * - File > Export Profiles… lists the profiles of the user, all checked;
 *   "Uncheck all" leaves nothing to export; "Export…" writes the file of
 *   the Save dialog of Windows, with ".wyprofiles" added (Q7 A);
 * - Filament > Import Filament opens the same window (Q9 A).
 *
 * The Windows dialogs are replaced by the answer of the test. The
 * profiles of this test are test data, not real products.
 *
 * Based on:
 * - GUI_SPEC.md 2.7.0 (Export Profiles Window, Import Profiles Window)
 * - IMPORT_EXPORT_SPEC.md 3.9.0 (Profile Files)
 * - TEST_PLAN.md (End-To-End Testing; lot 131)
 */

import fs from "node:fs";
import path from "node:path";

import type { ElectronApplication, Page } from "@playwright/test";

import en from "../../public/locales/en.json";

import { expect, test } from "./fixtures";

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

/** Clicks an item of a menu of the menu bar */
async function menu(window: Page, title: string, item: string): Promise<void> {
  await window
    .getByRole("menubar")
    .getByRole("menuitem", { name: title })
    .click();
  await window.getByRole("menuitem", { name: item }).click();
}

const filament = {
  id: "user_e2e_red",
  brand: "Home",
  name: "Basic",
  material: "PLA",
  color: "Red",
  diameter: 1.75,
  density: 1.24,
  pricePerKg: 20,
  temperature: { minNozzle: 190, maxNozzle: 230, minBed: null, maxBed: 60 },
  manufacturerSettings: {
    retractionDistance: null,
    retractionSpeed: null,
    fanSpeed: 100,
    nozzleTemperature: 210,
    bedTemperature: null,
  },
  recommendedProfile: {},
};

const preset = {
  id: "user_e2e_fast",
  name: "Fast E2E",
  basePreset: "draft",
  family: "PLA",
  values: { infillDensity: 15 },
};

function envelope<T extends { id: string }>(
  type: string,
  data: T,
  source = "Local Custom",
): Record<string, unknown> {
  return { id: data.id, type, version: "1.0.0", source, data, validated: false };
}

/** A profile file: a filament, a preset, and a profile of SlicyWeb */
function profileFile(pricePerKg: number): string {
  return JSON.stringify({
    format: "SlicyWeb Profiles",
    formatVersion: "1.0.0",
    applicationVersion: "1.0.0",
    createdAt: "2026-12-03T10:00:00.000Z",
    profiles: [
      envelope("filament", { ...filament, pricePerKg }),
      envelope("preset", preset),
      envelope("filament", { ...filament, id: "prusament_pla" }, "Official"),
    ],
  });
}

function statuses(dialog: ReturnType<Page["getByRole"]>) {
  return dialog.locator("[data-import-entry]");
}

test("imports profiles, finds them again, replaces one, exports them", async ({
  started,
  files,
}) => {
  const { app, window } = started;
  const first = files("Mine.wyprofiles", profileFile(20));
  const importDialog = window.getByRole("dialog", {
    name: en["profileFile.importTitle"],
  });

  // File > Import Profiles…: two new, one refused (SlicyWeb)
  await answerOpen(app, first);
  await menu(window, en["menu.file"], en["profileFile.importMenu"]);
  await expect(importDialog.locator("[data-profile-import-file]")).toHaveText(
    "Mine.wyprofiles",
  );
  await expect(statuses(importDialog)).toHaveCount(3);
  await expect(
    statuses(importDialog).evaluateAll((items) =>
      items.map((item) => item.getAttribute("data-import-status")),
    ),
  ).resolves.toEqual(["new", "refused", "new"]);
  await expect(importDialog).toContainText(en["profileFile.refused.official"]);
  await importDialog.locator("[data-profile-import-confirm]").click();
  await expect(importDialog.locator("[data-profile-import-done]")).toHaveText(
    en["profileFile.imported"]
      .replace("{added}", "2")
      .replace("{replaced}", "0")
      .replace("{skipped}", "1"),
  );
  await importDialog
    .getByRole("button", { name: en["action.close"] })
    .first()
    .click();
  await expect(importDialog).toBeHidden();

  // The filament is in the list of the filaments
  await expect(
    window.getByLabel(en["filament.selector"]).locator('option[value="user_e2e_red"]'),
  ).toHaveCount(1);

  // Filament > Import Filament: the same file, already here
  await answerOpen(app, first);
  await menu(window, en["menu.filament"], en["filament.import"]);
  await expect(
    importDialog.locator('[data-import-status="identical"]'),
  ).toHaveCount(2);
  await expect(importDialog.locator("[data-profile-import-confirm]")).toBeDisabled();
  await window.keyboard.press("Escape");
  await expect(importDialog).toBeHidden();

  // The price changed in the file: different, Replace
  const second = files("Price.wyprofiles", profileFile(30));
  await answerOpen(app, second);
  await menu(window, en["menu.file"], en["profileFile.importMenu"]);
  const different = importDialog.locator('[data-import-status="different"]');
  await expect(different).toHaveCount(1);
  await different.locator("select").selectOption("replace");
  await importDialog.locator("[data-profile-import-confirm]").click();
  await expect(importDialog.locator("[data-profile-import-done]")).toHaveText(
    en["profileFile.imported"]
      .replace("{added}", "0")
      .replace("{replaced}", "1")
      .replace("{skipped}", "2"),
  );
  await window.keyboard.press("Escape");

  // File > Export Profiles…: the two profiles of the user, all checked
  const exportDialog = window.getByRole("dialog", {
    name: en["profileFile.exportTitle"],
  });
  await menu(window, en["menu.file"], en["profileFile.exportMenu"]);
  const boxes = exportDialog.locator("[data-export-profile]");
  await expect(boxes).toHaveCount(2);
  await expect(exportDialog.locator("[data-profile-export-count]")).toHaveText(
    en["profileFile.chosenCount"].replace("{count}", "2"),
  );
  await exportDialog
    .getByRole("button", { name: en["profileFile.uncheckAll"] })
    .click();
  await expect(
    exportDialog.locator("[data-profile-export-confirm]"),
  ).toBeDisabled();
  await exportDialog
    .getByRole("button", { name: en["profileFile.checkAll"], exact: true })
    .click();
  await expect(exportDialog).toContainText(en["profileFile.personalData"]);

  const target = path.join(path.dirname(first), "Exported");
  await answerSave(app, target);
  await exportDialog.locator("[data-profile-export-confirm]").click();
  await expect(exportDialog.locator("[data-profile-export-done]")).toContainText(
    "Exported.wyprofiles",
  );

  const written = JSON.parse(
    fs.readFileSync(`${target}.wyprofiles`, "utf8"),
  ) as { profiles: { id: string; source: string; data: { pricePerKg?: number } }[] };
  expect(written.profiles.map((item) => [item.id, item.source])).toEqual([
    ["user_e2e_red", "Local Custom"],
    ["user_e2e_fast", "Local Custom"],
  ]);
  expect(written.profiles[0]?.data.pricePerKg).toBe(30);
  expect(started.errors).toEqual([]);
});
