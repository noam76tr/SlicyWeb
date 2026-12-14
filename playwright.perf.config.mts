/**
 * SlicyWeb
 * Playwright Configuration Of The Performance Tests
 *
 * Performance tests of tests/perf/ (lot 160, ADR-046 subject 6, decision
 * 167 Q3 A), run on the built Electron application, apart from the
 * end-to-end tests: npm run test:perf (builds the application, then
 * measures the targets of PERFORMANCE_SPEC.md and shows a table).
 *
 * Based on:
 * - PERFORMANCE_SPEC.md
 * - TEST_PLAN.md (Performance Tests)
 */

import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/perf",
  testMatch: "**/*.spec.ts",
  // One Electron window at a time, nothing else running beside it
  workers: 1,
  fullyParallel: false,
  timeout: 120_000,
  expect: { timeout: 30_000 },
  retries: 0,
  reporter: [["list"], ["./tests/perf/PerfReporter.ts"]],
  outputDir: "test-results-perf",
  use: {
    trace: "off",
    screenshot: "only-on-failure",
  },
});
