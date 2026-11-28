/**
 * SlicyWeb
 * Preferences End-To-End Tests
 *
 * The Preferences window in the built application (lot 114, ADR-039;
 * decision 123 of Noam, Q1 to Q12 A):
 * - Edit > Preferences and Ctrl+, open it; four pages in order (General,
 *   Plate, Costs, Project); it opens again on the last page seen; Close
 *   and Escape close it; the Costs section is no longer in the Printer
 *   tab; in Hebrew, the pages are on the right; the unit of each field
 *   right after its label, at its left in Hebrew (lot 114 v2);
 * - Space between objects: a value refused shows its error, Escape in the
 *   field gives the saved value back without closing the window; Ctrl+D
 *   puts the copy the space chosen from the object; the space is kept in
 *   settings.json for the next start;
 * - the settings of the start (last printer, last material and filament)
 *   and of the automatic save are saved at once; the interval in whole
 *   minutes, greyed while the automatic save is off; the language changes
 *   the whole interface; the last printer is not chosen again at the next
 *   start when its setting is off.
 *
 * Based on:
 * - TEST_PLAN.md (End-To-End Testing; lot 114)
 * - GUI_SPEC.md (Preferences Window, Edit Menu, Keyboard Shortcuts)
 * - USER_SETTINGS_SPEC.md (2.5.0)
 */

import type { Locator, Page } from "@playwright/test";

import en from "../../public/locales/en.json";
import fr from "../../public/locales/fr.json";
import he from "../../public/locales/he.json";

import {
  closeApp,
  closePreferences,
  cubeStl,
  expect,
  importFiles,
  objectRows,
  openPreferences,
  openTab,
  test,
  transformField,
  unitPlacement,
} from "./fixtures";

interface Response {
  data: { settings: Record<string, unknown> };
}

function preferencesWindow(window: Page) {
  return window.locator("[data-preferences]");
}

/**
 * The unit of each field of the pages Plate, Project and Costs, right
 * after its label (request of Noam, 2026-11-28, lot 114 v2). No printer
 * and no filament are chosen: one field with a unit on each page.
 */
async function checkUnits(dialog: Locator): Promise<void> {
  for (const name of ["plate", "project", "costs"]) {
    const button = dialog.locator(`[data-preferences-page="${name}"]`);
    await button.click();
    await expect(button).toHaveAttribute("aria-current", "page");
    expect(await unitPlacement(dialog), name).toEqual({
      measured: 1,
      wrong: [],
    });
  }
}

async function settingsOf(page: Page): Promise<Record<string, unknown>> {
  const response = (await page.evaluate(() =>
    window.slicyWeb.invoke("settings:get"),
  )) as Response;

  return response.data.settings;
}

test("opens by Edit > Preferences and Ctrl+, on the last page seen", async ({
  window,
  started,
}) => {
  // The Costs section is no longer in the Printer tab (Q7 A)
  await openTab(window, "printer");
  await expect(
    window.getByRole("heading", { name: en["cost.title"] }),
  ).toHaveCount(0);

  await window.getByRole("menuitem", { name: en["menu.edit"] }).click();
  const item = window.getByRole("menuitem", {
    name: new RegExp(`^${en["edit.preferences"]}`),
  });
  await expect(item).toContainText("Ctrl+,");
  await item.click();

  const dialog = preferencesWindow(window);
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("heading", { name: en["preferences.title"] }),
  ).toBeVisible();
  await expect(dialog.locator("[data-preferences-page]")).toHaveText([
    en["preferences.page.general"],
    en["preferences.page.plate"],
    en["cost.title"],
    en["preferences.page.project"],
  ]);
  await expect(
    dialog.locator('[data-preferences-page="general"]'),
  ).toHaveAttribute("aria-current", "page");

  // Project page, then Close: Ctrl+, opens it again on Project
  await dialog.locator('[data-preferences-page="project"]').click();
  await closePreferences(window);
  await window.keyboard.press("Control+Comma");
  await expect(dialog).toBeVisible();
  await expect(
    dialog.locator('[data-preferences-page="project"]'),
  ).toHaveAttribute("aria-current", "page");

  // Escape closes it
  await window.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  // English: the unit right after the label of each field, at its right
  await checkUnits(await openPreferences(window, "general"));
  await window.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  // Hebrew, chosen in the General page: the pages on the right
  const general = await openPreferences(window, "general");
  await general.getByLabel(en["language.title"]).selectOption("he");
  await expect(
    general.getByRole("heading", { name: he["preferences.title"] }),
  ).toBeVisible();
  const pages = await general.getByRole("navigation").boundingBox();
  const page = await general
    .getByRole("region", { name: he["preferences.page.general"] })
    .boundingBox();
  expect(pages!.x).toBeGreaterThan(page!.x);

  // Hebrew: the unit right after the label, at its left
  await checkUnits(general);

  expect(started.errors).toEqual([]);
});

test("Space between objects: refused values, Ctrl+D uses it, kept for the next start", async ({
  window,
  files,
  started,
  launch,
}) => {
  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await window.getByLabel(en["printer.selector"]).selectOption("prusa_mk4s");

  const dialog = await openPreferences(window, "plate");
  const gap = dialog.getByLabel(en["preferences.objectGap"]);
  await expect(gap).toHaveValue("10");
  await expect(dialog).toContainText(en["preferences.objectGapHelp"]);

  // Refused: its error, not kept; Escape gives 10 back, the window stays
  for (const value of ["60", "-1", "", "abc"]) {
    await gap.fill(value);
    await gap.press("Enter");
    await expect(dialog.getByRole("alert")).toHaveText(
      en["preferences.error.objectGap"],
    );
  }
  await gap.press("Escape");
  await expect(gap).toHaveValue("10");
  await expect(dialog).toBeVisible();
  expect(await settingsOf(window)).toMatchObject({
    layout: { objectGap: 10 },
  });

  // 25,5 (comma accepted) is kept at once
  await gap.fill("25,5");
  await gap.press("Enter");
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect(gap).toHaveValue("25.5");
  await expect
    .poll(async () => settingsOf(window))
    .toMatchObject({ layout: { objectGap: 25.5 } });
  await closePreferences(window);

  // Ctrl+D: the copy 25.5 mm to the right of the cube of 20 mm
  await openTab(window, "object");
  await expect(transformField(window, "position", "x")).toHaveValue("0");
  await window.getByRole("heading", { name: en["transform.title"] }).click();
  await window.keyboard.press("ControlOrMeta+d");
  await expect(objectRows(window)).toHaveText(["cube (1)", "cube (2)"]);
  await expect(transformField(window, "position", "x")).toHaveValue("45.5");
  expect(started.errors).toEqual([]);

  // Kept for the next start
  await closeApp(started.app);
  const again = await launch();
  const reopened = await openPreferences(again.window, "plate");
  await expect(reopened.getByLabel(en["preferences.objectGap"])).toHaveValue(
    "25.5",
  );
  expect(again.errors).toEqual([]);
});

test("saves the settings of the start and of the automatic save at once", async ({
  window,
  started,
  launch,
}) => {
  await window.getByLabel(en["printer.selector"]).selectOption("prusa_mk4s");

  const general = await openPreferences(window, "general");
  const lastPrinter = general.getByLabel(en["preferences.autoloadLastPrinter"]);
  const lastMaterial = general.getByLabel(
    en["preferences.autoloadLastMaterial"],
  );
  await expect(lastPrinter).toBeChecked();
  await expect(lastMaterial).toBeChecked();
  await lastPrinter.uncheck();
  await lastMaterial.uncheck();
  await expect
    .poll(async () => settingsOf(window))
    .toMatchObject({
      printer: { defaultPrinter: "prusa_mk4s", autoloadLastPrinter: false },
      material: { autoloadLastMaterial: false },
    });

  // Project page: 5 min by default; whole minutes, 1 to 60
  await general.locator('[data-preferences-page="project"]').click();
  const autoSave = general.getByLabel(en["preferences.autoSave"]);
  const interval = general.getByLabel(en["preferences.autoSaveInterval"]);
  await expect(autoSave).toBeChecked();
  await expect(interval).toHaveValue("5");
  for (const value of ["0", "61", "1.5"]) {
    await interval.fill(value);
    await interval.press("Enter");
    await expect(general.getByRole("alert")).toHaveText(
      en["preferences.error.autoSaveInterval"],
    );
  }
  await interval.fill("2");
  await interval.press("Enter");
  await expect(general.getByRole("alert")).toHaveCount(0);
  await expect
    .poll(async () => settingsOf(window))
    .toMatchObject({ project: { autoSave: true, autoSaveInterval: 120 } });

  // Off: the interval greyed, kept
  await autoSave.uncheck();
  await expect(interval).toBeDisabled();
  await expect
    .poll(async () => settingsOf(window))
    .toMatchObject({ project: { autoSave: false, autoSaveInterval: 120 } });

  // The language of the General page changes the whole interface
  await general.locator('[data-preferences-page="general"]').click();
  await general.getByLabel(en["language.title"]).selectOption("fr");
  await expect(
    general.getByRole("heading", { name: fr["preferences.title"] }),
  ).toBeVisible();
  await closePreferences(window);
  await expect(
    window.getByRole("menubar").getByRole("menuitem").first(),
  ).toHaveText(fr["menu.file"]);
  expect(started.errors).toEqual([]);

  // Next start: the last printer is not chosen again
  await closeApp(started.app);
  const again = await launch();
  await expect(again.window.getByLabel(fr["printer.selector"])).toHaveValue("");
  expect(again.errors).toEqual([]);
});
