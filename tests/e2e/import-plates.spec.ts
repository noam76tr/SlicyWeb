/**
 * SlicyWeb
 * Plates Of A 3MF File End-To-End Tests
 *
 * Phase 15, subject 4, lot 135 (ADR-044; decision 145 of Noam, answers to
 * lot 134, Q1 to Q19 A; KI-019): a 3MF file of Bambu Studio or OrcaSlicer
 * with two plates opens the window "This file has 2 plates":
 * - one plate chosen: only its objects are imported (Q8, Q9 A);
 * - both plates: all the objects, each plate at its own free place;
 * - Cancel: nothing from this file, the next file is imported (Q11 A);
 * - plates that cannot be read: all the objects, warning MF_005 (Q6 A).
 *
 * The 3MF files are built by the test (tests/helpers/plates3mf.ts).
 *
 * Based on:
 * - GUI_SPEC.md 2.8.0 (Window Of The Plates)
 * - IMPORT_EXPORT_SPEC.md 3.10.0 (3MF Reading, Plates Of Bambu Studio And
 *   OrcaSlicer)
 * - TEST_PLAN.md (End-To-End Testing; lot 135)
 */

import en from "../../public/locales/en.json";
import { platesThreeMf, type PlateSpec } from "../helpers/plates3mf";

import {
  cubeStl,
  expect,
  expectObjectCount,
  importFiles,
  objectRows,
  test,
} from "./fixtures";

const plates: PlateSpec[] = [
  {
    name: "Gears",
    objects: [
      { name: "Gear A", size: 10, x: 100, y: 100 },
      { name: "Gear B", size: 10, x: 120, y: 100 },
    ],
  },
  { name: "", objects: [{ name: "Box", size: 20, x: 400, y: 100 }] },
];

function plateWindow(window: import("@playwright/test").Page) {
  return window.getByRole("dialog", {
    name: en["import.plates.title"].replace("{count}", "2"),
  });
}

test("imports one plate, then both plates of a 3MF file", async ({
  started,
  files,
}) => {
  const { window } = started;
  const file = files("two-plates.3mf", platesThreeMf(plates));
  const dialog = plateWindow(window);

  // The window: two plates, all checked, with their objects
  await importFiles(window, [file]);
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("[data-plate]")).toHaveCount(2);
  await expect(dialog.locator('[data-plate="1"]')).toContainText(
    `${en["import.plates.plate"].replace("{number}", "1")} Gears`,
  );
  await expect(dialog.locator('[data-plate="1"]')).toContainText(
    en["import.plates.objectCount"].replace("{count}", "2"),
  );
  await expect(
    dialog.locator('[data-plate="1"] [data-plate-objects]'),
  ).toHaveText("Gear A, Gear B");
  await expect(dialog.locator('[data-plate="2"] [data-plate-name]')).toHaveCount(0);
  await expect(dialog.locator("[data-plate-check]:checked")).toHaveCount(2);

  // Uncheck all: Import is off; then only plate 2
  await dialog
    .getByRole("button", { name: en["import.plates.uncheckAll"] })
    .click();
  await expect(dialog.locator("[data-plate-import]")).toBeDisabled();
  await dialog.locator('[data-plate-check="2"]').check();
  await dialog.locator("[data-plate-import]").click();
  await expect(dialog).toBeHidden();
  await expectObjectCount(window, 1);
  await expect(objectRows(window)).toHaveText(["Box"]);

  // The same file, both plates
  await importFiles(window, [file]);
  await expect(dialog).toBeVisible();
  await dialog
    .getByRole("button", { name: en["import.plates.checkAll"], exact: true })
    .click();
  await dialog.locator("[data-plate-import]").click();
  await expectObjectCount(window, 4);
  await expect(window.locator("[data-import-warning]")).toHaveCount(0);
  expect(started.errors).toEqual([]);
});

test("Cancel imports nothing from the file, and the next file goes on", async ({
  started,
  files,
}) => {
  const { window } = started;
  const dialog = plateWindow(window);

  await importFiles(window, [
    files("two-plates.3mf", platesThreeMf(plates)),
    files("cube.stl", cubeStl("cube", 20)),
  ]);
  await expect(dialog).toBeVisible();
  await dialog.locator("[data-plate-cancel]").click();
  await expect(dialog).toBeHidden();
  await expectObjectCount(window, 1);
  await expect(objectRows(window)).toHaveText(["cube.stl"]);
  expect(started.errors).toEqual([]);
});

test("imports all the objects with a warning when the plates cannot be read", async ({
  window,
  files,
}) => {
  await importFiles(window, [
    files(
      "broken-plates.3mf",
      platesThreeMf(plates, { config: "<config><plate>" }),
    ),
  ]);
  await expectObjectCount(window, 3);
  await expect(plateWindow(window)).toHaveCount(0);

  const warning = window.locator('[data-import-warning="MF_005"]');
  await expect(warning).toHaveText(
    en["import.warning.MF_005"].replace("{name}", "broken-plates.3mf"),
  );
  await warning.getByRole("button", { name: en["import.dismiss"] }).click();
  await expect(warning).toHaveCount(0);
});
