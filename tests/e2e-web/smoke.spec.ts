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
 * Lot 177 v2: when the site shows a page instead of the licence (this
 * browser cannot run SlicyWeb, SlicyWeb could not start...), the test
 * fails at once with the name of the page and its line "Missing: ...";
 * a failed test writes the errors of the console of the page in the
 * report, and attaches them.
 * Lot 177 v3: WebKit of Playwright for Windows is not Safari and has no
 * Ed25519 in Web Crypto; it runs only the test tagged @webkit: either
 * SlicyWeb starts (WebKit with Ed25519, as Safari 17), or the page "This
 * browser cannot run SlicyWeb" shows, with the link to the Windows
 * version and the line "Missing: Ed25519 (Web Crypto)", nothing else.
 *
 * Based on:
 * - TEST_PLAN.md (Online Version)
 * - DECISIONS.md (ADR-048)
 */

import { expect, test, type Page, type TestInfo } from "@playwright/test";

import en from "../../public/locales/en.json";
import { cubeStl } from "../e2e/fixtures";

import { passLicense } from "./siteFixtures";

/** Errors thrown in the page */
function pageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

/** Errors written to the console, for the report of a failed test */
const consoleLog = new WeakMap<Page, string[]>();

test.beforeEach(({ page }) => {
  const lines: string[] = [];
  consoleLog.set(page, lines);
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      lines.push(`[${message.type()}] ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => lines.push(`[pageerror] ${error.message}`));
  page.on("crash", () => lines.push("[crash] the page crashed"));
});

test.afterEach(async ({ page }, testInfo: TestInfo) => {
  if (testInfo.status === testInfo.expectedStatus) {
    return;
  }
  const lines = consoleLog.get(page) ?? [];
  const text = lines.length > 0 ? lines.join("\n") : "(nothing)";
  console.log(`Console of the page (${testInfo.project.name}):\n${text}`);
  await testInfo.attach("console", { body: text, contentType: "text/plain" });
});

/**
 * Opens the site and waits for the licence: fails at once, with what is
 * missing, when the site shows another page
 */
async function openToLicense(page: Page, browserName: string): Promise<void> {
  await page.goto("./");
  const license = page.getByRole("heading", { name: en["web.license.title"] });
  const other = page.locator(
    "[data-startup-page]:not([data-startup-page='license'])",
  );

  await expect(license.or(other)).toBeVisible();
  if (await other.isVisible()) {
    const kind = await other.getAttribute("data-startup-page");
    const missing = page.locator("[data-startup-missing]");
    const detail =
      (await missing.count()) > 0 ? await missing.innerText() : "(no list)";
    throw new Error(
      `SlicyWeb did not start in ${browserName}: page "${kind}", ${detail}`,
    );
  }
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
  async ({ page, browserName }) => {
    const errors = pageErrors(page);
    await openToLicense(page, browserName);

    await page.getByRole("button", { name: en["web.license.accept"] }).click();
    await expect(page.getByRole("menubar")).toBeVisible();
    expect(errors).toEqual([]);
  },
);

test(
  "imports an STL file, saves it (download) and opens it again",
  { tag: "@smoke" },
  async ({ page, browserName }, testInfo) => {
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
    await openToLicense(page, browserName);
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

// Lot 179 (Phase 19 subject 1; Noam, 2026-12-21): Ctrl+I is left to the
// page in Chrome, Edge and Firefox: SlicyWeb opens its own file dialog
// (STL and 3MF), the browser does nothing of its own (no Page Info in
// Firefox, no other tab or window)
test(
  "Ctrl+I opens the import of SlicyWeb, not a window of the browser",
  { tag: "@smoke" },
  async ({ page, context, browserName }) => {
    const errors = pageErrors(page);
    await openToLicense(page, browserName);
    await passLicense(page);
    await expect(page.getByRole("menubar")).toBeVisible();

    // Read after SlicyWeb, at the end of the way of the key
    await page.evaluate(() => {
      window.addEventListener("keydown", (event) => {
        if (event.ctrlKey && event.code === "KeyI") {
          document.body.dataset.ctrlI = String(event.defaultPrevented);
        }
      });
    });

    const chooser = page.waitForEvent("filechooser");
    await page.keyboard.press("Control+i");
    const dialog = await chooser;
    expect(
      await dialog
        .element()
        .evaluate((input) => (input as HTMLInputElement).accept),
    ).toBe(".stl,.3mf");
    await expect(page.locator("body")).toHaveAttribute("data-ctrl-i", "true");

    await dialog.setFiles({
      name: "cube.stl",
      mimeType: "model/stl",
      buffer: Buffer.from(cubeStl("cube", 20)),
    });
    await objectCount(page, 1);
    expect(context.pages()).toHaveLength(1);
    expect(errors).toEqual([]);
  },
);

test(
  "SlicyWeb, or the page of the supported browsers without Ed25519 only",
  { tag: "@webkit" },
  async ({ page }) => {
    const errors = pageErrors(page);
    await page.goto("./");
    const license = page.getByRole("heading", {
      name: en["web.license.title"],
    });
    const unsupported = page.locator("[data-startup-page='browser']");

    await expect(license.or(unsupported)).toBeVisible();
    if (await unsupported.isVisible()) {
      await expect(
        page.getByRole("heading", { name: en["web.browser.title"] }),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: en["web.windowsVersion"] }),
      ).toBeVisible();
      await expect(page.locator("[data-startup-missing]")).toHaveText(
        `${en["web.missing"]} Ed25519 (Web Crypto)`,
      );
    } else {
      await page
        .getByRole("button", { name: en["web.license.accept"] })
        .click();
      await expect(page.getByRole("menubar")).toBeVisible();
    }
    expect(errors).toEqual([]);
  },
);
