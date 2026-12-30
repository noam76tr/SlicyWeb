/**
 * SlicyWeb
 * Filament Slot Type Definition
 *
 * A slot of the filaments of the project (Phase 20, subject 2, ADR-050;
 * decision 199 of Noam, Q16 A, Q18 A): slots 1, 2, 3… each with its
 * material, its filament and its color. Each object, and each part of an
 * object, points to a slot (1 by default). Slot 1 is the material and the
 * filament of the project (Printer tab, Material and Filament).
 *
 * Based on:
 * - DATA_SCHEMA.md (Filament Slot Schema, 3.33.0)
 * - DECISIONS.md (ADR-050)
 */

import type { Filament } from "./Filament";
import type { Material } from "./Material";

export interface FilamentSlot {
  /** Color of the slot, "#RRGGBB" (Q18 A: chosen by the user) */
  color: string;

  /** Name of the color given by the user; null: the name of SlicyWeb */
  colorName: string | null;

  /** Copy of the material of the slot, or null */
  material: Material | null;

  /** Copy of the filament of the slot, or null */
  filament: Filament | null;
}
