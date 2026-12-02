/**
 * SlicyWeb
 * Print Settings Type Definition
 *
 * The print settings chosen by the user for one object (Phase 15, lot
 * 123; ADR-041; PASSATION.md decision 135 of Noam, answers to lot 122,
 * Q4 to Q12 A):
 * - preset: the preset category chosen in the Print Preset section, or
 *   null for "Automatic" (the preset of the type of the object);
 * - values: only the values changed by the user, with the names of the
 *   Recommended Profile Schema (the Custom preset when one is changed).
 *
 * Stored in the object (DATA_SCHEMA.md 3.22.0, Object Schema,
 * printSettings) and in a WYPROJ file; the WYPROJ format stays 3.0.0.
 * Since lot 126 (DATA_SCHEMA.md 3.23.0), userPresetId: the preset of the
 * user the object uses (Preset Library, ADR-042).
 *
 * Based on:
 * - DATA_SCHEMA.md (3.22.0: Object Schema, Print Settings Rules)
 * - PRINT_PRESETS_SPEC.md 1.4.0 (Manual Choice, Custom)
 * - RECOMMENDATION_RULES.md 1.3.0 (Values Of The User)
 */

import type { PresetCategory } from "./PrintPreset";
import type {
  CoolingSettings,
  QualitySettings,
  RetractionSettings,
  SpeedSettings,
  TemperatureSettings,
} from "./Recommendation";

/** A preset the user can choose: every category but Custom */
export type ChosenPresetCategory = Exclude<PresetCategory, "custom">;

/** Infill patterns the export writes (SLICER_EXPORT_SPEC.md) */
export type UserInfillPattern = "gyroid" | "lightning" | "cubic";

/** Support types the user can choose when the supports are enabled */
export type UserSupportType = "standard" | "tree";

/** Adhesions the export writes (no raft, SLICER_EXPORT_SPEC.md) */
export type UserAdhesionType = "none" | "skirt" | "brim";

/**
 * Values changed by the user (Q7 A): a part of the recommended profile;
 * a value missing is the value of the recommendation.
 */
export interface PrintSettingValues {
  quality?: Partial<QualitySettings>;
  infillDensity?: number;
  infillPattern?: UserInfillPattern;
  supports?: {
    enabled?: boolean;
    type?: UserSupportType;
  };
  adhesion?: UserAdhesionType;
  temperature?: Partial<TemperatureSettings>;
  cooling?: Partial<CoolingSettings>;
  speed?: Partial<
    Pick<SpeedSettings, "outerWall" | "innerWall" | "infill" | "travel">
  >;
  retraction?: Partial<RetractionSettings>;
}

export interface PrintSettings {
  /** Preset chosen by the user; null: Automatic */
  preset: ChosenPresetCategory | null;

  /**
   * Preset of the user the object uses (Phase 15, lot 126, ADR-042;
   * decision 138, Q10 A: a link): its id; preset is then its shipped
   * preset and values the values changed on the object over it. Missing:
   * no preset of the user.
   */
  userPresetId?: string;

  /** Values changed by the user; {} when none */
  values: PrintSettingValues;
}
