/**
 * SlicyWeb
 * Help Menu End-To-End Tests
 *
 * Phase 16, subject 5 (lot 157, ADR-046; decision 165 of Noam, Q1 to
 * Q14 A):
 * - F1 and Help > Documentation open the manual in a window of SlicyWeb:
 *   11 sections in the table of contents (lot 174: SlicyWeb online and
 *   Privacy), one section shown, a link of the
 *   text opens its section, Escape closes (Q4, Q5, Q7, Q8 A); F1 is shown
 *   in the menu;
 * - the manual in French, and in Hebrew with the table of contents on the
 *   right (Q5 A, Q9 A);
 * - Help > Release Notes: SlicyWeb 1.0.0 first (Q10 A);
 * - Help > About: version, Electron, Chromium and Node.js, the address of
 *   SlicyWeb online (lot 177), Copy
 *   Information, the page of the versions in the browser, the licence,
 *   the open-source components and their texts, LICENSES.chromium.html
 *   (Q13, Q14 A);
 * - "SlicyWeb X is installed." at the first start of a newer version
 *   only, with What's New (Q11 A).
 *
 * The browser and the program of LICENSES.chromium.html are replaced by
 * test functions (shell.openExternal, shell.openPath): nothing is opened.
 *
 * Based on:
 * - GUI_SPEC.md (Help Menu, About Window, Update Bar)
 * - TEST_PLAN.md (End-To-End Testing)
 */

import fs from "node:fs";
import path from "node:path";

import type { ElectronApplication, Page } from "@playwright/test";

import en from "../../public/locales/en.json";
import fr from "../../public/locales/fr.json";
import he from "../../public/locales/he.json";
import packageJson from "../../package.json";

import { expect, test } from "./fixtures";

const SECTIONS = [
  "install",
  "printer",
  "import",
  "analysis",
  "export",
  "project",
  "profiles",
  "shortcuts",
  "online",
  "privacy",
  "faq",
];

/** The browser and shell.openPath write what they would open */
async function fakeShell(app: ElectronApplication): Promise<void> {
  await app.evaluate(({ shell }) => {
    const state = globalThis as unknown as { __opened: string[] };

    state.__opened = [];
    shell.openExternal = async (url: string) => {
      state.__opened.push(url);
    };
    shell.openPath = async (filePath: string) => {
      state.__opened.push(filePath);
      return "";
    };
  });
}

async function opened(app: ElectronApplication): Promise<string[]> {
  return app.evaluate(
    () => (globalThis as unknown as { __opened: string[] }).__opened,
  );
}

async function helpItem(window: Page, name: string): Promise<void> {
  await window.getByRole("menuitem", { name: en["menu.help"] }).click();
  await window.getByRole("menuitem", { name }).click();
}

async function chooseLanguage(
  window: Page,
  language: "french" | "hebrew",
): Promise<void> {
  await window.getByRole("menuitem", { name: en["menu.language"] }).click();
  await window
    .getByRole("menuitemradio", { name: en[`language.${language}`] })
    .click();
  await expect(window.getByRole("menu")).toHaveCount(0);
}

test("F1 opens the manual: 11 sections, one shown, links, Escape closes", async ({
  window,
  started,
}) => {
  // F1 is shown next to Documentation
  await window.getByRole("menuitem", { name: en["menu.help"] }).click();
  await expect(
    window.getByRole("menuitem", { name: en["help.documentation"] }),
  ).toContainText("F1");
  await window.keyboard.press("Escape");
  await expect(window.getByRole("menu")).toHaveCount(0);

  await window.keyboard.press("F1");
  const dialog = window.locator('[data-help-window="manual"]');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading").first()).toHaveText(
    en["help.documentation"],
  );

  const toc = dialog.getByRole("navigation", { name: en["help.contents"] });
  const entries = toc.locator("[data-help-section]");
  await expect(entries).toHaveCount(SECTIONS.length);
  expect(
    await entries.evaluateAll((buttons) =>
      buttons.map((button) => button.getAttribute("data-help-section")),
    ),
  ).toEqual(SECTIONS);

  // The first section, with the message of Windows
  const content = dialog.locator("[data-help-content]");
  await expect(content).toHaveAttribute("data-help-content", "install");
  await expect(content).toContainText("Windows protected your PC");
  await expect(content).toContainText("Run anyway");

  // A line of the table of contents, then a link of the text
  await toc.locator('[data-help-section="faq"]').click();
  await expect(content).toHaveAttribute("data-help-content", "faq");
  await expect(toc.locator('[data-help-section="faq"]')).toHaveAttribute(
    "aria-current",
    "page",
  );
  await content.locator('[data-help-link="export"]').click();
  await expect(content).toHaveAttribute("data-help-content", "export");
  await expect(content).toContainText("OrcaSlicer");

  // F1 again inside the window does nothing; Escape closes it
  await window.keyboard.press("F1");
  await window.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  // The menu opens it too, on the first section
  await helpItem(window, en["help.documentation"]);
  await expect(content).toHaveAttribute("data-help-content", "install");
  expect(started.errors).toEqual([]);
});

test("the manual follows the language: French, Hebrew with the contents on the right", async ({
  window,
  started,
}) => {
  await chooseLanguage(window, "french");
  await window.keyboard.press("F1");
  let dialog = window.locator('[data-help-window="manual"]');
  await expect(dialog.getByRole("heading").first()).toHaveText(
    fr["help.documentation"],
  );
  await expect(dialog.locator('[data-help-section="install"]')).toHaveText(
    "Installer SlicyWeb",
  );
  await expect(dialog.locator("[data-help-content]")).toContainText(
    "Windows a protégé votre ordinateur",
  );
  await window.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await window.getByRole("menuitem", { name: fr["menu.language"] }).click();
  await window
    .getByRole("menuitemradio", { name: fr["language.hebrew"] })
    .click();
  await expect(window.getByRole("menu")).toHaveCount(0);
  await window.keyboard.press("F1");
  dialog = window.locator('[data-help-window="manual"]');
  await expect(dialog.getByRole("heading").first()).toHaveText(
    he["help.documentation"],
  );
  await expect(dialog.locator('[data-help-section="install"]')).toHaveText(
    "התקנת SlicyWeb",
  );

  // Hebrew: the table of contents on the right of the text
  const toc = await dialog
    .getByRole("navigation", { name: he["help.contents"] })
    .boundingBox();
  const content = await dialog.locator("[data-help-content]").boundingBox();
  expect(toc && content && toc.x > content.x).toBe(true);
  expect(started.errors).toEqual([]);
});

test("Release Notes: the version of SlicyWeb first; 1.0.0, what it does and its limits", async ({
  window,
  started,
}) => {
  await helpItem(window, en["help.releaseNotes"]);
  const dialog = window.locator('[data-help-window="releaseNotes"]');
  await expect(dialog).toBeVisible();
  // The newest section is the version of package.json (lot 167: 1.0.1)
  await expect(dialog.locator("[data-help-section]").first()).toHaveText(
    `SlicyWeb ${packageJson.version}`,
  );
  await dialog.locator('[data-help-section="v1.0.0"]').click();
  const content = dialog.locator("[data-help-content]");
  await expect(content).toContainText("What SlicyWeb 1.0 does");
  await expect(content).toContainText("Known limits");
  await expect(content).toContainText("The installer is not signed");
  await dialog.getByRole("button", { name: en["action.close"] }).last().click();
  await expect(dialog).toHaveCount(0);
  expect(started.errors).toEqual([]);
});

test("About: versions, Copy Information, the page of the versions, the licence and the components", async ({
  window,
  started,
}) => {
  const { app } = started;
  await fakeShell(app);

  await helpItem(window, en["help.about"]);
  const dialog = window.locator("[data-about]");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("[data-about-version]")).toHaveText(
    `SlicyWeb version ${packageJson.version}`,
  );
  const versions = await app.evaluate(() => process.versions);
  const runtime = dialog.locator("[data-about-runtime]");
  await expect(runtime).toContainText(`Electron${versions.electron}`);
  await expect(runtime).toContainText(`Chromium${versions.chrome}`);
  await expect(runtime).toContainText(`Node.js${versions.node}`);

  // Copy Information
  await dialog.getByRole("button", { name: en["about.copyInfo"] }).click();
  await expect(dialog.getByRole("status")).toHaveText(en["about.copied"]);
  const copied = await app.evaluate(({ clipboard }) => clipboard.readText());
  expect(copied).toContain(`SlicyWeb ${packageJson.version}`);
  expect(copied).toContain(`Electron ${versions.electron}`);
  expect(copied).toContain(`Chromium ${versions.chrome}`);

  // The page of the versions, always shown, opened in the browser
  await dialog.locator("[data-about-releases]").click();
  await expect
    .poll(() => opened(app))
    .toEqual(["https://github.com/noam76tr/slicyweb-releases/releases"]);

  // SlicyWeb online, opened in the browser (lot 177, Q39 A)
  await dialog.locator("[data-about-site]").click();
  await expect
    .poll(() => opened(app))
    .toEqual([
      "https://github.com/noam76tr/slicyweb-releases/releases",
      "https://slicyweb.pages.dev/",
    ]);

  // Licence: the text of the installer, in English
  await dialog.getByRole("button", { name: en["about.license"] }).click();
  const license = dialog.locator("pre");
  await expect(license).toContainText("SLICYWEB END-USER LICENCE");
  await expect(license).toContainText("the English text prevails");

  // Open-source components: the list, a text, the Chromium licences
  await dialog.getByRole("button", { name: en["about.components"] }).click();
  const three = dialog.locator('[data-about-component="three"]');
  await expect(three).toBeVisible();
  await expect(three).toContainText("MIT");
  await expect(
    dialog.locator('[data-about-component="electron"]'),
  ).toBeVisible();
  await expect(
    dialog.locator(
      '[data-about-component="@fontsource-variable/noto-sans-hebrew"]',
    ),
  ).toContainText("OFL-1.1");
  await three.click();
  await expect(dialog.locator("pre")).toContainText(
    "Permission is hereby granted",
  );
  await dialog.getByRole("button", { name: en["about.back"] }).click();
  await dialog.locator("[data-about-chromium]").click();
  await expect.poll(async () => (await opened(app)).length).toBe(3);
  const chromium = (await opened(app))[2];
  expect(path.basename(chromium)).toBe("LICENSES.chromium.html");
  expect(fs.existsSync(chromium)).toBe(true);

  await window.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  expect(started.errors).toEqual([]);
});

test("SlicyWeb X is installed: at the first start of a newer version only, What's New", async ({
  launch,
  userDataDir,
}) => {
  const versionFile = path.join(userDataDir, "last-version.json");

  // First installation: no bar, the version is written
  const first = await launch();
  await expect(first.window.getByRole("menubar")).toBeVisible();
  await expect(
    first.window.locator('[data-update-bar="installed"]'),
  ).toHaveCount(0);
  await expect.poll(() => fs.existsSync(versionFile)).toBe(true);
  expect(JSON.parse(fs.readFileSync(versionFile, "utf8"))).toEqual({
    version: packageJson.version,
  });
  await first.app.close();

  // An older version was started last: the bar, What's New
  fs.writeFileSync(versionFile, JSON.stringify({ version: "0.9.0" }));
  const second = await launch();
  const bar = second.window.locator('[data-update-bar="installed"]');
  await expect(bar).toHaveText(
    new RegExp(
      en["update.installed"]
        .replace("{version}", packageJson.version)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    ),
  );
  // Nothing opens by itself
  await expect(second.window.locator("[data-help-window]")).toHaveCount(0);
  await bar.getByRole("button", { name: en["update.whatsNew"] }).click();
  await expect(
    second.window.locator('[data-help-window="releaseNotes"]'),
  ).toBeVisible();
  await expect(bar).toHaveCount(0);
  expect(second.errors).toEqual([]);
  await second.app.close();

  // The next start: no bar
  const third = await launch();
  await expect(third.window.getByRole("menubar")).toBeVisible();
  await third.window.waitForTimeout(1000);
  await expect(
    third.window.locator('[data-update-bar="installed"]'),
  ).toHaveCount(0);
});
