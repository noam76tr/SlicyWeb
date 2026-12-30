/**
 * SlicyWeb
 * Filament Slot Store
 *
 * The slots of the filaments of the project (Phase 20, subject 2,
 * ADR-050; decision 199 of Noam, Q16 A to Q18 A), slot 1 first. The
 * material and the filament of slot 1 are those of the material and
 * filament stores (the Material and Filament sections): its entry here
 * keeps only its color (material and filament null). Changed only by
 * FilamentSlotService.
 *
 * Based on:
 * - DATA_SCHEMA.md (Filament Slot Schema, 3.33.0)
 * - STATE_MANAGEMENT (one store per subject)
 */

import { create } from "zustand";

import { SLOT_1_COLOR } from "../constants/FilamentSlotConstants";
import type { FilamentSlot } from "../types/FilamentSlot";

/** The slots of a new project: slot 1, with the color of SlicyWeb */
export function initialSlots(): FilamentSlot[] {
  return [{ color: SLOT_1_COLOR, colorName: null, material: null, filament: null }];
}

interface FilamentSlotState {
  slots: FilamentSlot[];

  setSlots: (slots: FilamentSlot[]) => void;
}

export const useFilamentSlotStore = create<FilamentSlotState>((set) => ({
  slots: initialSlots(),

  setSlots: (slots) => set({ slots }),
}));
