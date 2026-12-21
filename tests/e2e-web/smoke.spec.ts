/**
 * SlicyWeb
 * Online Version Smoke Tests
 *
 * The essentials of the site in every engine (lot 177, Phase 18 subject
 * 4; decision 175 Q26 A, decision 183 Q38 A), tagged @smoke: run in
 * Chromium with npm run test:e2e:web, and in Firefox and WebKit (the
 * engine of Safari) with npm run test:e2e:web:smoke:
 * - the licence at the first visit, then the window of SlicyWeb;
 * - an STL file imported with the file dialog of the browser;
 * - Save As downloads the project (no Save window outside Chrome and
 *   Edge), Open reads it back.
 * Only the errors of the page fail a test (the messages of each browser
 * in its console differ).
 *
 * Based on:
 * - TEST_PLAN.md (Online Version)
 * - DECISIONS.md (ADR-048)
 */

import { expect, test, type Page } from "@playwright/test";

import en from "../../public/locales/en.json";
import { cubeStl } from "../e2e/fixtures";

import { passLicense } from "./siteFixtures";

/** Errors thrown in the page */
function pageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

function objectCount(page: Page, count: number) {
  return expect(page.getByRole("contentinfo")).toContainText(
    new RegExp(`${en["statusBar.objectCount"]}:\\s*${count}(?!\\d)`),
  );
}

async function fileMenu(page: Page, key: keyof typeof en): Promise<void> {
  await page
    .getByRole("menuitem", { name: en["menu.file"], exact: true })
    .click();
  await page.getByRole("menuitem", { name: en[key] }).click();
  await expect(page.getByRole("menu")).toHaveCount(0);
}

test.use({ locale: "en-US" });

test(
  "the licence at the first visit, then SlicyWeb",
  { tag: "@smoke" },
  async ({ page }) => {
    const errors = pageErrors(page);
    await page.goto("./");

    await expect(
      page.getByRole("heading", { name: en["web.license.title"] }),
    ).toBeVisible();
    await page.getByRole("button", { name: en["web.license.accept"] }).click();
    await expect(page.getByRole("menubar")).toBeVisible();
    expect(errors).toEqual([]);
  },
);

test(
  "imports an STL file, saves it (download) and opens it again",
  { tag: "@smoke" },
  async ({ page }, testInfo) => {
    const errors = pageErrors(page);
    // Chromium: as Firefox and Safari, without the Save window
    await page.addInitScript(() => {
      for (const name of ["showOpenFilePicker", "showSaveFilePicker"]) {
        Object.defineProperty(window, name, {
          value: undefined,
          configurable: true,
        });
      }
    });
    await page.goto("./");
    await passLicense(page);

    const chooser = page.waitForEvent("filechooser");
    await page
      .getByRole("toolbar", { name: en["toolbar.title"] })
      .getByRole("button", { name: en["toolbar.import"] })
      .click();
    await (
      await chooser
    ).setFiles({
      name: "cube.stl",
      mimeType: "model/stl",
      buffer: Buffer.from(cubeStl("cube", 20)),
    });
    await objectCount(page, 1);

    const download = page.waitForEvent("download");
    await fileMenu(page, "project.saveAs");
    const saved = await download;
    expect(saved.suggestedFilename()).toMatch(/\.wyproj$/);
    const projectFile = testInfo.outputPath(saved.suggestedFilename());
    await saved.saveAs(projectFile);

    // The notice of the first save, then a new project
    const notice = page.locator("[data-download-notice]");
    await expect(notice).toBeVisible();
    await notice
      .getByRole("button", { name: en["project.downloadNotice.ok"] })
      .click();
    await fileMenu(page, "project.new");
    await objectCount(page, 0);

    const open = page.waitForEvent("filechooser");
    await fileMenu(page, "project.open");
    await (await open).setFiles(projectFile);
    await objectCount(page, 1);
    expect(errors).toEqual([]);
  },
);
