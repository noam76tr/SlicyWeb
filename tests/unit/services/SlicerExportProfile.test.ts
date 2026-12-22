/**
 * SlicyWeb
 * Slicer Export Service: stable profile of Cura
 *
 * Lot 181 (decision 187, Q22 A): the profile of the report is compared
 * with the last export of the same profile (export.curaProfiles): new,
 * unchanged or changed; its record becomes the first one, 50 at most.
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md (Cura Family, Stable Profile)
 * - DATA_SCHEMA.md 3.30.0 (export.curaProfiles)
 */

import { describe, expect, it } from "vitest";

import { profileStatusOf } from "../../../src/services/SlicerExportService";

const NAME = "SlicyWeb BIQU B1 PLA 0.20";

describe("Stable profile of Cura", () => {
  it("is new the first time, then unchanged, then changed", () => {
    const first = profileStatusOf([], NAME, "0a1b2c3d");

    expect(first.status).toBe("new");
    expect(first.records).toEqual([{ name: NAME, fingerprint: "0a1b2c3d" }]);

    const again = profileStatusOf(first.records, NAME, "0a1b2c3d");

    expect(again.status).toBe("unchanged");
    expect(again.records).toEqual(first.records);

    const changed = profileStatusOf(again.records, NAME, "ffff0000");

    expect(changed.status).toBe("changed");
    expect(changed.records).toEqual([{ name: NAME, fingerprint: "ffff0000" }]);
  });

  it("puts the last profile first and keeps 50 profiles at most", () => {
    const records = Array.from({ length: 50 }, (_, index) => ({
      name: `P${index}`,
      fingerprint: "00000000",
    }));
    const result = profileStatusOf(records, "P10", "00000000");

    expect(result.status).toBe("unchanged");
    expect(result.records[0].name).toBe("P10");
    expect(result.records).toHaveLength(50);

    const added = profileStatusOf(records, NAME, "12345678");

    expect(added.status).toBe("new");
    expect(added.records[0].name).toBe(NAME);
    expect(added.records).toHaveLength(50);
    expect(added.records.map((record) => record.name)).not.toContain("P49");
  });
});
