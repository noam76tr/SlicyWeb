/**
 * SlicyWeb
 * Preferences Store Definition
 *
 * Settings of the Preferences window that no other store keeps (lot 114,
 * decision 123 of Noam, Q1 to Q12 A), read from settings.json by
 * PreferencesService:
 * - objectGap: space between two objects (layout.objectGap, mm), read by
 *   Arrange, Duplicate, Optimize and the import;
 * - autoloadLastPrinter, autoloadLastMaterial: choose again at start the
 *   last printer, the last material and filament;
 * - autoSave, autoSaveInterval: automatic save of the project (seconds).
 * The language is kept by the I18nProvider, the check of the profiles by
 * the printer store, the costs by the cost settings store. Until the
 * settings are read (or outside Electron), the default values.
 *
 * No business logic.
 *
 * Based on:
 * - DATA_SCHEMA.md (3.17.0: User Preferences Schema)
 * - USER_SETTINGS_SPEC.md (2.5.0)
 */

import { create } from "zustand";

import { DEFAULT_USER_PREFERENCES } from "../schemas/UserPreferencesSchema";

export interface PreferencesValues {
  objectGap: number;
  autoloadLastPrinter: boolean;
  autoloadLastMaterial: boolean;
  autoSave: boolean;
  /** Seconds */
  autoSaveInterval: number;
}

interface PreferencesState extends PreferencesValues {
  /** The settings were read from settings.json */
  loaded: boolean;

  setValues: (values: Partial<PreferencesValues>, loaded?: boolean) => void;
}

export const DEFAULT_PREFERENCES_VALUES: PreferencesValues = {
  objectGap: DEFAULT_USER_PREFERENCES.layout.objectGap,
  autoloadLastPrinter: DEFAULT_USER_PREFERENCES.printer.autoloadLastPrinter,
  autoloadLastMaterial: DEFAULT_USER_PREFERENCES.material.autoloadLastMaterial,
  autoSave: DEFAULT_USER_PREFERENCES.project.autoSave,
  autoSaveInterval: DEFAULT_USER_PREFERENCES.project.autoSaveInterval,
};

export const usePreferencesStore = create<PreferencesState>((set) => ({
  ...DEFAULT_PREFERENCES_VALUES,

  loaded: false,

  setValues: (values, loaded) =>
    set((state) => ({ ...values, loaded: loaded ?? state.loaded })),
}));

/** Space between two objects to use now, in millimeters */
export function currentObjectGap(): number {
  return usePreferencesStore.getState().objectGap;
}
