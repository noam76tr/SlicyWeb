/**
 * SlicyWeb
 * Filament Slot Constants
 *
 * The slots of the filaments of the project (Phase 20, subject 2,
 * ADR-050; decision 199 of Noam, Q16 A to Q20 A).
 *
 * Based on:
 * - DATA_SCHEMA.md (Filament Slot Schema, 3.33.0)
 * - GUI_SPEC.md (Filaments Of The Project)
 */

import { OBJECT_COLOR } from "./ViewportConstants";

/**
 * Most slots of a project: the largest number of filaments of a printer
 * (FilamentSystemSchema: 64 at most)
 */
export const MAX_FILAMENT_SLOTS = 64;

/** Most parts of one object of a 3MF file */
export const MAX_OBJECT_PARTS = 1000;

/**
 * Longest text of one painted triangle kept (lot 191, PaintCodec.ts): a
 * larger one is left out at the import
 */
export const MAX_PAINT_CODE_LENGTH = 4096;

/** A text of one painted triangle: hexadecimal digits (lot 191) */
export const PAINT_CODE_PATTERN = /^[0-9A-F]+$/;

/** A color of a slot: "#RRGGBB" */
export const SLOT_COLOR_PATTERN = /^#[0-9A-F]{6}$/;

/** Longest name of a color given by the user, in characters */
export const MAX_COLOR_NAME_LENGTH = 40;

/** Color of the objects without slot color: the color of SlicyWeb */
export const SLOT_1_COLOR = `#${OBJECT_COLOR.toString(16).toUpperCase().padStart(6, "0")}`;

/**
 * The 8 colors of SlicyWeb given to new slots, in order (Q18 A), with the
 * dictionary key of their name (filamentSlots.color.<key>). Slot 1 has
 * the color of the objects of SlicyWeb: a project of one filament looks
 * as before.
 */
export const DEFAULT_SLOT_COLORS: readonly { color: string; key: string }[] = [
  { color: SLOT_1_COLOR, key: "gray" },
  { color: "#2E7DD7", key: "blue" },
  { color: "#F2C94C", key: "yellow" },
  { color: "#27AE60", key: "green" },
  { color: "#9B51E0", key: "purple" },
  { color: "#F2F2F2", key: "white" },
  { color: "#333333", key: "black" },
  { color: "#EB5757", key: "red" },
];

/** The default color of slot n (from 1): the 8 colors, then again */
export function defaultSlotColor(slot: number): string {
  return DEFAULT_SLOT_COLORS[(slot - 1) % DEFAULT_SLOT_COLORS.length].color;
}

/** Key of the name of a color of SlicyWeb; null for another color */
export function defaultColorKey(color: string): string | null {
  return (
    DEFAULT_SLOT_COLORS.find((entry) => entry.color === color.toUpperCase())
      ?.key ?? null
  );
}

/**
 * Slot used for a number of slot: a slot that no longer exists (removed,
 * or a project with fewer slots) is read as slot 1
 */
export function usedSlot(slot: number | undefined, slotCount: number): number {
  return slot !== undefined && Number.isInteger(slot) && slot >= 1 && slot <= slotCount
    ? slot
    : 1;
}
