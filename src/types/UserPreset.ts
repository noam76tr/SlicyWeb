/**
 * SlicyWeb
 * User Preset Type Definition
 *
 * A preset of the user (Phase 15, lot 126, Preset Library; ADR-042;
 * decision 138 of Noam, answers to lot 125, Q3 to Q7 A): a name, the
 * shipped preset it starts from and the values changed, with the same 19
 * fields and bounds as "Details" (PrintSettingValues). The temperatures,
 * the fan and the retraction are kept with the family of the material of
 * the object when it was saved (family): they are used only with a
 * material of the same family (Q5 A).
 *
 * Stored by the main process, one file per preset, in the presets/
 * folder of the user data folder (Local Custom; Q15 A). A project keeps a
 * copy of each preset of the user its objects use (Q17 A).
 *
 * Based on:
 * - DATA_SCHEMA.md (3.23.0: User Preset Schema)
 * - PRINT_PRESETS_SPEC.md 1.5.0 (Preset Library)
 * - DECISIONS.md (ADR-042)
 */

import type { ChosenPresetCategory, PrintSettingValues } from "./PrintSettings";

export interface UserPreset {
  /** "user_" + 32 hexadecimal digits, chosen by the main process */
  id: string;

  /** 1 to 50 characters, trimmed; never translated (Q6 A) */
  name: string;

  /** Shipped preset the values apply to (Q3, Q4 A) */
  basePreset: ChosenPresetCategory;

  /** Family of the material when the preset was saved (Q5 A) */
  family: string;

  /** Values changed; {} when none */
  values: PrintSettingValues;
}
