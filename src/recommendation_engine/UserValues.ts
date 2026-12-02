/**
 * SlicyWeb
 * Values Of The User
 *
 * The values of the recommended profile that the user can change (Phase
 * 15, lot 123; ADR-041; decision 135 of Noam, answers to lot 122, Q7 to
 * Q9 A), as a list of fields:
 * - each field has an id, its place in the profile and its kind (number,
 *   whole number, list, yes or no);
 * - bounds(): the simple bounds of the field (Q9 A), applied when the
 *   value is typed; the limits of the printer and of the material are
 *   applied when the recommendation is generated (applyUserValues);
 * - read and write a field in the values of the user or in a profile.
 *
 * Pure functions, no state, no Electron (KI-024).
 *
 * Domain: Recommendation.
 *
 * Based on:
 * - RECOMMENDATION_RULES.md 1.3.0 (Values Of The User)
 * - DATA_SCHEMA.md 3.22.0 (Print Settings Rules)
 * - DECISIONS.md (ADR-041)
 */

import {
  FAMILY_TPU,
  RECOMMENDATION_LIMITS,
} from "../constants/RecommendationConstants";
import type { Printer } from "../types/Printer";
import type { PrintSettingValues } from "../types/PrintSettings";
import type { RecommendedProfile } from "../types/Recommendation";

export const USER_VALUE_FIELDS = [
  "layerHeight",
  "wallCount",
  "topLayers",
  "bottomLayers",
  "infillDensity",
  "infillPattern",
  "supportsEnabled",
  "supportType",
  "adhesion",
  "nozzleTemperature",
  "bedTemperature",
  "fanSpeed",
  "minimumLayerTime",
  "outerWallSpeed",
  "innerWallSpeed",
  "infillSpeed",
  "travelSpeed",
  "retractionDistance",
  "retractionSpeed",
] as const;

export type UserValueField = (typeof USER_VALUE_FIELDS)[number];

export type UserValue = number | string | boolean;

/** Choices of the list fields (Q7 A: only what the export writes) */
export const USER_VALUE_OPTIONS = {
  infillPattern: ["gyroid", "lightning", "cubic"],
  supportType: ["standard", "tree"],
  adhesion: ["none", "skirt", "brim"],
} as const;

export type UserListField = keyof typeof USER_VALUE_OPTIONS;

export type UserValueKind = "number" | "integer" | "list" | "boolean";

/** Simple bounds of a field (Q9 A); max null: no simple bound */
export interface UserValueBounds {
  min: number;
  max: number | null;
}

/** Kind of each field */
export const USER_VALUE_KINDS: Readonly<Record<UserValueField, UserValueKind>> =
  {
    layerHeight: "number",
    wallCount: "integer",
    topLayers: "integer",
    bottomLayers: "integer",
    infillDensity: "integer",
    infillPattern: "list",
    supportsEnabled: "boolean",
    supportType: "list",
    adhesion: "list",
    nozzleTemperature: "integer",
    bedTemperature: "integer",
    fanSpeed: "integer",
    minimumLayerTime: "number",
    outerWallSpeed: "number",
    innerWallSpeed: "number",
    infillSpeed: "number",
    travelSpeed: "number",
    retractionDistance: "number",
    retractionSpeed: "number",
  };

/**
 * Simple bounds of the number fields (RECOMMENDATION_RULES.md 1.3.0,
 * Values Of The User): layer 0.08 to 0.28 mm, walls 1 to 10, top and
 * bottom 0 to 20, infill and fan 0 to 100 %, time per layer 0 to 60 s,
 * retraction 0 to 10 mm and 10 to 100 mm/s, nozzle at least 150 °C, bed
 * at least 0 °C, speeds at least 1 mm/s. The maximum temperatures and
 * speeds are those of the printer (applyUserValues).
 */
export const USER_VALUE_BOUNDS: Readonly<
  Partial<Record<UserValueField, UserValueBounds>>
> = {
  layerHeight: {
    min: RECOMMENDATION_LIMITS.LAYER_HEIGHT_MIN,
    max: RECOMMENDATION_LIMITS.LAYER_HEIGHT_MAX,
  },
  wallCount: { min: 1, max: 10 },
  topLayers: { min: 0, max: 20 },
  bottomLayers: { min: 0, max: 20 },
  infillDensity: { min: 0, max: 100 },
  nozzleTemperature: { min: 150, max: null },
  bedTemperature: { min: 0, max: null },
  fanSpeed: { min: 0, max: 100 },
  minimumLayerTime: { min: 0, max: 60 },
  outerWallSpeed: { min: 1, max: null },
  innerWallSpeed: { min: 1, max: null },
  infillSpeed: { min: 1, max: null },
  travelSpeed: { min: 1, max: null },
  retractionDistance: { min: 0, max: 10 },
  retractionSpeed: { min: 10, max: 100 },
};

/** Decimals kept for a number typed */
const DECIMALS: Readonly<Partial<Record<UserValueField, number>>> = {
  layerHeight: 2,
  minimumLayerTime: 1,
  outerWallSpeed: 0,
  innerWallSpeed: 0,
  infillSpeed: 0,
  travelSpeed: 0,
  retractionDistance: 2,
  retractionSpeed: 0,
};

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;

  return Math.round(value * factor) / factor;
}

/**
 * A number typed, brought into the simple bounds of its field and
 * rounded (whole numbers for the integer fields); null when it is not a
 * number.
 */
export function boundedNumber(
  field: UserValueField,
  value: number,
): number | null {
  if (!Number.isFinite(value)) {
    return null;
  }

  const kind = USER_VALUE_KINDS[field];
  const bounds = USER_VALUE_BOUNDS[field];
  let result =
    kind === "integer" ? Math.round(value) : round(value, DECIMALS[field] ?? 2);

  if (bounds) {
    result = Math.max(bounds.min, result);

    if (bounds.max !== null) {
      result = Math.min(bounds.max, result);
    }
  }

  return result;
}

/** A value is allowed for its field (kind, list, simple bounds) */
export function isAllowedValue(field: UserValueField, value: unknown): boolean {
  const kind = USER_VALUE_KINDS[field];

  if (kind === "boolean") {
    return typeof value === "boolean";
  }

  if (kind === "list") {
    return (USER_VALUE_OPTIONS[field as UserListField] as readonly string[])
      .includes(value as string);
  }

  if (typeof value !== "number" || !Number.isFinite(value)) {
    return false;
  }

  if (kind === "integer" && !Number.isInteger(value)) {
    return false;
  }

  const bounds = USER_VALUE_BOUNDS[field];

  return (
    !bounds ||
    (value >= bounds.min - 1e-9 && (bounds.max === null || value <= bounds.max + 1e-9))
  );
}

type Path = readonly [string] | readonly [string, string];

/** Place of each field in the recommended profile and in the values */
const PATHS: Readonly<Record<UserValueField, Path>> = {
  layerHeight: ["quality", "layerHeight"],
  wallCount: ["quality", "wallCount"],
  topLayers: ["quality", "topLayers"],
  bottomLayers: ["quality", "bottomLayers"],
  infillDensity: ["infillDensity"],
  infillPattern: ["infillPattern"],
  supportsEnabled: ["supports", "enabled"],
  supportType: ["supports", "type"],
  adhesion: ["adhesion"],
  nozzleTemperature: ["temperature", "nozzle"],
  bedTemperature: ["temperature", "bed"],
  fanSpeed: ["cooling", "fanSpeed"],
  minimumLayerTime: ["cooling", "minimumLayerTime"],
  outerWallSpeed: ["speed", "outerWall"],
  innerWallSpeed: ["speed", "innerWall"],
  infillSpeed: ["speed", "infill"],
  travelSpeed: ["speed", "travel"],
  retractionDistance: ["retraction", "distance"],
  retractionSpeed: ["retraction", "speed"],
};

function read(source: unknown, path: Path): unknown {
  const first = (source as Record<string, unknown>)[path[0]];

  return path.length === 1
    ? first
    : first !== null && typeof first === "object"
      ? (first as Record<string, unknown>)[path[1]]
      : undefined;
}

/** Value changed by the user for this field, undefined when none */
export function userValueOf(
  values: PrintSettingValues,
  field: UserValueField,
): UserValue | undefined {
  return read(values, PATHS[field]) as UserValue | undefined;
}

/** Value of this field in a recommended profile */
export function profileValueOf(
  profile: RecommendedProfile,
  field: UserValueField,
): UserValue {
  return read(profile, PATHS[field]) as UserValue;
}

/** The fields changed by the user, in the order of USER_VALUE_FIELDS */
export function changedFields(values: PrintSettingValues): UserValueField[] {
  return USER_VALUE_FIELDS.filter(
    (field) => userValueOf(values, field) !== undefined,
  );
}

/** At least one value is changed by the user (the Custom preset) */
export function hasUserValues(values: PrintSettingValues): boolean {
  return changedFields(values).length > 0;
}

/**
 * New values with this field set (a value) or removed (undefined); an
 * empty group is removed. The values given are not changed.
 */
export function withUserValue(
  values: PrintSettingValues,
  field: UserValueField,
  value: UserValue | undefined,
): PrintSettingValues {
  const path = PATHS[field];
  const next = { ...values } as Record<string, unknown>;

  if (path.length === 1) {
    if (value === undefined) {
      delete next[path[0]];
    } else {
      next[path[0]] = value;
    }

    return next as PrintSettingValues;
  }

  const group = { ...((next[path[0]] as Record<string, unknown>) ?? {}) };

  if (value === undefined) {
    delete group[path[1]];
  } else {
    group[path[1]] = value;
  }

  if (Object.keys(group).length === 0) {
    delete next[path[0]];
  } else {
    next[path[0]] = group;
  }

  return next as PrintSettingValues;
}

/** Fields that depend on the material (Q11 A) */
export const MATERIAL_FIELDS: readonly UserValueField[] = [
  "nozzleTemperature",
  "bedTemperature",
  "fanSpeed",
  "retractionDistance",
  "retractionSpeed",
];

/** The values without those of the material (Q11 A) */
export function withoutMaterialValues(
  values: PrintSettingValues,
): PrintSettingValues {
  let next = values;

  for (const field of MATERIAL_FIELDS) {
    next = withUserValue(next, field, undefined);
  }

  return next;
}

/** Limits of the printer and of the material for the values of the user */
export interface UserValueLimits {
  /** Highest layer height: 0.28 mm and 75 % of the nozzle */
  layerHeight: number;

  /** Highest print speed (maxPrintSpeed, 100 when not published, TPU 30) */
  printSpeed: number;

  /** Highest travel speed (maxTravelSpeed, 150 when not published) */
  travelSpeed: number;

  /** Highest temperatures of the printer, null when not published */
  nozzleTemperature: number | null;
  bedTemperature: number | null;
}

/** Limits of RECOMMENDATION_RULES.md (Limits) for this printer and family */
export function userValueLimits(
  printer: Printer,
  family: string,
): UserValueLimits {
  const nozzleLimit =
    Math.floor(
      printer.defaultNozzle *
        RECOMMENDATION_LIMITS.LAYER_HEIGHT_NOZZLE_RATIO *
        100 +
        1e-9,
    ) / 100;
  let printSpeed =
    printer.motion.maxPrintSpeed ??
    RECOMMENDATION_LIMITS.PRINT_SPEED_UNPUBLISHED;

  if (family === FAMILY_TPU) {
    printSpeed = Math.min(printSpeed, RECOMMENDATION_LIMITS.TPU_PRINT_SPEED);
  }

  return {
    layerHeight: Math.min(RECOMMENDATION_LIMITS.LAYER_HEIGHT_MAX, nozzleLimit),
    printSpeed,
    travelSpeed:
      printer.motion.maxTravelSpeed ??
      RECOMMENDATION_LIMITS.TRAVEL_SPEED_UNPUBLISHED,
    nozzleTemperature: printer.thermal.maxNozzleTemp,
    bedTemperature: printer.thermal.maxBedTemp,
  };
}

/** Highest value of a field for these limits; null: none */
export function limitOf(
  field: UserValueField,
  limits: UserValueLimits,
): number | null {
  switch (field) {
    case "layerHeight":
      return limits.layerHeight;
    case "outerWallSpeed":
    case "innerWallSpeed":
    case "infillSpeed":
      return limits.printSpeed;
    case "travelSpeed":
      return limits.travelSpeed;
    case "nozzleTemperature":
      return limits.nozzleTemperature;
    case "bedTemperature":
      return limits.bedTemperature;
    default:
      return null;
  }
}

function setIn(
  profile: RecommendedProfile,
  path: Path,
  value: UserValue,
): RecommendedProfile {
  const copy = { ...profile } as unknown as Record<string, unknown>;

  if (path.length === 1) {
    copy[path[0]] = value;
  } else {
    copy[path[0]] = {
      ...(copy[path[0]] as Record<string, unknown>),
      [path[1]]: value,
    };
  }

  return copy as unknown as RecommendedProfile;
}

/**
 * The recommended profile with the values of the user (Q9 A): each value
 * is used, at most the limit of the printer or of the material (the
 * interface says "Lowered to …" when the value used differs from the
 * value typed). The supports type is used only when the supports are
 * enabled.
 */
export function applyUserValues(
  profile: RecommendedProfile,
  values: PrintSettingValues,
  limits: UserValueLimits,
): RecommendedProfile {
  let result = profile;

  for (const field of changedFields(values)) {
    let value = userValueOf(values, field) as UserValue;

    if (!isAllowedValue(field, value)) {
      continue;
    }

    const limit = limitOf(field, limits);

    if (typeof value === "number" && limit !== null) {
      value = Math.min(value, limit);
    }

    result = setIn(result, PATHS[field], value);
  }

  // Supports enabled by the user without a type: the type of the preset,
  // or standard when the preset has none
  if (result.supports.enabled && result.supports.type === "none") {
    result = {
      ...result,
      supports: { ...result.supports, type: "standard" },
    };
  }

  return result;
}
