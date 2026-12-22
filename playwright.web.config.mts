/**
 * SlicyWeb
 * Playwright Configuration (online version)
 *
 * End-to-end tests of tests/e2e-web/ (lot 171, ADR-048; decision 175
 * Q26 A), run in Chromium on the built site (dist/web/), served by
 * "vite preview" on http://localhost:4173/.
 *
 * Command: npm run test:e2e:web (builds the site, then runs the tests).
 * Once on a computer: npx playwright install chromium.
 * SLICYWEB_CHROMIUM: path of another Chromium to use (optional).
 *
 * Smoke set (lot 177, decision 183 Q38 A): the tests tagged @smoke run
 * in Firefox and WebKit (the engine of Safari) with
 * npm run test:e2e:web:smoke. Once on a computer:
 * npx playwright install firefox webkit (browsers of Playwright, apart
 * from those of the computer). Firefox gets WebGL forced (lot 177 v2);
 * npm run test:e2e:web:smoke -- --headed shows the browsers on screen.
 * WebKit runs only the test tagged @webkit (lot 177 v3).
 * Edge (lot 179): the tests tagged @smoke also run in the Microsoft Edge
 * of the computer (channel msedge, nothing to install on Windows 11),
 * among them Ctrl+I left to the page.
 *
 * Based on:
 * - TECH_STACK.md (Playwright)
 * - TEST_PLAN.md (End-To-End Testing, Online Version)
 */

import { defineConfig, devices } from "@playwright/test";

const executablePath = process.env.SLICYWEB_CHROMIUM;

export default defineConfig({
  testDir: "tests/e2e-web",
  testMatch: "**/*.spec.ts",
  workers: 1,
  fullyParallel: false,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  retries: 0,
  reporter: [["list"]],
  outputDir: "test-results/web",
  webServer: {
    command: "npx vite preview --mode web",
    url: "http://localhost:4173/",
    reuseExistingServer: false,
    timeout: 60_000,
  },
  use: {
    baseURL: "http://localhost:4173/",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: {
          ...(executablePath ? { executablePath } : {}),
          // Machines without a graphics card: the software renderer
          args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        },
      },
    },
    {
      name: "firefox",
      grep: /@smoke/,
      use: {
        ...devices["Desktop Firefox"],
        launchOptions: {
          firefoxUserPrefs: {
            // Lot 177 v2: WebGL even when Firefox refuses the graphics
            // card of the machine (headless, no graphics card, driver
            // blocked)
            "webgl.force-enabled": true,
            // Lot 177 v3: "Allow ... to store data in persistent storage?"
            // answered at once, by Block (SlicyWeb must start anyway)
            "dom.storageManager.prompt.testing": true,
            "dom.storageManager.prompt.testing.allow": false,
          },
        },
      },
    },
    {
      // Lot 179 (Phase 19 subject 1): Microsoft Edge installed on the PC
      // (Windows 11), the tests @smoke, as Firefox; Ctrl+I is left to
      // the page
      name: "edge",
      grep: /@smoke/,
      use: {
        ...devices["Desktop Edge"],
        channel: "msedge",
        launchOptions: {
          args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        },
      },
    },
    {
      name: "webkit",
      // Lot 177 v3: WebKit of Playwright for Windows has no Ed25519
      // (it is not Safari): the test of the page of the supported browsers
      grep: /@webkit/,
      use: { ...devices["Desktop Safari"] },
    },
  ],
});
