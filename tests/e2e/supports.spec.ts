/**
 * SlicyWeb
 * End-to-end tests of the zones of support (Phase 19, subject 3, lot 182)
 *
 * Decision 187 of Noam (answers to lot 180): the button Supports and
 * View > Show Supports (zones that will be supported in green, overhangs
 * left without support in red, a legend of two lines; Q26 A), a small
 * island always supported (Q6 precision), a click on a zone removes it
 * and Ctrl+Z gives it back (Q24 A), the line Supports of the
 * Recommendation section, and the zones painted in the 3MF of OrcaSlicer
 * with "only the painted zones" (Q7 A).
 *
 * Based on:
 * - TEST_PLAN.md (Support Zones, lot 182)
 * - GUI_SPEC.md (Support Display)
 */

import fs from "node:fs";

import type { Page } from "@playwright/test";
import { strFromU8, unzipSync } from "fflate";

import en from "../../public/locales/en.json";

import { expect, expectObjectCount, importFiles, openTab, test } from "./fixtures";

type Vec = [number, number, number];

/** 12 triangles of a box, faces outwards */
function box([x0, y0, z0]: Vec, [x1, y1, z1]: Vec): Vec[][] {
  const quads: Vec[][] = [
    [[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]],
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
    [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]],
    [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]],
    [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]],
    [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]],
  ];

  return quads.flatMap(([a, b, c, d]) => [
    [a, b, c],
    [a, c, d],
  ]);
}

/** Octahedron of radius r around c, faces outwards */
function octahedron([cx, cy, cz]: Vec, r: number): Vec[][] {
  const top: Vec = [cx, cy, cz + r];
  const bottom: Vec = [cx, cy, cz - r];
  const ring: Vec[] = [
    [cx + r, cy, cz],
    [cx, cy + r, cz],
    [cx - r, cy, cz],
    [cx, cy - r, cz],
  ];

  return ring.flatMap((a, i) => {
    const b = ring[(i + 1) % 4];

    return [
      [a, b, top],
      [b, a, bottom],
    ];
  });
}

function stl(name: string, triangles: Vec[][]): string {
  const lines = [`solid ${name}`];

  for (const triangle of triangles) {
    lines.push("facet normal 0 0 0", "outer loop");
    for (const [x, y, z] of triangle) lines.push(`vertex ${x} ${y} ${z}`);
    lines.push("endloop", "endfacet");
  }

  lines.push(`endsolid ${name}`);
  return lines.join("\n");
}

/**
 * A mushroom: a stem of 6 x 6 x 20 mm under a cap of 60 x 60 x 4 mm (its
 * underside: one zone of 2 triangles, in the air), and beside it a small
 * tip turned down in the air (4 triangles under 4 mm², at 35 degrees)
 */
const MUSHROOM = stl("mushroom", [
  ...box([-3, -3, 0], [3, 3, 20]),
  ...box([-30, -30, 20], [30, 30, 24]),
  ...octahedron([45, 0, 10], 1),
]);

async function rendered(window: Page, name: string, value: string): Promise<void> {
  await expect(window.locator("#renderer-container")).toHaveAttribute(name, value);
}

test("Support Display: green zones, a small island, a click removes a zone, Ctrl+Z gives it back", async ({
  started,
  files,
}) => {
  const { window, errors } = started;
  const supports = window
    .getByRole("toolbar", { name: en["view.showOverhangs"] })
    .getByRole("button", { name: en["view.supports"] });
  const overhangs = window
    .getByRole("toolbar", { name: en["view.showOverhangs"] })
    .getByRole("button", { name: en["view.overhangs"] });

  await expect(supports).toBeDisabled();
  await importFiles(window, [files("mushroom.stl", MUSHROOM)]);
  await expectObjectCount(window, 1);

  // On: the underside of the cap (2) and the small tip (4) in green;
  // the Overhangs button turns off (one display at a time)
  await overhangs.click();
  await supports.click();
  await expect(supports).toHaveAttribute("aria-pressed", "true");
  await expect(overhangs).toHaveAttribute("aria-pressed", "false");
  await rendered(window, "data-support-triangles", "6");
  await rendered(window, "data-overhang-triangles", "0");
  await expect(window.locator('[data-role="support-legend"] li')).toHaveText([
    en["view.supportsLegendSupported"],
    en["view.supportsLegendUnsupported"],
  ]);

  // The line Supports of the Recommendation section: 2 zones
  await openTab(window, "printer");
  await window.getByLabel(en["printer.selector"]).selectOption("creality_k1");
  await window.getByLabel(en["filament.selector"]).selectOption("bambu_pla_basic");
  await openTab(window, "settings");
  await expect(window.locator("[data-support-zones]")).toHaveAttribute(
    "data-support-zones",
    "2",
  );

  // Seen from below, a click on the cap beside the stem removes its zone:
  // its 2 triangles turn red, the small tip stays green
  await window.getByRole("menuitem", { name: en["menu.view"] }).click();
  await window.getByRole("menuitem", { name: en["view.bottom"] }).click();

  const container = window.locator("#renderer-container");

  type Handles = Record<"origin" | "X" | "Y", [number, number]>;
  const handlesOf = async (): Promise<Handles | null> => {
    const text = await container.getAttribute("data-move-handles");

    return text ? (JSON.parse(text) as Handles) : null;
  };

  // The camera turns to the view from below: wait for its end (arrow X
  // level with the middle, arrow Y straight under it)
  await expect
    .poll(async () => {
      const handles = await handlesOf();

      return (
        handles !== null &&
        Math.abs(handles.X[1] - handles.origin[1]) < 1 &&
        Math.abs(handles.Y[0] - handles.origin[0]) < 1
      );
    })
    .toBe(true);

  const area = await container.locator("canvas").first().boundingBox();
  const handles = (await handlesOf())!;

  expect(area).not.toBeNull();
  // 25 px from the middle of the object: under the cap, beside the stem
  // and away from the arrows of the Move gizmo
  await window.mouse.click(area!.x + handles.origin[0] - 25, area!.y + handles.origin[1] - 25);
  await rendered(window, "data-support-triangles", "4");
  await rendered(window, "data-overhang-triangles", "2");
  await expect(window.locator("[data-support-zones]")).toHaveAttribute(
    "data-support-zones",
    "1",
  );
  await expect(window.locator("[data-reset-support-zones]")).toBeVisible();

  // Ctrl+Z: the zone is supported again; Ctrl+Y: removed again
  await window.keyboard.press("ControlOrMeta+z");
  await rendered(window, "data-support-triangles", "6");
  await window.keyboard.press("ControlOrMeta+y");
  await rendered(window, "data-support-triangles", "4");

  // Back to the zones of SlicyWeb
  await window.locator("[data-reset-support-zones]").click();
  await rendered(window, "data-support-triangles", "6");
  await expect(window.locator("[data-reset-support-zones]")).toHaveCount(0);

  // View > Show Supports: checked, turns the display off
  await window.getByRole("menuitem", { name: en["menu.view"] }).click();
  const item = window.getByRole("menuitemcheckbox", { name: en["view.showSupports"] });

  await expect(item).toHaveAttribute("aria-checked", "true");
  await item.click();
  await expect(supports).toHaveAttribute("aria-pressed", "false");
  await rendered(window, "data-support-triangles", "0");

  expect(errors).toEqual([]);
});

test("exports the zones painted to OrcaSlicer: only the painted zones, on the plate only", async ({
  started,
  files,
}) => {
  const { app, window, errors } = started;
  const target = files("supports/Mushroom.3mf", "");

  fs.rmSync(target);
  await importFiles(window, [files("mushroom.stl", MUSHROOM)]);
  await expectObjectCount(window, 1);
  await openTab(window, "printer");
  await window.getByLabel(en["printer.selector"]).selectOption("creality_k1");
  await window.getByLabel(en["filament.selector"]).selectOption("bambu_pla_basic");
  await openTab(window, "settings");
  await expect(window.locator("[data-support-zones]")).toHaveAttribute(
    "data-support-zones",
    "2",
  );

  await app.evaluate(({ dialog }, filePath) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath });
  }, target);
  await window.keyboard.press("Control+e");

  const dialog = window.locator("[data-export-window]");

  await expect(dialog.locator('[data-export-slicer="orcaslicer"]')).toBeChecked();
  await dialog.locator("[data-export-confirm]").click();
  await expect(dialog.locator("[data-export-report]")).toBeVisible();

  const model = unzipSync(fs.readFileSync(target));
  const mesh = strFromU8(model["3D/3dmodel.model"]);
  const config = strFromU8(model["Metadata/model_settings.config"]);

  // The 2 triangles of the cap and the 4 of the tip painted "enforcer"
  expect(mesh.match(/paint_supports="4"/g)).toHaveLength(6);
  expect(config).toContain('<metadata key="enable_support" value="1"/>');
  expect(config).toMatch(/<metadata key="support_type" value="(tree|normal)\(manual\)"\/>/);
  expect(config).toContain('<metadata key="support_on_build_plate_only" value="1"/>');

  expect(errors).toEqual([]);
});
