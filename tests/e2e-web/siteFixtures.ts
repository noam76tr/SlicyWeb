/**
 * SlicyWeb
 * Online Version End-To-End Fixtures
 *
 * Opens the site of dist/web/: at the first visit of a test (a new
 * browser profile), the user licence is accepted (lot 174, decision 175
 * Q28 A), then the window of SlicyWeb is shown.
 *
 * notYetPublished (lot 189, ADR-050): the answer "not found" (HTTP 404)
 * of the folder filament-systems/ of the profile repository, until the
 * profiles v1.5.0 are published; the browser writes it in the console,
 * SlicyWeb keeps the filament systems of the application (notPublished).
 *
 * Based on:
 * - TEST_PLAN.md (Online Version)
 */

import { expect, type ConsoleMessage, type Page } from "@playwright/test";

import en from "../../public/locales/en.json";

/** Clicks "I accept" when the licence is asked, then waits for the window */
export async function passLicense(page: Page): Promise<void> {
  const accept = page.getByRole("button", { name: en["web.license.accept"] });
  const menubar = page.getByRole("menubar");

  await expect(accept.or(menubar)).toBeVisible();
  if (await accept.isVisible()) {
    await accept.click();
  }
  await expect(menubar).toBeVisible();
}

/** Opens the site, the licence accepted */
export async function openSite(page: Page): Promise<void> {
  await page.goto("./");
  await passLicense(page);
}

/**
 * True for the message of the browser about filament-systems/ not yet
 * published in the profile repository (HTTP 404, lot 189)
 */
export function notYetPublished(message: ConsoleMessage): boolean {
  return (
    message.text().includes("status of 404") &&
    message
      .location()
      .url.includes("/noam76tr/slicyweb-profiles/main/filament-systems/")
  );
}
