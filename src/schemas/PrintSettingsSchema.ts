/**
 * SlicyWeb
 * Print Settings Schema
 *
 * printSettings of an object (DATA_SCHEMA.md 3.22.0, Object Schema and
 * Print Settings Rules; ADR-041; decision 135 of Noam, Q12 A): the preset
 * chosen by the user (null: Automatic; never custom) and the values
 * changed by the user, each in the simple bounds of its field
 * (RECOMMENDATION_RULES.md 1.3.0, Values Of The User). Strict: any other
 * field refuses the file (PROJ_002). Since lot 126 (DATA_SCHEMA.md
 * 3.23.0, ADR-042), userPresetId: the preset of the user the object uses.
 *
 * Based on:
 * - DATA_SCHEMA.md (3.22.0)
 * - DECISIONS.md (ADR-041)
 */

import { z } from "zod";

import { PRESET_CATEGORIES } from "../constants/PresetConstants";
import { ProfileIdSchema } from "./MaterialSchema";
import {
  USER_VALUE_BOUNDS,
  USER_VALUE_OPTIONS,
  type UserValueField,
} from "../recommendation_engine/UserValues";
import type { PrintSettings } from "../types/PrintSettings";

function bounded(field: UserValueField, integer = false) {
  const bounds = USER_VALUE_BOUNDS[field];
  let schema = z.number().finite();

  if (integer) {
    schema = schema.int();
  }

  if (bounds) {
    schema = schema.min(bounds.min);

    if (bounds.max !== null) {
      schema = schema.max(bounds.max);
    }
  }

  return schema.optional();
}

export const ChosenPresetSchema = z.enum(
  PRESET_CATEGORIES.filter((category) => category !== "custom") as [
    Exclude<(typeof PRESET_CATEGORIES)[number], "custom">,
    ...Exclude<(typeof PRESET_CATEGORIES)[number], "custom">[],
  ],
);

export const PrintSettingValuesSchema = z
  .object({
    quality: z
      .object({
        layerHeight: bounded("layerHeight"),
        wallCount: bounded("wallCount", true),
        topLayers: bounded("topLayers", true),
        bottomLayers: bounded("bottomLayers", true),
      })
      .strict()
      .optional(),
    infillDensity: bounded("infillDensity", true),
    infillPattern: z.enum(USER_VALUE_OPTIONS.infillPattern).optional(),
    supports: z
      .object({
        enabled: z.boolean().optional(),
        type: z.enum(USER_VALUE_OPTIONS.supportType).optional(),
      })
      .strict()
      .optional(),
    adhesion: z.enum(USER_VALUE_OPTIONS.adhesion).optional(),
    temperature: z
      .object({
        nozzle: bounded("nozzleTemperature", true),
        bed: bounded("bedTemperature", true),
      })
      .strict()
      .optional(),
    cooling: z
      .object({
        fanSpeed: bounded("fanSpeed", true),
        minimumLayerTime: bounded("minimumLayerTime"),
      })
      .strict()
      .optional(),
    speed: z
      .object({
        outerWall: bounded("outerWallSpeed"),
        innerWall: bounded("innerWallSpeed"),
        infill: bounded("infillSpeed"),
        travel: bounded("travelSpeed"),
      })
      .strict()
      .optional(),
    retraction: z
      .object({
        distance: bounded("retractionDistance"),
        speed: bounded("retractionSpeed"),
      })
      .strict()
      .optional(),
  })
  .strict();

export const PrintSettingsSchema = z
  .object({
    preset: ChosenPresetSchema.nullable(),
    // DATA_SCHEMA.md 3.23.0 (lot 126, ADR-042): the preset of the user
    // the object uses; its shipped preset is then in preset (never null)
    userPresetId: ProfileIdSchema.optional(),
    values: PrintSettingValuesSchema,
  })
  .strict()
  .refine(
    (settings) =>
      settings.userPresetId === undefined || settings.preset !== null,
    {
      path: ["preset"],
      message: "A preset of the user starts from a shipped preset.",
    },
  );

/** Settings of an object without a choice of the user (Automatic) */
export function defaultPrintSettings(): PrintSettings {
  return { preset: null, values: {} };
}
