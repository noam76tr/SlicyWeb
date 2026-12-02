/**
 * SlicyWeb
 * Print Settings End-To-End Tests
 *
 * Phase 15, lot 123 (ADR-041; decision 135 of Noam, answers to lot 122):
 * - the Print Preset list (Automatic and the 11 presets) and the Preset
 *   submenu of the context menu, for several objects (Q4 to Q6 A);
 * - a value of Details changed: Custom (from …), marked, ↺, undo (Q7 to
 *   Q14 A); a nozzle temperature outside the range of the filament is
 *   kept with a warning (addition of Noam to Q9);
 * - the window Optimize Time And Material: proposals, Apply, message
 *   (Q16 to Q25 A).
 *
 * Based on:
 * - GUI_SPEC.md 2.5.0 (Print Preset Section, Values Of The User, Time And
 *   Material Window, Context Menu)
 * - TEST_PLAN.md 2.5.0 (End-To-End Testing; lot 123)
 */

import type { Page } from "@playwright/test";

import en from "../../public/locales/en.json";

import {
  cubeStl,
  expect,
  importFiles,
  objectRows,
  openTab,
  test,
} from "./fixtures";

function section(window: Page, title: string) {
  return window
    .locator("section")
    .filter({ has: window.getByRole("heading", { name: title }) })
    .last();
}

function recommendationSection(window: Page) {
  return section(window, en["recommendation.title"]);
}

function row(window: Page, label: string) {
  return recommendationSection(window)
    .locator("dl > div")
    .filter({ has: window.locator("dt", { hasText: label }) })
    .locator("dd");
}

async function selectPrinterAndFilament(window: Page): Promise<void> {
  await openTab(window, "printer");
  await window.getByLabel(en["printer.selector"]).selectOption("prusa_mk4s");
  await window
    .getByLabel(en["filament.selector"])
    .selectOption("prusament_pla");
  await openTab(window, "settings");
  await expect(row(window, en["recommendation.status"])).toHaveText(
    en["result.generated"],
    { timeout: 30_000 },
  );
}

test("chooses a preset, changes a value, undoes", async ({
  window,
  files,
  started,
}) => {
  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await selectPrinterAndFilament(window);

  const preset = window.locator("#preset-selector");
  await expect(preset).toHaveValue("");
  await expect(preset.locator("option").first()).toHaveText(
    en["preset.automatic"].replace("{preset}", en["preset.balanced"]),
  );
  await expect(preset.locator("option")).toHaveCount(12);

  // Draft chosen: the recommendation follows
  await preset.selectOption("draft");
  await expect(row(window, en["recommendation.preset"])).toHaveText(
    en["preset.draft"],
  );

  // A value of Details changed: Custom (from Draft), marked
  await recommendationSection(window)
    .getByText(en["recommendation.details"], { exact: true })
    .click();
  const walls = window.locator("#user-value-wallCount");
  await expect(walls).toHaveValue("2");
  await walls.fill("4");
  await walls.press("Enter");
  await expect(row(window, en["recommendation.preset"])).toHaveText(
    en["preset.customFrom"].replace("{preset}", en["preset.draft"]),
  );
  await expect(walls).toHaveValue("4");
  await expect(
    window.locator('[data-user-value="wallCount"]'),
  ).toHaveAttribute("data-changed", "true");
  await expect(recommendationSection(window)).toContainText(
    en["printSettings.changedByYou"],
  );

  // A nozzle temperature outside the range of the filament: kept, warning
  const nozzle = window.locator("#user-value-nozzleTemperature");
  await nozzle.fill("260");
  await nozzle.press("Enter");
  await expect(nozzle).toHaveValue("260");
  await expect(
    recommendationSection(window).getByRole("list", {
      name: en["recommendation.warnings"],
    }),
  ).toContainText(
    en["warning.NOZZLE_OUT_OF_RANGE.filament"].split("{range}")[0].trim(),
  );

  // Text refused: an error, nothing changed
  await walls.fill("abc");
  await walls.press("Enter");
  await expect(window.getByRole("alert")).toContainText(
    en["printSettings.invalidNumber"],
  );
  await walls.press("Escape");
  await expect(walls).toHaveValue("4");

  // ↺ of the nozzle temperature
  await window
    .locator('[data-user-value="nozzleTemperature"] [data-reset-value]')
    .click();
  await expect(nozzle).not.toHaveValue("260");

  // Undo: the temperature again, then 2 walls (Draft)
  await window.getByRole("heading", { name: en["recommendation.title"] }).click();
  await window.keyboard.press("ControlOrMeta+z");
  await expect(nozzle).toHaveValue("260");
  await window.keyboard.press("ControlOrMeta+z");
  await window.keyboard.press("ControlOrMeta+z");
  await expect(walls).toHaveValue("2");
  await expect(row(window, en["recommendation.preset"])).toHaveText(
    en["preset.draft"],
  );

  // Back to the recommendation, then Automatic
  await walls.fill("3");
  await walls.press("Enter");
  await window.locator("[data-reset-values]").click();
  await expect(walls).toHaveValue("2");
  await preset.selectOption("");
  await expect(row(window, en["recommendation.preset"])).toHaveText(
    en["preset.balanced"],
  );

  expect(started.errors).toEqual([]);
});

test("Preset submenu for two objects", async ({ window, files, started }) => {
  await importFiles(window, [
    files("a.stl", cubeStl("a", 20)),
    files("b.stl", cubeStl("b", 20)),
  ]);
  await selectPrinterAndFilament(window);

  const rows = objectRows(window);
  await openTab(window, "object");
  await rows.first().click();
  await rows.last().click({ modifiers: ["Shift"] });
  await rows.first().click({ button: "right" });
  await window
    .getByRole("menuitem", { name: new RegExp(`^${en["contextMenu.preset"]}`) })
    .click();
  const choice = window.locator('[data-preset-choice="fast_prototype"]');
  await expect(choice).toBeVisible();
  await choice.click();

  await openTab(window, "settings");
  for (const index of [0, 1]) {
    await rows.nth(index).click();
    await expect(window.locator("#preset-selector")).toHaveValue(
      "fast_prototype",
    );
    await expect(row(window, en["recommendation.preset"])).toHaveText(
      en["preset.fastPrototype"],
    );
  }

  // The submenu shows the common preset
  await rows.first().click();
  await rows.last().click({ modifiers: ["Shift"] });
  await rows.first().click({ button: "right" });
  await window
    .getByRole("menuitem", { name: new RegExp(`^${en["contextMenu.preset"]}`) })
    .click();
  await expect(
    window.locator('[data-preset-choice="fast_prototype"]'),
  ).toContainText("✓");
  await window.keyboard.press("Escape");

  expect(started.errors).toEqual([]);
});

test("Optimize Time And Material: proposals, Apply, message", async ({
  window,
  files,
  started,
}) => {
  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await selectPrinterAndFilament(window);
  // The object imported is selected

  await window
    .getByRole("menubar")
    .getByRole("menuitem", { name: en["menu.tools"] })
    .click();
  await window
    .getByRole("menuitem", { name: en["tools.optimizeTimeMaterial"] })
    .click();

  const dialog = window.getByRole("dialog", { name: en["timeMaterial.title"] });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('tr[data-proposal="current"]')).toBeVisible();

  // Cube of 20 mm, Balanced: Draft first, about −47 % of time
  const first = dialog.locator("tbody tr").nth(1);
  await expect(first).toHaveAttribute("data-proposal", "draft");
  const reduction = Number(await first.getAttribute("data-time-reduction"));
  expect(reduction).toBeGreaterThanOrEqual(40);
  expect(reduction).toBeLessThanOrEqual(55);
  await expect(dialog.locator('tr[data-proposal="vase"]')).toHaveCount(0);

  const apply = dialog.getByRole("button", { name: en["timeMaterial.apply"] });
  await expect(apply).toBeDisabled();
  await first.click();
  await apply.click();
  await expect(dialog).toBeHidden();

  await expect(
    window.locator('[data-print-settings-message="applied"]'),
  ).toContainText(en["preset.draft"]);
  await expect(window.locator("#preset-selector")).toHaveValue("draft");
  await expect(row(window, en["recommendation.preset"])).toHaveText(
    en["preset.draft"],
  );

  // The Optimize… button of the Estimation section opens it again
  await window.locator("[data-time-material-open]").click();
  await expect(dialog).toBeVisible();
  await dialog
    .getByRole("button", { name: en["action.close"] })
    .first()
    .click();
  await expect(dialog).toBeHidden();

  expect(started.errors).toEqual([]);
});
