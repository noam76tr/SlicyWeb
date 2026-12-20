/**
 * SlicyWeb
 * Online Version End-To-End Fixtures
 *
 * Opens the site of dist/web/: at the first visit of a test (a new
 * browser profile), the user licence is accepted (lot 174, decision 175
 * Q28 A), then the window of SlicyWeb is shown.
 *
 * Based on:
 * - TEST_PLAN.md (Online Version)
 */

import { expect, type Page } from "@playwright/test";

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
