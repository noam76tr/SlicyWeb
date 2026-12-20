/**
 * SlicyWeb
 * Online Version End-To-End Tests
 *
 * The site of dist/web/ in Chromium (lot 171, ADR-048; decision 175):
 * - it opens SlicyWeb directly (Q5 A), without error in the console and
 *   without any refusal of the Content Security Policy (no eval() tried
 *   by Zod, lot 171 v2);
 * - the shipped printers are listed, from the files of the site (Q24 A);
 * - an STL file is imported with the Import button (file dialog of the
 *   browser);
 * - Refresh Profiles reads the repository slicyweb-profiles and checks
 *   its signatures in the browser (Q21 A); when the profiles in use are
 *   those of the repository, only the 4 index.json and their signatures
 *   are read (lot 171 v2); the profiles received are kept after the page
 *   is loaded again; generous waits for a slow PC;
 * - the preferences are kept in the browser: the language chosen is used
 *   again after the page is loaded again (Q24 A);
 * - one tab at a time (Q18 A): a second tab shows "already open", and
 *   "Use here" moves SlicyWeb to it;
 * - a browser without WebGL 2 gets the page "this browser cannot run
 *   SlicyWeb" in its language (Q10 A); a phone gets the page "SlicyWeb
 *   needs a computer" (Q2 A).
 *
 * Based on:
 * - TEST_PLAN.md (Online Version)
 * - DECISIONS.md (ADR-048)
 */

import { expect, test, type Page } from "@playwright/test";

import en from "../../public/locales/en.json";
import fr from "../../public/locales/fr.json";
import { cubeStl } from "../e2e/fixtures";

/** Errors written to the console of the page */
function consoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

/** Refusals of the Content Security Policy in the page */
async function watchPolicy(page: Page): Promise<() => Promise<string[]>> {
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { policyRefusals: string[] }).policyRefusals = seen;
    document.addEventListener("securitypolicyviolation", (event) => {
      seen.push(`${event.violatedDirective} ${event.blockedURI}`);
    });
  });
  return () =>
    page.evaluate(
      () => (window as unknown as { policyRefusals: string[] }).policyRefusals,
    );
}

async function openSite(page: Page): Promise<void> {
  await page.goto("./");
  await expect(page.getByRole("menubar")).toBeVisible();
}

test("opens SlicyWeb with the shipped printers and imports an STL file", async ({
  page,
}) => {
  const errors = consoleErrors(page);
  const policyRefusals = await watchPolicy(page);
  await openSite(page);

  await expect(
    page.getByRole("menubar").getByRole("menuitem").first(),
  ).toHaveText(en["menu.file"]);

  // The printers of data/printers/, read from app-data.json
  const printers = await page.evaluate(async () => {
    const answer = (await window.slicyWeb.invoke("printer:getAll")) as {
      data: { printers: unknown[] };
    };
    return answer.data.printers.length;
  });
  expect(printers).toBeGreaterThanOrEqual(79);

  // The file dialog of the browser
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
  await expect(page.getByRole("contentinfo")).toContainText(
    new RegExp(`${en["statusBar.objectCount"]}:\\s*1(?!\\d)`),
  );

  expect(errors).toEqual([]);
  expect(await policyRefusals()).toEqual([]);
});

test("keeps the language chosen after the page is loaded again", async ({
  page,
}) => {
  const errors = consoleErrors(page);
  await openSite(page);

  await page.keyboard.press("Control+Comma");
  const dialog = page.locator("[data-preferences]");
  await expect(dialog).toBeVisible();
  await dialog.locator('[data-preferences-page="general"]').click();
  await dialog.getByLabel(en["language.title"]).selectOption("fr");
  await expect(
    dialog.getByRole("heading", { name: fr["preferences.title"] }),
  ).toBeVisible();
  await dialog.locator('[data-slot="dialog-footer"] button').click();
  await expect(dialog).toHaveCount(0);

  // Written in the browser (IndexedDB) before the page is loaded again
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          new Promise<boolean>((resolve) => {
            const open = indexedDB.open("slicyweb");
            open.onsuccess = () => {
              const read = open.result
                .transaction("files")
                .objectStore("files")
                .get("/userData/settings.json");
              read.onsuccess = () => {
                const text = read.result as unknown;
                const value =
                  typeof text === "string"
                    ? text
                    : new TextDecoder().decode(text as Uint8Array);
                resolve(value.includes('"fr"'));
                open.result.close();
              };
              read.onerror = () => resolve(false);
            };
            open.onerror = () => resolve(false);
          }),
      ),
    )
    .toBe(true);

  await page.reload();
  await expect(
    page.getByRole("menubar").getByRole("menuitem").first(),
  ).toHaveText(fr["menu.file"]);
  expect(errors).toEqual([]);
});

test("opens SlicyWeb in one tab at a time", async ({ context }) => {
  const first = await context.newPage();
  await openSite(first);

  const second = await context.newPage();
  await second.goto("./");
  await expect(
    second.getByRole("heading", { name: en["web.otherTab.title"] }),
  ).toBeVisible();
  await expect(second.getByRole("menubar")).toHaveCount(0);

  // "Use here": the first tab stops, SlicyWeb opens in the second one
  await second
    .getByRole("button", { name: en["web.otherTab.useHere"] })
    .click();
  await expect(second.getByRole("menubar")).toBeVisible();
  await expect(
    first.getByRole("heading", { name: en["web.otherTab.title"] }),
  ).toBeVisible();
  await expect(first.getByRole("menubar")).toHaveCount(0);
});

test("refreshes the profiles from the repository and keeps them", async ({
  page,
}) => {
  // A slow PC and a slow network: the check of the 4 lists, or their
  // download when the repository has newer profiles
  test.setTimeout(150_000);
  const errors = consoleErrors(page);
  let requests = 0;
  page.on("request", (request) => {
    if (request.url().includes("/noam76tr/slicyweb-profiles/")) {
      requests += 1;
    }
  });
  await openSite(page);

  await page
    .getByRole("menubar")
    .getByRole("menuitem", { name: en["menu.printer"] })
    .click();
  await page
    .getByRole("menuitem", { name: en["printer.refreshProfiles"] })
    .click();

  const status = page.getByRole("status");
  await expect(status).not.toHaveText(en["printer.profiles.checking"], {
    timeout: 90_000,
  });
  // Never "refused": the signatures are checked by the browser (Ed25519)
  const text = (await status.textContent()) ?? "";
  const updated = new RegExp(
    `^${en["printer.profiles.updated"]
      .replace(/[.()]/g, "\\$&")
      .replace("{tag}", "v\\d+\\.\\d+\\.\\d+")}$`,
  );
  expect(
    updated.test(text) ||
      [
        en["printer.profiles.upToDate"],
        en["printer.profiles.unreachable"],
      ].includes(text),
  ).toBe(true);

  if (text === en["printer.profiles.upToDate"]) {
    // Only the 4 index.json and their signatures, at the start and for
    // Refresh Profiles; never the profile files (lot 171 v2)
    expect(requests).toBeLessThanOrEqual(16);
  }

  if (updated.test(text)) {
    // The profiles of the repository, kept in the browser
    await page.reload();
    await expect(page.getByRole("menubar")).toBeVisible();
    const tag = text.match(/v\d+\.\d+\.\d+/)?.[0] ?? "";
    await expect(
      page.getByText(en["printer.profiles.repository"].replace("{tag}", tag)),
    ).toBeVisible();
  }

  // The printers stay available whatever the result
  await page
    .getByLabel(en["printer.selector"])
    .selectOption({ label: "X1 Carbon" });
  await expect(page.locator("footer")).toContainText("Bambu Lab X1 Carbon");
  expect(errors).toEqual([]);
});

test.describe("a browser without WebGL 2, in French", () => {
  test.use({ locale: "fr-FR" });

  test("gets the page of the supported browsers", async ({ page }) => {
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        kind: string,
        ...rest: unknown[]
      ) {
        return kind === "webgl2"
          ? null
          : (getContext as (...args: unknown[]) => unknown).call(
              this,
              kind,
              ...rest,
            );
      } as typeof getContext;
    });
    await page.goto("./");

    await expect(
      page.getByRole("heading", { name: fr["web.browser.title"] }),
    ).toBeVisible();
    await expect(page.getByText(fr["web.browser.text"])).toBeVisible();
    await expect(
      page.getByRole("link", { name: fr["web.windowsVersion"] }),
    ).toBeVisible();
    await expect(page.getByRole("menubar")).toHaveCount(0);
  });
});

test.describe("a phone", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });

  test("gets the page asking for a computer", async ({ page }) => {
    await page.goto("./");

    await expect(
      page.getByRole("heading", { name: en["web.device.title"] }),
    ).toBeVisible();
    await expect(page.getByRole("menubar")).toHaveCount(0);
  });
});
