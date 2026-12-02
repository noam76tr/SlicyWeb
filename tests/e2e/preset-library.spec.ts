/**
 * SlicyWeb
 * Preset Library End-To-End Tests
 *
 * Phase 15, lot 126 (Preset Library; ADR-042; decision 138 of Noam,
 * answers to lot 125, Q1 to Q24 A):
 * - "Save as preset…" under Details: the name proposed, Enter saves; the
 *   object uses the preset, shown by its name; the preset is in "My
 *   presets" of the list and of the Preset submenu, and again after a
 *   restart (Q8, Q9, Q15 A);
 * - applied to another object, a value changed over it: "Custom (from
 *   <name>)", then "Update “<name>”" with the confirmation for two
 *   objects: the other object follows (Q10, Q12 A);
 * - the window Manage Presets: the values of the preset, Rename, Delete
 *   with the number of objects; the object keeps its settings (Q13, Q14 A).
 *
 * Based on:
 * - GUI_SPEC.md 2.6.0 (Print Preset Section, Preset Library)
 * - TEST_PLAN.md (End-To-End Testing; lot 126)
 */

import type { Page } from "@playwright/test";

import en from "../../public/locales/en.json";

import {
  closeApp,
  cubeStl,
  expect,
  importFiles,
  objectRows,
  openTab,
  test,
} from "./fixtures";

function recommendationSection(window: Page) {
  return window
    .locator("section")
    .filter({
      has: window.getByRole("heading", { name: en["recommendation.title"] }),
    })
    .last();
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

async function openDetails(window: Page): Promise<void> {
  const walls = window.locator("#user-value-wallCount");

  if (!(await walls.isVisible())) {
    await recommendationSection(window)
      .getByText(en["recommendation.details"], { exact: true })
      .click();
  }

  await expect(walls).toBeVisible();
}

async function setValue(window: Page, field: string, value: string) {
  const input = window.locator(`#user-value-${field}`);
  await input.fill(value);
  await input.press("Enter");
  await expect(input).toHaveValue(value);
}

/** "Save as preset…", the name typed, Enter */
async function saveAsPreset(window: Page, name: string): Promise<void> {
  await window.locator("[data-save-preset]").click();
  const dialog = window.getByRole("dialog", {
    name: en["presetLibrary.saveTitle"],
  });
  const field = dialog.getByLabel(en["presetLibrary.name"]);
  await expect(field).toBeFocused();
  await field.fill(name);
  await field.press("Enter");
  await expect(dialog).toBeHidden();
}

test("saves a preset, applies it, updates it, finds it after a restart", async ({
  started,
  files,
  launch,
}) => {
  const { window } = started;
  await importFiles(window, [
    files("a.stl", cubeStl("a", 20)),
    files("b.stl", cubeStl("b", 20)),
  ]);
  await selectPrinterAndFilament(window);

  const rows = objectRows(window);
  const preset = window.locator("#preset-selector");
  await rows.first().click();
  await openDetails(window);
  await setValue(window, "wallCount", "5");

  // The name proposed: "Custom 1"
  await window.locator("[data-save-preset]").click();
  const dialog = window.getByRole("dialog", {
    name: en["presetLibrary.saveTitle"],
  });
  await expect(dialog.getByLabel(en["presetLibrary.name"])).toHaveValue(
    en["presetLibrary.defaultName"].replace("{number}", "1"),
  );
  await window.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  await saveAsPreset(window, "My strong PLA");
  await expect(preset).toHaveValue(/^user:user_[0-9a-f]{32}$/);
  await expect(
    preset.locator(`optgroup[label="${en["preset.myPresets"]}"] option`),
  ).toHaveText(["My strong PLA"]);
  await expect(row(window, en["recommendation.preset"])).toHaveText(
    "My strong PLA",
  );
  // The value of the preset is not a value changed on the object
  await expect(
    window.locator('[data-user-value="wallCount"]'),
  ).not.toHaveAttribute("data-changed", "true");
  await expect(window.locator("#user-value-wallCount")).toHaveValue("5");

  // Applied to the second object
  await rows.nth(1).click();
  await preset.selectOption({ label: "My strong PLA" });
  await expect(row(window, en["recommendation.preset"])).toHaveText(
    "My strong PLA",
  );
  await openDetails(window);
  await expect(window.locator("#user-value-wallCount")).toHaveValue("5");

  // A value changed over it, then Update (two objects: a confirmation)
  await setValue(window, "infillDensity", "30");
  await expect(row(window, en["recommendation.preset"])).toHaveText(
    en["preset.customFrom"].replace("{preset}", "My strong PLA"),
  );
  await window.locator("[data-update-preset]").click();
  await expect(window.locator("[data-update-preset-confirm]")).toContainText(
    en["presetLibrary.updateConfirm"].replace("{count}", "2").split("?")[0],
  );
  await window.locator("[data-update-preset-ok]").click();
  await expect(row(window, en["recommendation.preset"])).toHaveText(
    "My strong PLA",
  );
  await rows.first().click();
  await openDetails(window);
  await expect(window.locator("#user-value-infillDensity")).toHaveValue("30");

  // The Preset submenu of the context menu
  await openTab(window, "object");
  await rows.first().click({ button: "right" });
  await window
    .getByRole("menuitem", { name: new RegExp(`^${en["contextMenu.preset"]}`) })
    .click();
  const choice = window.locator('[data-preset-choice^="user:"]');
  await expect(choice).toHaveText(/My strong PLA/);
  await expect(choice).toContainText("✓");
  await window.keyboard.press("Escape");

  expect(started.errors).toEqual([]);

  // After a restart: still in the list
  await closeApp(started.app);
  const again = await launch();
  await importFiles(again.window, [files("c.stl", cubeStl("c", 20))]);
  await openTab(again.window, "settings");
  await expect(
    again.window.locator(
      `#preset-selector optgroup[label="${en["preset.myPresets"]}"] option`,
    ),
  ).toHaveText(["My strong PLA"]);
  expect(again.errors).toEqual([]);
});

test("Manage Presets: values, rename, delete keeps the settings", async ({
  window,
  files,
  started,
}) => {
  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await selectPrinterAndFilament(window);
  await openDetails(window);
  await setValue(window, "wallCount", "4");
  await setValue(window, "nozzleTemperature", "215");
  await saveAsPreset(window, "Alpha");

  await window
    .getByRole("menubar")
    .getByRole("menuitem", { name: en["menu.tools"] })
    .click();
  await window
    .getByRole("menuitem", { name: en["tools.managePresets"] })
    .click();
  const manager = window.getByRole("dialog", { name: en["preset.manage"] });
  await expect(manager).toBeVisible();
  await expect(manager.locator("[data-preset-count]")).toHaveText(
    en["presetManager.count"].replace("{count}", "1").replace("{max}", "100"),
  );

  await manager.getByRole("button", { name: "Alpha" }).click();
  const details = manager.locator("[data-preset-details]");
  await expect(details).toContainText(en["preset.balanced"]);
  await expect(details.locator('[data-preset-value="wallCount"] dd')).toHaveText("4");
  await expect(
    details.locator('[data-preset-value="nozzleTemperature"] dd'),
  ).toHaveText("215 °C");

  // Rename
  await manager.getByRole("button", { name: en["presetManager.rename"] }).click();
  const field = manager.locator("[data-preset-rename-field]");
  await field.fill("Beta");
  await field.press("Enter");
  await expect(manager.getByRole("button", { name: "Beta" })).toBeVisible();

  // Delete: one object uses it; it keeps the settings
  await manager.getByRole("button", { name: en["action.delete"] }).click();
  await expect(manager.locator("[data-preset-delete-confirm]")).toContainText(
    "1",
  );
  await manager.locator("[data-preset-delete-ok]").click();
  await expect(manager.getByText(en["presetManager.empty"])).toBeVisible();
  await manager
    .getByRole("button", { name: en["action.close"] })
    .first()
    .click();
  await expect(manager).toBeHidden();

  await expect(row(window, en["recommendation.preset"])).toHaveText(
    en["preset.customFrom"].replace("{preset}", en["preset.balanced"]),
  );
  await expect(window.locator("#user-value-wallCount")).toHaveValue("4");

  expect(started.errors).toEqual([]);
});
