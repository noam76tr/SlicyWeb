/**
 * SlicyWeb
 * Slicer Export End-To-End Tests
 *
 * Phase 14, lots 117 to 119 (decision 126 of Noam; SLICER_EXPORT_SPEC.md
 * 2.3.0):
 * - File > Export To Slicer… and Ctrl+E open the Export window; the
 *   window checks the plate, names the profiles of the slicer;
 * - Export… writes the 3MF and the two profiles in the folder chosen,
 *   the report names the files and the steps in the slicer, "Show in
 *   folder" shows the 3MF;
 * - Cura (lot 118): the 3MF with the settings of each object in the
 *   namespace of Cura and the profile "<name> - SlicyWeb.curaprofile";
 * - PrusaSlicer (lot 119): the 3MF with the settings of each object in
 *   Metadata/Slic3r_PE_model.config, the values to set by hand;
 * - the name proposed by the Save dialog, without .stl (lot 121);
 * - the slicer chosen is kept by the project;
 * - an object out of the plate stops the export (EXP_013);
 * - without printer, the menu item and the button are off.
 *
 * The Windows dialogs of the main process are replaced by test functions.
 *
 * Based on:
 * - GUI_SPEC.md (File Menu, Export Window)
 * - SLICER_EXPORT_SPEC.md 2.3.0
 * - TEST_PLAN.md (End-To-End Testing, Slicer Export)
 */

import fs from "node:fs";
import path from "node:path";

import type { ElectronApplication, Page } from "@playwright/test";
import { strFromU8, unzipSync } from "fflate";

import en from "../../public/locales/en.json";

import {
  cubeStl,
  expect,
  expectObjectCount,
  importFiles,
  openTab,
  test,
  transformField,
} from "./fixtures";

/** The next Save dialog answers this file; "Show in folder" is recorded */
async function answerSave(app: ElectronApplication, file: string): Promise<void> {
  await app.evaluate(({ dialog, shell }, filePath) => {
    const record = globalThis as unknown as { shown: string[]; proposed: string[] };

    record.shown = [];
    record.proposed = [];
    dialog.showSaveDialog = async (...args: unknown[]) => {
      const options = args[args.length - 1] as { defaultPath?: string };

      record.proposed.push(options.defaultPath ?? "");

      return { canceled: false, filePath };
    };
    shell.showItemInFolder = (shown: string) => {
      record.shown.push(shown);
    };
  }, file);
}

async function shownFiles(app: ElectronApplication): Promise<string[]> {
  return app.evaluate(
    () => (globalThis as unknown as { shown: string[] }).shown,
  );
}

/** The names proposed by the Save dialog, without their folder */
async function proposedNames(app: ElectronApplication): Promise<string[]> {
  const proposed = await app.evaluate(
    () => (globalThis as unknown as { proposed: string[] }).proposed,
  );

  return proposed.map((file) => path.basename(file));
}

function exportWindow(window: Page) {
  return window.locator("[data-export-window]");
}

/** Imports a cube, selects the Creality K1 and a PLA */
async function cubeOnK1(window: Page, files: (name: string, content: string) => string) {
  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await expectObjectCount(window, 1);
  await openTab(window, "printer");
  await window.getByLabel(en["printer.selector"]).selectOption("creality_k1");
  await window
    .getByLabel(en["filament.selector"])
    .selectOption("bambu_pla_basic");
}

test("exports the plate to OrcaSlicer: 3MF, filament profile, report", async ({
  started,
  files,
}) => {
  const { app, window, errors } = started;
  const target = files("export/Support.3mf", "");

  fs.rmSync(target);
  await cubeOnK1(window, files);

  await window.keyboard.press("Control+e");
  const dialog = exportWindow(window);

  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-export-slicer="orcaslicer"]')).toBeChecked();
  await expect(dialog.locator("[data-export-profiles]")).toContainText(
    "Creality K1 (0.4 nozzle)",
  );
  await expect(dialog.locator("[data-export-objects] tbody tr")).toHaveCount(1);
  await expect(dialog.locator('[data-export-issue="EXP_007"]')).toHaveCount(1);

  await answerSave(app, target);
  await dialog.locator("[data-export-confirm]").click();

  const report = dialog.locator("[data-export-report]");

  await expect(report).toBeVisible();
  // Lot 181 (decision 187, Q21 A): no process profile, one file to import
  await expect(report.locator("[data-export-file]")).toHaveText([
    "Support.3mf",
    "Support - filament.json",
  ]);
  await expect(report.locator("[data-export-steps] li")).toHaveCount(4);
  await expect(report.locator("[data-export-steps] li").nth(1)).toHaveText(
    en["export.step.importConfig"].replace("{file}", "Support - filament.json"),
  );
  // Lot 183 (Noam): the settings of the user are not changed, where to
  // save them; the steps in a box titled with the name of the slicer
  const safety = report.locator('[data-export-safety="orcaslicer"]');

  await expect(safety).toBeVisible();
  await expect(safety).toContainText(en["export.safety.title"]);
  await expect(safety.locator("[data-export-safety-text]")).toContainText(
    "SlicyWeb adds to OrcaSlicer a filament profile in its own name",
  );
  await expect(safety.locator("[data-export-safety-backup]")).toContainText(
    en["export.safety.menu.bambu"],
  );
  await expect(
    report.locator("[data-export-steps-box] h3"),
  ).toHaveText(en["export.inSlicer"].replace("{slicer}", "OrcaSlicer"));
  // The callout comes before the steps
  const [safetyBox, stepsBox] = await Promise.all([
    safety.boundingBox(),
    report.locator("[data-export-steps-box]").boundingBox(),
  ]);

  expect(safetyBox!.y).toBeLessThan(stepsBox!.y);
  // Lot 183 (Q16 A): the flat top of the cube is ironed
  await expect(report.locator("[data-export-expert]")).toHaveAttribute(
    "data-export-expert",
    /ironing/,
  );
  await expect(report.locator("[data-export-expert]")).toContainText(
    en["export.expert.ironing"],
  );
  await expect(report.locator("[data-export-steps] li").nth(2)).toContainText(
    "0.20mm Standard @Creality K1 (0.4 nozzle)",
  );
  // The name of the object without the extension of its file (lot 121)
  expect(await proposedNames(app)).toEqual(["cube.3mf"]);

  const folder = path.dirname(target);

  expect(fs.readdirSync(folder).sort()).toEqual([
    "Support - filament.json",
    "Support.3mf",
  ]);

  const model = unzipSync(fs.readFileSync(target));

  expect(strFromU8(model["3D/3dmodel.model"])).toContain("OrcaSlicer-2.5.2");
  // Lot 142 (KI-035): OrcaSlicer knows its own files by this mark
  expect(strFromU8(model["3D/3dmodel.model"])).toContain(
    '<metadata name="OrcaSlicer">2.5.2</metadata>',
  );
  expect(strFromU8(model["Metadata/model_settings.config"])).toContain(
    '<metadata key="layer_height" value="0.2"/>',
  );

  const filament = JSON.parse(
    fs.readFileSync(path.join(folder, "Support - filament.json"), "utf8"),
  );

  expect(filament.inherits).toBe("Generic PLA @Creality");

  await report.getByRole("button", { name: en["export.showInFolder"] }).click();
  await expect.poll(() => shownFiles(app)).toEqual([target]);

  // Back to the settings, then Bambu Studio: its profile names
  await dialog.getByRole("button", { name: en["export.again"] }).click();
  await dialog.locator('[data-export-slicer="bambustudio"]').check();
  await expect(dialog.locator("[data-export-profiles]")).toContainText(
    "Creality K1 0.4 nozzle",
  );
  await dialog.getByRole("button", { name: en["action.cancel"] }).click();
  await expect(dialog).toHaveCount(0);

  // The slicer chosen is shown at the next opening
  await window.getByRole("menuitem", { name: en["menu.file"] }).click();
  await window.getByRole("menuitem", { name: en["export.menu"] }).click();
  await expect(
    exportWindow(window).locator('[data-export-slicer="bambustudio"]'),
  ).toBeChecked();

  expect(errors).toEqual([]);
});

test("exports the plate to Cura: 3MF and the stable profile, imported once", async ({
  started,
  files,
}) => {
  const { app, window, errors } = started;
  const target = files("cura/Vase.3mf", "");

  fs.rmSync(target);
  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await expectObjectCount(window, 1);
  await openTab(window, "printer");
  await window
    .getByLabel(en["printer.selector"])
    .selectOption("creality_ender3_v2");
  await window
    .getByLabel(en["filament.selector"])
    .selectOption("bambu_pla_basic");

  await window.keyboard.press("Control+e");
  const dialog = exportWindow(window);

  await dialog.locator('[data-export-slicer="cura"]').check();
  await expect(dialog.locator("[data-export-profiles]")).toContainText(
    "Creality Ender-3 / Ender-3 v2",
  );
  await expect(dialog).toContainText(en["export.filesInfoCura"]);
  await expect(dialog.locator('[data-export-issue="EXP_007"]')).toHaveCount(0);
  await expect(dialog.locator('[data-export-issue="EXP_017"]')).toHaveCount(1);

  await answerSave(app, target);
  await dialog.locator("[data-export-confirm]").click();

  const report = dialog.locator("[data-export-report]");

  // Lot 181 (decision 187, Q22 A): the stable profile of the printer,
  // the filament and the layer height
  const stable = "SlicyWeb Creality Ender-3 V2 Bambu Lab PLA Basic 0.20";

  await expect(report.locator("[data-export-file]")).toHaveText([
    "Vase.3mf",
    `${stable}.curaprofile`,
  ]);
  await expect(report.locator("[data-export-steps] li")).toHaveCount(4);
  await expect(report.locator("[data-export-steps] li").nth(1)).toHaveText(
    en["export.step.curaImportProfile"].replace("{file}", `${stable}.curaprofile`),
  );
  // Lot 183 (Noam): Cura never replaces a profile, where to save them
  const safety = report.locator('[data-export-safety="cura"]');

  await expect(safety.locator("[data-export-safety-text]")).toContainText(stable);
  await expect(safety.locator("[data-export-safety-text]")).toContainText("#2");
  await expect(safety.locator("[data-export-safety-backup]")).toContainText(
    en["export.safety.menu.cura"],
  );

  const folder = path.dirname(target);

  expect(fs.readdirSync(folder).sort()).toEqual([
    `${stable}.curaprofile`,
    "Vase.3mf",
  ]);

  const model = strFromU8(unzipSync(fs.readFileSync(target))["3D/3dmodel.model"]);

  expect(model).toContain(
    'xmlns:cura="http://software.ultimaker.com/xml/cura/3mf/2015/10"',
  );
  expect(model).toMatch(/<metadata name="cura:wall_line_count" preserve="true" type="xs:string">\d+<\/metadata>/);
  // The plate of SlicyWeb (220 mm); Cura has 235 mm: EXP_017 warns
  expect(model).toContain('transform="1 0 0 0 1 0 0 0 1 110 110 10"');

  const profile = unzipSync(
    fs.readFileSync(path.join(folder, `${stable}.curaprofile`)),
  );
  const text = strFromU8(profile.creality_base_slicyweb);

  expect(text).toContain("definition = creality_base");
  expect(text).toContain("type = quality_changes");
  expect(text).toContain("layer_height = 0.2");
  expect(text).toContain(`name = ${stable}`);

  // The same plate again: the profile has not changed, nothing to import
  await dialog.getByRole("button", { name: en["export.again"] }).click();
  await answerSave(app, target);
  await dialog.locator("[data-export-confirm]").click();
  await expect(report.locator("[data-export-steps] li")).toHaveCount(4);
  await expect(report.locator("[data-export-steps] li").nth(1)).toHaveText(
    en["export.step.curaProfileUnchanged"]
      .replace("{name}", stable)
      .replace("{file}", `${stable}.curaprofile`),
  );

  expect(errors).toEqual([]);
});

test("exports the plate to PrusaSlicer: 3MF, the profiles of PrusaSlicer to choose", async ({
  started,
  files,
}) => {
  const { app, window, errors } = started;
  const target = files("prusa/Vase.3mf", "");

  fs.rmSync(target);
  await importFiles(window, [files("cube.stl", cubeStl("cube", 20))]);
  await expectObjectCount(window, 1);
  await openTab(window, "printer");
  await window
    .getByLabel(en["printer.selector"])
    .selectOption("creality_ender3_v2");
  await window
    .getByLabel(en["filament.selector"])
    .selectOption("bambu_pla_basic");

  await window.keyboard.press("Control+e");
  const dialog = exportWindow(window);

  await dialog.locator('[data-export-slicer="prusaslicer"]').check();
  await expect(dialog).toContainText(en["export.filesInfoPrusa"]);
  await expect(dialog.locator('[data-export-issue="EXP_016"]')).toHaveCount(0);

  await answerSave(app, target);
  await dialog.locator("[data-export-confirm]").click();

  const report = dialog.locator("[data-export-report]");

  await expect(report.locator("[data-export-file]")).toHaveText(["Vase.3mf"]);
  // Lot 181 (decision 187, Q23 A): no value to copy by hand, the printer
  // and the filament to choose in PrusaSlicer
  await expect(report.locator("[data-export-steps] li")).toHaveCount(2);
  await expect(report.locator("[data-export-steps] li").first()).toHaveText(
    en["export.step.prusaChoose"]
      .replace("{printer}", "Creality Ender-3 V2")
      .replace("{material}", "Bambu Lab PLA Basic"),
  );
  await expect(report.locator("[data-export-steps]")).toContainText("Vase.3mf");
  await expect(report.locator("[data-export-manual]")).toHaveCount(0);
  // Lot 183 (Noam): PrusaSlicer gets no profile
  await expect(
    report.locator('[data-export-safety="prusaslicer"] [data-export-safety-text]'),
  ).toHaveText(en["export.safety.noProfile"].replace("{slicer}", "PrusaSlicer"));
  await expect(
    report.locator('[data-export-safety="prusaslicer"] [data-export-safety-backup]'),
  ).toContainText(en["export.safety.menu.prusa"]);

  expect(fs.readdirSync(path.dirname(target))).toEqual(["Vase.3mf"]);

  const archive = unzipSync(fs.readFileSync(target));
  const model = strFromU8(archive["3D/3dmodel.model"]);
  const config = strFromU8(archive["Metadata/Slic3r_PE_model.config"]);

  expect(Object.keys(archive)).not.toContain("Metadata/Slic3r_PE.config");
  expect(model).toContain('<metadata name="slic3rpe:Version3mf">1</metadata>');
  expect(model).toContain('transform="1 0 0 0 1 0 0 0 1 110 110 10"');
  expect(config).toMatch(/<metadata type="object" key="perimeters" value="\d+"\/>/);
  expect(config).toContain('<volume firstid="0" lastid="11">');

  expect(errors).toEqual([]);
});

test("stops the export of an object out of the plate (EXP_013)", async ({
  started,
  files,
}) => {
  const { window } = started;

  await cubeOnK1(window, files);
  await openTab(window, "object");
  const field = transformField(window, "position", "x");

  await field.fill("150");
  await field.press("Enter");

  await window.getByRole("button", { name: en["toolbar.export"] }).click();
  const dialog = exportWindow(window);

  await expect(dialog.locator('[data-export-issue="EXP_013"]')).toHaveCount(1);
  await expect(dialog.locator("[data-export-confirm]")).toBeDisabled();
});

test("turns the export off without objects", async ({ started }) => {
  const { window } = started;

  await expect(
    window.getByRole("button", { name: en["toolbar.export"] }),
  ).toBeDisabled();
  await window.getByRole("menuitem", { name: en["menu.file"] }).click();
  await expect(
    window.getByRole("menuitem", { name: en["export.menu"] }),
  ).toBeDisabled();
});
