/**
 * SlicyWeb
 * Paint Codec
 *
 * The painted colors of a triangle, as OrcaSlicer, Bambu Studio and
 * PrusaSlicer write them in a 3MF file (Phase 20, subject 3, ADR-050;
 * decision 199 of Noam, Q22 A to Q24 A): attribute paint_color (OrcaSlicer,
 * Bambu Studio) or slic3rpe:mmu_segmentation (PrusaSlicer) of each
 * triangle, one text per triangle in the same coding.
 *
 * The coding (read in TriangleSelector::serialize and
 * FacetsAnnotation::get_triangle_as_string of OrcaSlicer 2.5.2, Bambu
 * Studio and PrusaSlicer 2.9.2): hexadecimal digits, the last one first.
 * Each digit is 4 bits xxyy: yy the number of sides split (0 to 3); a
 * triangle split has yy + 1 children, written after it; a triangle not
 * split has its state in xx (0, 1, 2), or xx = 3 and the state minus 3 in
 * the next digit (15: the state minus 18 in the digit after). State 0:
 * not painted (the filament of the part); state n: filament n.
 *
 * SlicyWeb keeps the text as it is, for the export (Q24 A); the 3D view
 * draws each triangle in its main color, the state with the largest share
 * of the triangle (each child of a split triangle counted as an equal
 * share: an approximation, said in the manual).
 *
 * Pure code, no DOM: used by the 3MF parser in its Web Worker, the scene,
 * the viewport and the export.
 *
 * Based on:
 * - DATA_SCHEMA.md (Object Paint Schema, 3.34.0)
 * - IMPORT_EXPORT_SPEC.md (Painted Colors Of A 3MF File)
 * - SLICER_EXPORT_SPEC.md (Painted Colors)
 */

import {
  MAX_PAINT_CODE_LENGTH,
  PAINT_CODE_PATTERN,
} from "../constants/FilamentSlotConstants";

/** Highest state of a painted triangle written by SlicyWeb (OrcaSlicer: Extruder32) */
export const MAX_PAINT_STATE = 32;

/** Highest state PrusaSlicer 2.9.2 reads (TriangleSelector.hpp: Extruder15) */
export const MAX_PRUSA_PAINT_STATE = 15;

export { MAX_PAINT_CODE_LENGTH, PAINT_CODE_PATTERN };

/** A triangle of the coding: a leaf with its state, or split in children */
type PaintNode =
  | { state: number }
  | { split: number; special: number; children: PaintNode[] };

/** Digits in the order they are read: the last character first */
function digitsOf(code: string): number[] | null {
  const digits: number[] = [];

  for (let i = code.length - 1; i >= 0; i -= 1) {
    const value = Number.parseInt(code[i], 16);

    if (!Number.isInteger(value)) {
      return null;
    }

    digits.push(value);
  }

  return digits;
}

/** The tree of a text; null when the text is not a valid coding */
export function decodePaint(code: string): PaintNode | null {
  if (code.length === 0 || code.length > MAX_PAINT_CODE_LENGTH) {
    return null;
  }

  const digits = digitsOf(code.toUpperCase());

  if (!digits) {
    return null;
  }

  let position = 0;
  const next = (): number | null =>
    position < digits.length ? digits[position++] : null;

  const read = (depth: number): PaintNode | null => {
    const digit = next();

    if (digit === null || depth > 64) {
      return null;
    }

    const split = digit & 0b11;

    if (split === 0) {
      let state = digit >> 2;

      if (state === 3) {
        // "11" then the state minus 3; 15 adds 15 (Bambu Studio), as the
        // 0b1111 of OrcaSlicer for the states 18 and above
        let extra = next();
        state = 3;

        while (extra === 15) {
          state += 15;
          extra = next();
        }

        if (extra === null) {
          return null;
        }

        state += extra;
      }

      return { state };
    }

    const special = digit >> 2;

    // A split code keeps a side 0 to 2 (3 is not a side), except for a
    // split of the three sides (split_code_valid of OrcaSlicer)
    if (split !== 3 && special === 3) {
      return null;
    }

    const children: PaintNode[] = [];

    for (let child = 0; child <= split; child += 1) {
      const node = read(depth + 1);

      if (!node) {
        return null;
      }

      children.push(node);
    }

    return { split, special, children };
  };

  const root = read(0);

  // Every digit belongs to the triangle
  return root && position === digits.length ? root : null;
}

function encodeNode(node: PaintNode, digits: number[]): void {
  if ("state" in node) {
    if (node.state < 3) {
      digits.push(node.state << 2);
    } else if (node.state <= 17) {
      digits.push(0b1100, node.state - 3);
    } else {
      digits.push(0b1100, 15, node.state - 18);
    }

    return;
  }

  digits.push(node.split | (node.special << 2));

  for (const child of node.children) {
    encodeNode(child, digits);
  }
}

/** The text of a tree (the last digit first, as the slicers write it) */
export function encodePaint(node: PaintNode): string {
  const digits: number[] = [];

  encodeNode(node, digits);

  return digits
    .map((digit) => digit.toString(16).toUpperCase())
    .reverse()
    .join("");
}

/** The text of a whole triangle (not split) of this state */
export function wholePaint(state: number): string {
  return encodePaint({ state });
}

function visit(node: PaintNode, share: number, add: (state: number, share: number) => void): void {
  if ("state" in node) {
    add(node.state, share);
    return;
  }

  for (const child of node.children) {
    visit(child, share / node.children.length, add);
  }
}

/** The states of a text and the share of each (0: not painted) */
export function paintShares(code: string): Map<number, number> | null {
  const root = decodePaint(code);

  if (!root) {
    return null;
  }

  const shares = new Map<number, number>();

  visit(root, 1, (state, share) => {
    shares.set(state, (shares.get(state) ?? 0) + share);
  });

  return shares;
}

/**
 * The main color of a triangle (Q24 A): the state with the largest share,
 * the smallest state on a tie; 0 when the triangle is mostly not painted
 * or the text is not valid
 */
export function mainPaintState(code: string): number {
  const shares = paintShares(code);

  if (!shares) {
    return 0;
  }

  let best = 0;
  let bestShare = -1;

  for (const [state, share] of [...shares].sort((a, b) => a[0] - b[0])) {
    if (share > bestShare + 1e-9) {
      best = state;
      bestShare = share;
    }
  }

  return best;
}

/** The highest state of a text; 0 when none or not valid */
export function highestPaintState(code: string): number {
  const shares = paintShares(code);

  return shares ? Math.max(0, ...shares.keys()) : 0;
}

/**
 * The text with each state changed by map (a state 0 stays 0); null when
 * the text is not valid or no state is left painted
 */
export function mapPaintStates(
  code: string,
  map: (state: number) => number,
): string | null {
  const root = decodePaint(code);

  if (!root) {
    return null;
  }

  let painted = false;

  const change = (node: PaintNode): PaintNode => {
    if ("state" in node) {
      const state = node.state === 0 ? 0 : map(node.state);

      painted ||= state !== 0;

      return { state };
    }

    return { ...node, children: node.children.map(change) };
  };

  const changed = change(root);

  return painted ? encodePaint(changed) : null;
}

/**
 * The painted triangles within the slots of the project (lot 191): a
 * state above the last slot is the slot 1, as an object of a slot that no
 * longer exists (usedSlot); null when nothing is left painted
 */
export function paintWithinSlots(
  paint: { triangles: number[]; codes: string[] },
  slotCount: number,
): { triangles: number[]; codes: string[] } | null {
  const triangles: number[] = [];
  const codes: string[] = [];

  paint.triangles.forEach((triangle, index) => {
    const code = paint.codes[index];
    const kept =
      highestPaintState(code) <= slotCount
        ? code
        : mapPaintStates(code, (state) => (state > slotCount ? 1 : state));

    if (kept) {
      triangles.push(triangle);
      codes.push(kept);
    }
  });

  return triangles.length > 0 ? { triangles, codes } : null;
}
