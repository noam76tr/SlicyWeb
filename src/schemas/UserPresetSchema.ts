/**
 * SlicyWeb
 * User Preset Schema
 *
 * - UserPresetSchema: a preset of the user (DATA_SCHEMA.md 3.23.0, User
 *   Preset Schema; ADR-042; decision 138 of Noam, Q3 to Q7 A): id, name
 *   (1 to 50 characters, trimmed), shipped preset it starts from (never
 *   custom), family of the material when saved, values changed (the
 *   bounds of "Details", PrintSettingValuesSchema). Strict.
 * - UserPresetFileSchema: a file of the presets/ folder of the user, a
 *   Repository Data Schema envelope of type "preset", source Local Custom.
 * - UserPresetDraftSchema: what the window sends to add or update a
 *   preset (preset:add without id, preset:update with its id).
 *
 * Based on:
 * - DATA_SCHEMA.md (3.23.0: User Preset Schema, Repository Data Schema)
 * - PRINT_PRESETS_SPEC.md 1.5.0 (Preset Library)
 * - DECISIONS.md (ADR-042)
 */

import { z } from "zod";

import type { UserPreset } from "../types/UserPreset";

import { MaterialFamilySchema, ProfileIdSchema } from "./MaterialSchema";
import { ChosenPresetSchema, PrintSettingValuesSchema } from "./PrintSettingsSchema";

/** Longest name of a preset of the user, in characters (Q6 A) */
export const MAX_USER_PRESET_NAME_LENGTH = 50;

/** Most presets of the user (Q7 A) */
export const MAX_USER_PRESETS = 100;

/** Name kept for a text: trimmed; null when empty or too long */
export function userPresetNameOf(text: string): string | null {
  const name = text.trim();
  const length = [...name].length;

  return length >= 1 && length <= MAX_USER_PRESET_NAME_LENGTH ? name : null;
}

/** Same name, case ignored (two presets of the user, Q6 A) */
export function sameUserPresetName(a: string, b: string): boolean {
  return a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
}

export const UserPresetNameSchema = z
  .string()
  .refine(
    (name) => userPresetNameOf(name) === name,
    "1 to 50 characters, without spaces at the start or the end",
  );

export const UserPresetSchema = z
  .object({
    id: ProfileIdSchema,
    name: UserPresetNameSchema,
    basePreset: ChosenPresetSchema,
    family: MaterialFamilySchema,
    values: PrintSettingValuesSchema,
  })
  .strict() satisfies z.ZodType<UserPreset>;

/** preset:add (no id: chosen by the main process) */
export const UserPresetDraftSchema = UserPresetSchema.omit({ id: true }).strict();

/** A file of the presets of the user (Repository Data Schema) */
export const UserPresetFileSchema = z
  .object({
    id: ProfileIdSchema,
    type: z.literal("preset"),
    version: z.string().trim().min(1),
    source: z.literal("Local Custom"),
    data: UserPresetSchema,
    validated: z.boolean(),
  })
  .strict()
  .refine((file) => file.id === file.data.id, {
    path: ["data", "id"],
    message: "The id of the preset must be the id of the file.",
  });
