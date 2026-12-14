/**
 * SlicyWeb
 * Performance Reporter (lot 160)
 *
 * Shows the table of npm run test:perf at the end: each target of
 * PERFORMANCE_SPEC.md, its limit, the measure and the result, and writes
 * it into test-results-perf/performance.json. The measures come from
 * the annotations "performance" of the tests (perfSupport.ts).
 */

import fs from "node:fs";
import path from "node:path";

import type {
  FullConfig,
  Reporter,
  TestCase,
  TestResult,
} from "@playwright/test/reporter";

import type { Measure } from "./perfSupport";

export default class PerfReporter implements Reporter {
  private readonly measures: Measure[] = [];
  private outputDir = "test-results-perf";

  onBegin(config: FullConfig): void {
    this.outputDir = config.projects[0]?.outputDir ?? this.outputDir;
  }

  onTestEnd(_test: TestCase, result: TestResult): void {
    for (const annotation of result.annotations) {
      if (annotation.type === "performance" && annotation.description) {
        this.measures.push(JSON.parse(annotation.description) as Measure);
      }
    }
  }

  onEnd(): void {
    const rows = this.measures.map((measure) => [
      measure.target,
      `${measure.limit} ${measure.unit}`,
      measure.value === null ? "-" : `${measure.value} ${measure.unit}`,
      measure.value === null
        ? `NOT MEASURED${measure.note ? ` (${measure.note})` : ""}`
        : measure.pass
          ? "passed"
          : measure.strict
            ? "MISSED"
            : "over (noted only)",
    ]);
    const header = ["Target", "Limit", "Measure", "Result"];
    const widths = header.map((title, column) =>
      Math.max(title.length, ...rows.map((row) => row[column].length)),
    );
    const line = (cells: string[]) =>
      cells.map((cell, column) => cell.padEnd(widths[column])).join(" | ");

    console.log(`\nPerformance (PERFORMANCE_SPEC.md)\n`);
    console.log(line(header));
    console.log(widths.map((width) => "-".repeat(width)).join("-|-"));

    for (const row of rows) {
      console.log(line(row));
    }

    fs.mkdirSync(this.outputDir, { recursive: true });
    fs.writeFileSync(
      path.join(this.outputDir, "performance.json"),
      `${JSON.stringify(this.measures, null, 2)}\n`,
    );
  }

  printsToStdio(): boolean {
    return false;
  }
}
