/**
 * SlicyWeb
 * User Presets (lists and texts)
 *
 * What the lists of presets show of the presets of the user (Phase 15,
 * lot 126, Preset Library; ADR-042; decision 138 of Noam, Q9, Q10, Q17
 * and Q19 A):
 * - groups(): "My presets" (the library, by name) and "This project" (the
 *   copies of the project opened used in place of a preset of the
 *   library: a preset missing here, or with other settings); a preset of
 *   the library with a copy of the project is shown once, in "This
 *   project";
 * - the value of a preset of the user in a list: "user:<id>";
 * - presetText(): the text of the Preset line ("Draft", "Mon PLA
 *   rapide", "Custom (from Mon PLA rapide)", "Custom (from Draft)").
 *
 * The names of the presets of the user are never translated (Q6 A).
 *
 * No business logic.
 *
 * Based on:
 * - GUI_SPEC.md 2.6.0 (Print Preset Section, Preset Library)
 * - DECISIONS.md (ADR-042)
 */

import type { PresetDescription } from "../../services/PrintSettingsService";
import type { UserPreset } from "../../types/UserPreset";

import { presetKey } from "./RecommendationSection";

/** Start of the value of a preset of the user in a list */
export const USER_PRESET_PREFIX = "user:";

/** Value of a preset of the user in a list */
export function userPresetValue(presetId: string): string {
  return `${USER_PRESET_PREFIX}${presetId}`;
}

/** Id of a preset of the user from a value of a list, or null */
export function userPresetIdOf(value: string): string | null {
  return value.startsWith(USER_PRESET_PREFIX)
    ? value.slice(USER_PRESET_PREFIX.length)
    : null;
}

/** The two groups of the presets of the user (Q9, Q17 A) */
export function userPresetGroups(
  userPresets: UserPreset[],
  projectPresets: UserPreset[],
): { mine: UserPreset[]; project: UserPreset[] } {
  const shadowed = new Set(projectPresets.map((preset) => preset.id));

  return {
    mine: userPresets.filter((preset) => !shadowed.has(preset.id)),
    project: projectPresets,
  };
}

/**
 * A name of the user inside a translated text: isolated in a right-to-left
 * language (a name in Latin letters keeps its place, Q22 A)
 */
export function isolateName(name: string, language: string): string {
  return language === "he" ? `\u2068${name}\u2069` : name;
}

/** Text of the Preset line (Q10, Q19 A) */
export function presetText(
  description: PresetDescription,
  t: (key: string, params?: Record<string, string>) => string,
  language = "en",
): string {
  switch (description.kind) {
    case "preset":
      return t(presetKey(description.category));
    case "user":
      return description.name;
    case "customFromUser":
      return t("preset.customFrom", {
        preset: isolateName(description.name, language),
      });
    case "customFrom":
      return t("preset.customFrom", {
        preset: description.category ? t(presetKey(description.category)) : "—",
      });
  }
}
