/**
 * SlicyWeb
 * Paint Codec Tests
 *
 * Phase 20, subject 3 (lot 191, ADR-050; decision 199 of Noam, Q22 A to
 * Q24 A): the text of a painted triangle, as OrcaSlicer, Bambu Studio and
 * PrusaSlicer write it (TriangleSelector.cpp): hexadecimal digits read
 * from the last one; a nibble xxyy, yy the split sides, xx the state of a
 * leaf (3: one more nibble, state - 3; 15 in it: state 18 and more).
 *
 * Based on:
 * - IMPORT_EXPORT_SPEC.md (Painted Colors Of A 3MF File)
 * - TEST_PLAN.md (Painted Colors, lot 191)
 */

import { describe, expect, it } from "vitest";

import {
  MAX_PAINT_STATE,
  MAX_PRUSA_PAINT_STATE,
  decodePaint,
  encodePaint,
  highestPaintState,
  mainPaintState,
  mapPaintStates,
  paintShares,
  wholePaint,
} from "../../../src/scene/PaintCodec";

describe("PaintCodec (Q22 A)", () => {
  it("writes an unsplit triangle as the slicers do", () => {
    // TriangleSelector.cpp: 1 "4", 2 "8", 3 "0C", 17 "EC", 18 "0FC"
    expect(wholePaint(1)).toBe("4");
    expect(wholePaint(2)).toBe("8");
    expect(wholePaint(3)).toBe("0C");
    expect(wholePaint(17)).toBe("EC");
    expect(wholePaint(18)).toBe("0FC");
    expect(wholePaint(32)).toBe("EFC");
    expect(MAX_PAINT_STATE).toBe(32);
    expect(MAX_PRUSA_PAINT_STATE).toBe(15);
  });

  it("reads back what it writes, and each state of a whole triangle", () => {
    for (let state = 1; state <= MAX_PAINT_STATE; state += 1) {
      const code = wholePaint(state);

      expect(decodePaint(code)).toEqual({ state });
      expect(mainPaintState(code)).toBe(state);
      expect(highestPaintState(code)).toBe(state);
    }
  });

  it("reads a split triangle and gives each child an equal share", () => {
    // Read from the last digit: 1 (split in two), then 4 (state 1), 8 (state 2)
    const code = "841";
    const node = decodePaint(code);

    expect(node).toEqual({
      split: 1,
      special: 0,
      children: [{ state: 1 }, { state: 2 }],
    });
    expect(encodePaint(node!)).toBe(code);
    expect(paintShares(code)).toEqual(
      new Map([
        [1, 0.5],
        [2, 0.5],
      ]),
    );
    // A tie: the smallest state
    expect(mainPaintState(code)).toBe(1);
    expect(highestPaintState(code)).toBe(2);
  });

  it("gives 0 to a triangle mostly not painted, and refuses a wrong text", () => {
    // Three children: not painted, not painted, state 2
    expect(mainPaintState("8002")).toBe(0);
    expect(decodePaint("")).toBeNull();
    expect(decodePaint("4G")).toBeNull();
    // Digits left over
    expect(decodePaint("44")).toBeNull();
    // A split with its children missing
    expect(decodePaint("1")).toBeNull();
    expect(mainPaintState("zz")).toBe(0);
  });

  it("changes the states, and gives null when nothing is left painted", () => {
    expect(mapPaintStates("841", (state) => state + 1)).toBe("0C81");
    expect(mapPaintStates("4", () => 0)).toBeNull();
    // A part not painted stays not painted
    expect(mapPaintStates("8002", () => 1)).toBe("4002");
  });
});
