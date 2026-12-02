/**
 * SlicyWeb
 * User Presets (values)
 *
 * How the print settings of an object that uses a preset of the user are
 * read (Phase 15, lot 126, Preset Library; ADR-042; decision 138 of Noam,
 * Q5, Q10 and Q14 A):
 * - the shipped preset of the preset of the user, its values, then the
 *   values changed on the object over them (the object wins);
 * - the temperatures, the fan and the retraction of the preset
 *   (MATERIAL_FIELDS) are used only when the family of the material is
 *   the family of the preset (Q5 A); otherwise they are left out
 *   (materialSkipped);
 * - a preset of the user not found (deleted, a project of another
 *   computer without its copy): the settings of the object as they are.
 *
 * Pure functions: no store, no file. The caller gives the presets.
 *
 * Domain: Recommendation (values of the user, UserValues.ts).
 *
 * Based on:
 * - DATA_SCHEMA.md (3.23.0: User Preset Schema, Print Settings Rules)
 * - PRINT_PRESETS_SPEC.md 1.5.0 (Preset Library)
 * - DECISIONS.md (ADR-042)
 */

import type { PrintSettings, PrintSettingValues } from "../types/PrintSettings";
import type { UserPreset } from "../types/UserPreset";

import {
  MATERIAL_FIELDS,
  USER_VALUE_FIELDS,
  userValueOf,
  withoutMaterialValues,
  withUserValue,
} from "./UserValues";

/** The values of over, then those of base that over does not change */
export function mergeUserValues(
  base: PrintSettingValues,
  over: PrintSettingValues,
): PrintSettingValues {
  let next: PrintSettingValues = {};

  for (const field of USER_VALUE_FIELDS) {
    const value = userValueOf(over, field) ?? userValueOf(base, field);

    if (value !== undefined) {
      next = withUserValue(next, field, value);
    }
  }

  return next;
}

/** The preset has a temperature, a fan or a retraction value */
export function hasMaterialValues(values: PrintSettingValues): boolean {
  return MATERIAL_FIELDS.some((field) => userValueOf(values, field) !== undefined);
}

export interface ResolvedPrintSettings {
  /** Settings the recommendation uses: no userPresetId */
  printSettings: PrintSettings;

  /** The preset of the user found, or null */
  userPreset: UserPreset | null;

  /** Values of the material of the preset left out (Q5 A) */
  materialSkipped: boolean;
}

/**
 * The settings of an object, with the preset of the user it uses.
 * family: the family of the selected material, null when none.
 */
export function resolvePrintSettings(
  settings: PrintSettings,
  findPreset: (presetId: string) => UserPreset | undefined,
  family: string | null,
): ResolvedPrintSettings {
  const userPreset =
    settings.userPresetId === undefined
      ? undefined
      : findPreset(settings.userPresetId);

  if (!userPreset) {
    return {
      printSettings: { preset: settings.preset, values: settings.values },
      userPreset: null,
      materialSkipped: false,
    };
  }

  const otherFamily = family !== null && userPreset.family !== family;
  const presetValues = otherFamily
    ? withoutMaterialValues(userPreset.values)
    : userPreset.values;

  return {
    printSettings: {
      preset: userPreset.basePreset,
      values: mergeUserValues(presetValues, settings.values),
    },
    userPreset,
    materialSkipped: otherFamily && hasMaterialValues(userPreset.values),
  };
}
