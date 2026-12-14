/**
 * SlicyWeb
 * Performance Tests (npm run test:perf)
 *
 * Phase 16, subject 6 (lot 160, ADR-046; decision 167 of Noam, Q1 to Q3
 * A): the targets of PERFORMANCE_SPEC.md measured in the built
 * application, on the PC where the command runs (the PC of Noam, at the
 * closure of subject 6). Not part of npm run test:e2e.
 * - each start, until the Printer tab is ready: less than 3 s (3 starts);
 * - a binary STL of 50 MB (1 million triangles, a sphere) imported in less
 *   than 2 s, analyzed in less than 5 s, the orientation optimized in
 *   less than 5 s; all the processes of SlicyWeb then use less than 2 GB;
 * - the automatic save of this object in less than 1 s, and its recovery
 *   after a forced close in less than 3 s;
 * - a binary STL of 500 MB (10 million triangles): import and memory
 *   noted only, never a failure (Q2 A).
 * Not measured automatically (Q1 A): the images per second of the
 * viewport (the tests draw without a graphics card) and the warm start of
 * less than 1 s (each start of Electron starts the whole program again).
 * The STL files are written during the test and removed after it.
 *
 * Based on:
 * - PERFORMANCE_SPEC.md (Startup, STL Loading, Memory, Analysis,
 *   Optimization, Auto Save Performance)
 * - TEST_PLAN.md (Performance Tests)
 */

import fs from "node:fs";
import path from "node:path";

import type { ElectronApplication, Page } from "@playwright/test";

import en from "../../public/locales/en.json";

import {
  closeApp,
  expect,
  expectObjectCount,
  importFiles,
  killApp,
  openTab,
  test,
} from "../e2e/fixtures";

import { record, since } from "./perfSupport";
import { writeSphereStl } from "./sphereStl";

/** Megabytes used by all the processes of SlicyWeb (working set) */
async function memoryMegabytes(app: ElectronApplication): Promise<number> {
  const kilobytes = await app.evaluate(({ app: electronApp }) =>
    electronApp
      .getAppMetrics()
      .reduce((sum, metric) => sum + metric.memory.workingSetSize, 0),
  );

  return kilobytes / 1024;
}

/** Imports one file and returns the seconds until the object is shown */
async function timedImport(window: Page, file: string): Promise<number> {
  const chooser = window.waitForEvent("filechooser");

  await window
    .getByRole("toolbar", { name: en["toolbar.title"] })
    .getByRole("button", { name: en["toolbar.import"] })
    .click();

  const start = performance.now();

  await (await chooser).setFiles(file);
  await expectObjectCount(window, 1);

  return since(start);
}

/** Waits for "Analysis: Up to date" in the status bar */
async function analysisDone(window: Page, timeout: number): Promise<void> {
  await expect(window.getByRole("contentinfo")).toContainText(
    `${en["statusBar.analysisStatus"]}:${en["result.generated"]}`,
    { timeout },
  );
}

test("each start in less than 3 s", async ({ launch }, testInfo) => {
  for (let run = 1; run <= 3; run++) {
    const start = performance.now();
    const { app, window } = await launch();

    await expect(window.getByLabel(en["printer.selector"])).toBeVisible();
    record(testInfo, `Start ${run} of 3`, 3, "s", since(start));
    await closeApp(app);
  }
});

test("STL of 50 MB: import, analysis, memory, optimization", async ({
  window,
  started,
}, testInfo) => {
  test.setTimeout(5 * 60_000);

  const file = testInfo.outputPath("sphere-1m.stl");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await writeSphereStl(file, 1_000_000);

  try {
    const imported = await timedImport(window, file);
    record(
      testInfo,
      "Import of an STL of 50 MB (1M triangles)",
      2,
      "s",
      imported,
    );

    const analysisStart = performance.now();
    await analysisDone(window, 120_000);
    record(testInfo, "Analysis of 1M triangles", 5, "s", since(analysisStart));

    record(
      testInfo,
      "Memory, normal session (1M triangles)",
      2048,
      "MB",
      await memoryMegabytes(started.app),
    );

    // The optimization needs a printer and a material
    await openTab(window, "printer");
    await window.getByLabel(en["printer.selector"]).selectOption("prusa_mk4s");
    await window.getByLabel(en["material.selector"]).selectOption("pla");

    const optimize = window
      .getByRole("toolbar", { name: en["toolbar.title"] })
      .getByRole("button", { name: en["toolbar.optimize"] });
    await expect(optimize).not.toHaveAttribute("aria-disabled", "true", {
      timeout: 120_000,
    });

    const optimizationStart = performance.now();
    await optimize.click();
    await expect(window.locator("[data-optimization-message]")).toBeVisible({
      timeout: 120_000,
    });
    record(
      testInfo,
      "Optimization of 1M triangles",
      5,
      "s",
      since(optimizationStart),
    );
  } finally {
    fs.rmSync(file, { force: true });
  }
});

test("automatic save and recovery of 1M triangles", async ({
  userDataDir,
  launch,
}, testInfo) => {
  test.setTimeout(5 * 60_000);

  // Automatic save every 5 seconds (the shortest interval)
  fs.writeFileSync(
    path.join(userDataDir, "settings.json"),
    JSON.stringify({
      preferences: {
        theme: "dark",
        language: "en",
        units: "metric",
        project: { autoSave: true, autoSaveInterval: 5 },
      },
    }),
  );

  const file = testInfo.outputPath("sphere-1m.stl");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await writeSphereStl(file, 1_000_000);

  try {
    const first = await launch();

    // The time of the writing of the copy, in the main process
    await first.app.evaluate(({ ipcMain }) => {
      const handlers = (
        ipcMain as unknown as {
          _invokeHandlers: Map<string, (...args: unknown[]) => unknown>;
        }
      )._invokeHandlers;
      const handler = handlers.get("project:autosave");
      const state = globalThis as unknown as { __autosave: number[] };

      state.__autosave = [];

      if (handler) {
        handlers.set("project:autosave", async (...args: unknown[]) => {
          const start = performance.now();
          const result = await handler(...args);
          state.__autosave.push((performance.now() - start) / 1000);
          return result;
        });
      }
    });

    await importFiles(first.window, [file]);
    await expectObjectCount(first.window, 1);
    await analysisDone(first.window, 120_000);

    await expect
      .poll(
        () =>
          first.app.evaluate(
            () =>
              (globalThis as unknown as { __autosave: number[] }).__autosave
                .length,
          ),
        { timeout: 60_000 },
      )
      .toBeGreaterThan(0);

    const durations = await first.app.evaluate(
      () => (globalThis as unknown as { __autosave: number[] }).__autosave,
    );
    record(testInfo, "Automatic save of 1M triangles", 1, "s", durations[0]);

    // Forced close, then the recovery at the next start
    await killApp(first.app);

    const second = await launch();
    const dialog = second.window.locator("[data-recovery]");
    await expect(dialog).toBeVisible();

    const recoveryStart = performance.now();
    await dialog
      .getByRole("button", { name: en["project.recovery.restore"] })
      .click();
    await expectObjectCount(second.window, 1);
    record(testInfo, "Recovery of 1M triangles", 3, "s", since(recoveryStart));
  } finally {
    fs.rmSync(file, { force: true });
  }
});

test("STL of 500 MB: noted only", async ({ window, started }, testInfo) => {
  test.setTimeout(20 * 60_000);

  const file = testInfo.outputPath("sphere-10m.stl");
  fs.mkdirSync(path.dirname(file), { recursive: true });

  try {
    await writeSphereStl(file, 10_000_000);

    let imported: number | null = null;
    let note: string | undefined;

    try {
      imported = await Promise.race([
        timedImport(window, file),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("over 10 minutes")), 10 * 60_000),
        ),
      ]);
    } catch (error) {
      note = (error as Error).message.split("\n")[0];
    }

    record(
      testInfo,
      "Import of an STL of 500 MB (10M triangles)",
      10,
      "s",
      imported,
      { strict: false, note },
    );

    let memory: number | null = null;

    try {
      memory = await memoryMegabytes(started.app);
    } catch (error) {
      note = (error as Error).message.split("\n")[0];
    }

    record(
      testInfo,
      "Memory, heavy session (10M triangles)",
      8192,
      "MB",
      memory,
      { strict: false, note },
    );
  } finally {
    fs.rmSync(file, { force: true });
  }
});
