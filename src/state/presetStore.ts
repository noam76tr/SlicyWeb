/**
 * SlicyWeb
 * Preset Store Definition
 *
 * The presets loaded by preset:getAll (Phase 10 lot 88). The preset of an
 * object is chosen in the object (printSettings, Phase 15 lot 123,
 * ADR-041): selectedPreset, setSelectedPreset, clearSelectedPreset and
 * addPreset, never called, are removed (decision 135 of Noam, Q27 A).
 *
 * Based on:
 * - ARCHITECTURE.md
 * - DATA_SCHEMA.md
 */

import { create } from "zustand";

import type { PrintPreset } from "../types/PrintPreset";

interface PresetState {
  presets: PrintPreset[];

  setPresets: (
    presets: PrintPreset[]
  ) => void;
}

export const usePresetStore =
  create<PresetState>((set) => ({
    presets: [],

    setPresets: (presets) =>
      set({
        presets
      })
  }));
