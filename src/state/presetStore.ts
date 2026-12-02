/**
 * SlicyWeb
 * Preset Store Definition
 *
 * The presets loaded by preset:getAll (Phase 10 lot 88). The preset of an
 * object is chosen in the object (printSettings, Phase 15 lot 123,
 * ADR-041): selectedPreset, setSelectedPreset, clearSelectedPreset and
 * addPreset, never called, are removed (decision 135 of Noam, Q27 A).
 *
 * Since lot 126 (Preset Library, ADR-042; decision 138 of Noam):
 * - userPresets: the presets of the user (preset:getAll), sorted by name;
 * - projectPresets: the copies of the project opened used in place of a
 *   preset of the user, for this project only (Q17 A): a copy whose
 *   preset is missing here (group "This project") or whose settings
 *   differ from the preset of the user with the same id;
 * - findUserPreset(): the copy of the project first, then the preset of
 *   the user.
 *
 * Based on:
 * - ARCHITECTURE.md
 * - DATA_SCHEMA.md (3.23.0: User Preset Schema)
 */

import { create } from "zustand";

import type { PrintPreset } from "../types/PrintPreset";
import type { UserPreset } from "../types/UserPreset";

interface PresetState {
  presets: PrintPreset[];

  userPresets: UserPreset[];

  projectPresets: UserPreset[];

  setPresets: (
    presets: PrintPreset[]
  ) => void;

  setUserPresets: (presets: UserPreset[]) => void;

  setProjectPresets: (presets: UserPreset[]) => void;
}

/** Order of the lists: by name, case and accents ignored (Q9 A) */
export function byPresetName(a: UserPreset, b: UserPreset): number {
  return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
}

export const usePresetStore =
  create<PresetState>((set) => ({
    presets: [],

    userPresets: [],

    projectPresets: [],

    setPresets: (presets) =>
      set({
        presets
      }),

    setUserPresets: (userPresets) =>
      set({ userPresets: [...userPresets].sort(byPresetName) }),

    setProjectPresets: (projectPresets) =>
      set({ projectPresets: [...projectPresets].sort(byPresetName) }),
  }));

/** The preset of the user an object uses: the copy of the project first */
export function findUserPreset(presetId: string): UserPreset | undefined {
  const { projectPresets, userPresets } = usePresetStore.getState();

  return (
    projectPresets.find((preset) => preset.id === presetId) ??
    userPresets.find((preset) => preset.id === presetId)
  );
}

/** The preset is in the library of the user (not a copy of the project) */
export function isLibraryPreset(presetId: string): boolean {
  return usePresetStore
    .getState()
    .userPresets.some((preset) => preset.id === presetId);
}
