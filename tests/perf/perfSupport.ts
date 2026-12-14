/**
 * SlicyWeb
 * Performance Test Support (lot 160)
 *
 * A measure of a target of PERFORMANCE_SPEC.md, kept as an annotation of
 * the test for PerfReporter.ts. A strict target missed fails the test
 * after every measure of the test is taken; a target "noted only"
 * (decision 167 Q2 A: the STL of 500 MB) never fails.
 */

import { expect, type TestInfo } from "@playwright/test";

export interface Measure {
  target: string;
  limit: number;
  unit: "s" | "MB";
  /** null: not measured (note says why) */
  value: number | null;
  strict: boolean;
  pass: boolean;
  note?: string;
}

/** Notes a measure; seconds and megabytes rounded to 2 and 0 decimals */
export function record(
  testInfo: TestInfo,
  target: string,
  limit: number,
  unit: Measure["unit"],
  value: number | null,
  options: { strict?: boolean; note?: string } = {},
): void {
  const rounded =
    value === null
      ? null
      : unit === "s"
        ? Math.round(value * 100) / 100
        : Math.round(value);
  const measure: Measure = {
    target,
    limit,
    unit,
    value: rounded,
    strict: options.strict ?? true,
    pass: rounded !== null && rounded < limit,
    ...(options.note ? { note: options.note } : {}),
  };

  testInfo.annotations.push({
    type: "performance",
    description: JSON.stringify(measure),
  });

  if (measure.strict) {
    expect
      .soft(rounded, `${target}: ${rounded} ${unit}, limit ${limit} ${unit}`)
      .not.toBeNull();
    expect
      .soft(rounded ?? Infinity, `${target}: limit ${limit} ${unit}`)
      .toBeLessThan(limit);
  }
}

/** Seconds since a time of performance.now() */
export function since(start: number): number {
  return (performance.now() - start) / 1000;
}
