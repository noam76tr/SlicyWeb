/**
 * SlicyWeb
 * End-To-End Test Fixtures
 *
 * Starts the built application (npm run build: dist/electron/main.js)
 * with Playwright, in a new user data folder for each test: the settings
 * of the user (language, settings.json) are never read or changed.
 *
 * Fixtures:
 * - userDataDir: user data folder of the test (kept for a restart);
 * - launch(): starts the application, returns it with its window;
 * - app, window: the application started once for the test;
 * - files: writes test files (STL cube, text file) in a folder of the
 *   test;
 * - at the end, the windows are destroyed before the application is
 *   closed: a project modified would stop the close (lot 111);
 * - openTab(): opens a tab of the Properties Panel (lot 93); the Printer
 *   tab is open at start;
 * - openPreferences(), closePreferences(): the Preferences window, on a
 *   page (lot 114).
 *
 * On Linux, the application is started without the Chromium sandbox and
 * with the software renderer (SwiftShader), for machines without a
 * graphics card (Windows: no extra option).
 *
 * Based on:
 * - TEST_PLAN.md (End-To-End Testing)
 * - TECH_STACK.md (Playwright)
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  _electron as electron,
  expect,
  test as base,
  type ElectronApplication,
  type Locator,
  type Page,
} from "@playwright/test";

import en from "../../public/locales/en.json";

const MAIN = path.resolve(__dirname, "../../dist/electron/main.js");

const LINUX_ARGS =
  process.platform === "linux"
    ? ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    : [];

export interface Started {
  app: ElectronApplication;
  window: Page;
  /** Errors written to the console of the window */
  errors: string[];
}

/** ASCII STL of a cube, size in mm, centered on the origin */
export function cubeStl(name: string, size: number): string {
  const h = size / 2;
  const v = (x: number, y: number, z: number): string =>
    `vertex ${x * h} ${y * h} ${z * h}`;
  // Two triangles per face: [normal, corners]
  const faces: [string, number[][]][] = [
    [
      "0 0 -1",
      [
        [-1, -1, -1],
        [-1, 1, -1],
        [1, 1, -1],
        [1, -1, -1],
      ],
    ],
    [
      "0 0 1",
      [
        [-1, -1, 1],
        [1, -1, 1],
        [1, 1, 1],
        [-1, 1, 1],
      ],
    ],
    [
      "0 -1 0",
      [
        [-1, -1, -1],
        [1, -1, -1],
        [1, -1, 1],
        [-1, -1, 1],
      ],
    ],
    [
      "0 1 0",
      [
        [-1, 1, -1],
        [-1, 1, 1],
        [1, 1, 1],
        [1, 1, -1],
      ],
    ],
    [
      "-1 0 0",
      [
        [-1, -1, -1],
        [-1, -1, 1],
        [-1, 1, 1],
        [-1, 1, -1],
      ],
    ],
    [
      "1 0 0",
      [
        [1, -1, -1],
        [1, 1, -1],
        [1, 1, 1],
        [1, -1, 1],
      ],
    ],
  ];
  const lines = [`solid ${name}`];

  for (const [normal, [a, b, c, d]] of faces) {
    for (const triangle of [
      [a, b, c],
      [a, c, d],
    ]) {
      lines.push(`facet normal ${normal}`, "outer loop");
      for (const [x, y, z] of triangle) {
        lines.push(v(x, y, z));
      }
      lines.push("endloop", "endfacet");
    }
  }

  lines.push(`endsolid ${name}`);
  return lines.join("\n");
}

/**
 * Closes the application. A project modified stops a normal close ("Save
 * the changes?", lot 111): the windows are destroyed first.
 */
export async function closeApp(app: ElectronApplication): Promise<void> {
  await app
    .evaluate(({ BrowserWindow }) => {
      for (const window of BrowserWindow.getAllWindows()) {
        window.destroy();
      }
    })
    .catch(() => undefined);
  await app.close();
}

export const test = base.extend<{
  userDataDir: string;
  launch: () => Promise<Started>;
  started: Started;
  window: Page;
  files: (name: string, content: string | Uint8Array) => string;
}>({
  // Playwright reads the fixtures used from the first parameter: {} = none
  // eslint-disable-next-line no-empty-pattern
  userDataDir: async ({}, use) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-e2e-"));
    await use(dir);
    fs.rmSync(dir, { recursive: true, force: true });
  },

  launch: async ({ userDataDir }, use) => {
    const running: ElectronApplication[] = [];

    await use(async () => {
      const app = await electron.launch({
        args: [MAIN, `--user-data-dir=${userDataDir}`, ...LINUX_ARGS],
      });
      running.push(app);

      const window = await app.firstWindow();
      const errors: string[] = [];
      window.on("console", (message) => {
        if (message.type() === "error") {
          errors.push(message.text());
        }
      });
      window.on("pageerror", (error) => errors.push(error.message));
      await window.getByRole("menubar").waitFor();

      return { app, window, errors };
    });

    for (const app of running) {
      await closeApp(app).catch(() => undefined);
    }
  },

  started: async ({ launch }, use) => {
    await use(await launch());
  },

  window: async ({ started }, use) => {
    await use(started.window);
  },

  // eslint-disable-next-line no-empty-pattern
  files: async ({}, use, testInfo) => {
    await use((name, content) => {
      const file = testInfo.outputPath(name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, content);
      return file;
    });
  },
});

export { expect };

/**
 * Opens a tab of the Properties Panel (lot 93, GUI_SPEC.md, Properties
 * Tabs): Printer (Printer, Material, Filament), Object (Object,
 * Transform, Analysis) or Settings (Print Preset, Recommendations)
 */
export async function openTab(
  window: Page,
  tab: "printer" | "object" | "settings",
): Promise<void> {
  const trigger = window.locator(`[data-properties-trigger="${tab}"]`);

  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-selected", "true");
}

/** Page of the Preferences window (lot 114) */
export type PreferencesPage = "general" | "plate" | "costs" | "project";

/**
 * Opens the Preferences window with Ctrl+, on this page, and returns the
 * window (lot 114)
 */
export async function openPreferences(
  window: Page,
  page: PreferencesPage,
): Promise<Locator> {
  const dialog = window.locator("[data-preferences]");

  // Not while a menu is open or closing (Ctrl+, does nothing there)
  await expect(window.getByRole("menu")).toHaveCount(0);
  await window.keyboard.press("Control+Comma");
  await expect(dialog).toBeVisible();
  const button = dialog.locator(`[data-preferences-page="${page}"]`);
  await button.click();
  await expect(button).toHaveAttribute("aria-current", "page");

  return dialog;
}

/**
 * Place of the unit of each field of a page of the Preferences window
 * (request of Noam, 2026-11-28, lot 114 v2): right after its label, one
 * space between them, on the same line; at the right of the label from
 * left to right, at its left from right to left (Hebrew). Gives one text
 * per field drawn wrong, and the number of fields measured.
 */
export async function unitPlacement(
  dialog: Locator,
): Promise<{ measured: number; wrong: string[] }> {
  return dialog.evaluate((root) => {
    const wrong: string[] = [];
    const labels = Array.from(
      root.querySelectorAll<HTMLElement>("[data-setting-label]"),
    ).filter((label) => label.offsetParent !== null);

    for (const label of labels) {
      const text = label.firstElementChild as HTMLElement;
      const unit = label.querySelector<HTMLElement>("[data-setting-unit]");
      const name = `${label.dataset.settingLabel ?? "?"} "${label.textContent ?? ""}"`;

      if (!unit) {
        wrong.push(`${name}: no unit`);
        continue;
      }

      const rtl = getComputedStyle(label).direction === "rtl";
      // The last line of the label, where the unit follows it
      const lines = Array.from(text.getClientRects());
      const last = lines[lines.length - 1];
      const box = unit.getBoundingClientRect();
      const middle = (r: DOMRect) => (r.top + r.bottom) / 2;
      const gap = rtl ? last.left - box.right : box.left - last.right;

      if (Math.abs(middle(last) - middle(box)) > 3) {
        wrong.push(`${name}: not on the line of the label`);
      } else if (gap < 0) {
        wrong.push(`${name}: on the wrong side of the label`);
      } else if (gap > 8) {
        wrong.push(`${name}: ${Math.round(gap)} px from the label`);
      }
    }

    return { measured: labels.length, wrong };
  });
}

/** Closes the Preferences window with its Close button */
export async function closePreferences(window: Page): Promise<void> {
  const dialog = window.locator("[data-preferences]");

  await dialog.locator('[data-slot="dialog-footer"] button').click();
  await expect(dialog).toHaveCount(0);
}

/** Imports files with the Import button of the toolbar (file dialog) */
export async function importFiles(
  window: Page,
  files: string[],
): Promise<void> {
  const chooser = window.waitForEvent("filechooser");
  await window
    .getByRole("toolbar", { name: en["toolbar.title"] })
    .getByRole("button", { name: en["toolbar.import"] })
    .click();
  await (await chooser).setFiles(files);
}

/** Field of the Transform section, as "Position X" (row and axis) */
export function transformField(
  window: Page,
  row: "position" | "rotation" | "scale" | "size",
  axis: "x" | "y" | "z",
) {
  return window.getByRole("textbox", {
    name: `${en[`transform.${row}`]} ${axis.toUpperCase()}`,
    exact: true,
  });
}

/** Number of objects shown in the status bar */
export async function expectObjectCount(
  window: Page,
  count: number,
): Promise<void> {
  // The status bar shows "Objects: 2" (label and value in two elements)
  await expect(window.getByRole("contentinfo")).toContainText(
    new RegExp(`${en["statusBar.objectCount"]}:\\s*${count}(?!\\d)`),
  );
}

/** Rows of the Object Panel */
export function objectRows(window: Page) {
  return window
    .getByRole("list", { name: en["objects.title"] })
    .getByRole("listitem");
}
