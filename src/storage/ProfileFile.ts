/**
 * SlicyWeb
 * Profile File
 *
 * Phase 15, subject 3: import and export of profiles (lot 131, ADR-043;
 * decision 142 of Noam, Q1 to Q22 A). Pure functions, without Electron
 * and without the file system (the main process reads and writes the
 * files, ProfileFileIPC):
 * - buildProfileFile(): the content of a .wyprofiles file: a header, then
 *   the profiles of the user in the envelope of their file (Q3 A);
 * - readProfileFile(): the text of a file checked: PRF_001 not JSON,
 *   PRF_002 another format or a newer version, PRF_003 too many profiles;
 *   each profile checked on its own with the schema of its kind (Q13 A);
 * - planImport(): the status of each profile against the profiles here:
 *   new, identical, different or refused (Q10, Q14 A);
 * - prepareImport(): the profiles to write for the choices of the user,
 *   with a new id for "Keep both" and "(2)" after a name already taken
 *   (Q11, Q12 A).
 *
 * The profiles of SlicyWeb (Official) are never exported nor imported
 * (Q5 A): a file holds Local Custom profiles only.
 *
 * Based on:
 * - DATA_SCHEMA.md 3.24.0 (Profile File Schema)
 * - IMPORT_EXPORT_SPEC.md 3.9.0 (Profile Files)
 * - SECURITY_SPEC.md 2.4.0 (Profile Files Chosen By The User)
 * - ERROR_CODES_SPEC.md 2.14.0 (PRF_001 to PRF_003)
 */

import { APPLICATION_VERSION } from "../constants/ApplicationConstants";
import {
  MAX_PROFILES_PER_FILE,
  MAX_USER_FILAMENTS,
  MAX_USER_PRINTERS,
  PROFILE_FILE_FORMAT,
  PROFILE_FILE_FORMAT_VERSION,
} from "../constants/ProfileFileConstants";
import { FilamentProfileFileSchema } from "../schemas/FilamentSchema";
import { PrinterProfileFileSchema } from "../schemas/PrinterSchema";
import {
  ProfileFileHeaderSchema,
  ProfileFileIdSchema,
} from "../schemas/ProfileFileSchema";
import {
  MAX_USER_PRESET_NAME_LENGTH,
  MAX_USER_PRESETS,
  UserPresetFileSchema,
} from "../schemas/UserPresetSchema";
import type { Filament } from "../types/Filament";
import type { Printer } from "../types/Printer";
import type {
  KindedProfile,
  ProfileFileEntry,
  ProfileImportChoice,
  ProfileKind,
  ProfileRefusal,
} from "../types/ProfileFile";
import type { UserPreset } from "../types/UserPreset";

/** Version of the envelope of a profile of the user */
const USER_PROFILE_VERSION = "1.0.0";

const USER_SOURCE = "Local Custom";

/** Errors of a whole file (ERROR_CODES_SPEC.md, Profile File Errors) */
export type ProfileFileErrorCode = "PRF_001" | "PRF_002" | "PRF_003";

/** A profile of a file once read: valid, or refused with its reason */
export interface ReadProfile {
  index: number;
  kind: ProfileKind | null;
  name: string;
  /** null when refused */
  value: KindedProfile | null;
  refusal: Exclude<ProfileRefusal, "limit"> | null;
  detail: string | null;
}

export type ProfileFileReading =
  | { ok: true; profiles: ReadProfile[] }
  | { ok: false; code: ProfileFileErrorCode; reason: string };

/** The profiles here, against which a file is compared */
export interface CurrentProfiles {
  printers: Printer[];
  userPrinterIds: string[];
  filaments: Filament[];
  userFilamentIds: string[];
  presets: UserPreset[];
}

/** A profile to write: added (new id or the id of the file) or replaced */
export interface ProfileOperation {
  index: number;
  action: "add" | "replace";
  value: KindedProfile;
}

/** Limits of the profiles of the user, by kind */
const LIMITS: Record<ProfileKind, number> = {
  printer: MAX_USER_PRINTERS,
  filament: MAX_USER_FILAMENTS,
  preset: MAX_USER_PRESETS,
};

/** Name shown for a profile */
export function profileName(value: KindedProfile): string {
  switch (value.kind) {
    case "printer":
      return `${value.profile.brand} ${value.profile.model}`;
    case "filament":
      return [value.profile.brand, value.profile.name, value.profile.color]
        .filter((part) => part)
        .join(" ");
    case "preset":
      return value.profile.name;
  }
}

/** The envelope of a profile of the user, as in the user data folder */
function envelopeOf(value: KindedProfile): Record<string, unknown> {
  return {
    id: value.profile.id,
    type: value.kind,
    version: USER_PROFILE_VERSION,
    source: USER_SOURCE,
    data: value.profile,
    validated: false,
  };
}

/** Content of a profile file (Q3 A); createdAt is an ISO date */
export function buildProfileFile(
  profiles: KindedProfile[],
  createdAt: string,
): Record<string, unknown> {
  return {
    format: PROFILE_FILE_FORMAT,
    formatVersion: PROFILE_FILE_FORMAT_VERSION,
    applicationVersion: APPLICATION_VERSION,
    createdAt,
    profiles: profiles.map(envelopeOf),
  };
}

/** Major part of a version "1.2.3" */
function majorOf(version: string): number {
  return Number(version.split(".")[0]);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A name for a profile that could not be read: its id, or its place */
function fallbackName(content: unknown, index: number): string {
  if (isRecord(content) && isRecord(content.data)) {
    const data = content.data;
    const parts = ["brand", "model", "name"]
      .map((key) => data[key])
      .filter((part): part is string => typeof part === "string" && part !== "");

    if (parts.length > 0) {
      return parts.join(" ").slice(0, 120);
    }
  }

  return `#${index + 1}`;
}

/** First issue of a schema, "path: message" */
function firstIssue(error: {
  issues: { path: (string | number)[]; message: string }[];
}): string {
  const issue = error.issues[0];

  return `${issue?.path.join(".") || "profile"}: ${issue?.message ?? "invalid"}`;
}

/** One profile of the list, checked with the schema of its kind */
function readOne(content: unknown, index: number): ReadProfile {
  const kind =
    isRecord(content) &&
    (content.type === "printer" ||
      content.type === "filament" ||
      content.type === "preset")
      ? content.type
      : null;
  const refused = (
    refusal: Exclude<ProfileRefusal, "limit">,
    detail: string | null,
  ): ReadProfile => ({
    index,
    kind,
    name: fallbackName(content, index),
    value: null,
    refusal,
    detail,
  });

  if (!kind || !isRecord(content)) {
    return refused("invalid", "type: printer, filament or preset");
  }

  // A profile of SlicyWeb is never imported (Q5 A)
  if (content.source !== USER_SOURCE) {
    return refused("official", null);
  }

  const id = ProfileFileIdSchema.safeParse(content.id);

  if (!id.success) {
    return refused("invalid", firstIssue({
      issues: id.error.issues.map((issue) => ({ ...issue, path: ["id"] })),
    }));
  }

  let value: KindedProfile;

  if (kind === "printer") {
    const result = PrinterProfileFileSchema.safeParse(content);
    if (!result.success) {
      return refused("invalid", firstIssue(result.error));
    }
    value = { kind, profile: result.data.data };
  } else if (kind === "filament") {
    const result = FilamentProfileFileSchema.safeParse(content);
    if (!result.success) {
      return refused("invalid", firstIssue(result.error));
    }
    value = { kind, profile: result.data.data };
  } else {
    const result = UserPresetFileSchema.safeParse(content);
    if (!result.success) {
      return refused("invalid", firstIssue(result.error));
    }
    value = { kind, profile: result.data.data };
  }

  return {
    index,
    kind,
    name: profileName(value),
    value,
    refusal: null,
    detail: null,
  };
}

/**
 * Reads the text of a profile file (Q13 A): the whole file is refused
 * when it is not JSON (PRF_001), of another format or of a newer major
 * version (PRF_002), or with more than 300 profiles (PRF_003); otherwise
 * each profile is read on its own. The same id twice: the second is
 * refused.
 */
export function readProfileFile(text: string): ProfileFileReading {
  let content: unknown;

  try {
    content = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch (error) {
    return {
      ok: false,
      code: "PRF_001",
      reason: error instanceof Error ? error.message : "Not JSON",
    };
  }

  if (!isRecord(content) || content.format !== PROFILE_FILE_FORMAT) {
    return { ok: false, code: "PRF_002", reason: "format" };
  }

  if (
    typeof content.formatVersion === "string" &&
    majorOf(content.formatVersion) > majorOf(PROFILE_FILE_FORMAT_VERSION)
  ) {
    return {
      ok: false,
      code: "PRF_002",
      reason: `formatVersion: ${content.formatVersion}`,
    };
  }

  if (
    Array.isArray(content.profiles) &&
    content.profiles.length > MAX_PROFILES_PER_FILE
  ) {
    return {
      ok: false,
      code: "PRF_003",
      reason: `${content.profiles.length} profiles`,
    };
  }

  const header = ProfileFileHeaderSchema.safeParse(content);

  if (!header.success) {
    return { ok: false, code: "PRF_002", reason: firstIssue(header.error) };
  }

  const seen = new Set<string>();
  const profiles = header.data.profiles.map((item, index) => {
    const read = readOne(item, index);

    if (!read.value) {
      return read;
    }

    const key = `${read.value.kind}\n${read.value.profile.id}`;

    if (seen.has(key)) {
      return { ...read, value: null, refusal: "duplicate" as const };
    }

    seen.add(key);
    return read;
  });

  return { ok: true, profiles };
}

/** JSON with the keys sorted: two profiles compared by their content */
function stableText(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableText).join(",")}]`;
  }

  if (isRecord(value)) {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableText(value[key])}`)
      .join(",")}}`;
  }

  return JSON.stringify(value) ?? "null";
}

/** Profiles of a kind here, and those of the user */
function hereOf(
  kind: ProfileKind,
  current: CurrentProfiles,
): { all: { id: string }[]; user: Set<string> } {
  switch (kind) {
    case "printer":
      return { all: current.printers, user: new Set(current.userPrinterIds) };
    case "filament":
      return { all: current.filaments, user: new Set(current.userFilamentIds) };
    case "preset":
      return {
        all: current.presets,
        user: new Set(current.presets.map((preset) => preset.id)),
      };
  }
}

/**
 * Status of each profile of a file (Q10, Q14 A). A profile with the id of
 * a profile of SlicyWeb is refused (Q5 A). The new profiles past the limit
 * of 100 of their kind are refused (limit).
 */
export function planImport(
  profiles: ReadProfile[],
  current: CurrentProfiles,
): ProfileFileEntry[] {
  const room: Record<ProfileKind, number> = {
    printer: LIMITS.printer - current.userPrinterIds.length,
    filament: LIMITS.filament - current.userFilamentIds.length,
    preset: LIMITS.preset - current.presets.length,
  };

  return profiles.map((read): ProfileFileEntry => {
    const base = {
      index: read.index,
      kind: read.kind,
      name: read.name,
      detail: read.detail,
    };

    if (!read.value) {
      return { ...base, status: "refused", refusal: read.refusal };
    }

    const { kind, profile } = read.value;
    const here = hereOf(kind, current);
    const same = here.all.find((item) => item.id === profile.id);

    if (same && !here.user.has(profile.id)) {
      return { ...base, status: "refused", refusal: "official" };
    }

    if (same) {
      return {
        ...base,
        status:
          stableText(same) === stableText(profile) ? "identical" : "different",
        refusal: null,
      };
    }

    if (room[kind] <= 0) {
      return { ...base, status: "refused", refusal: "limit" };
    }

    room[kind] -= 1;
    return { ...base, status: "new", refusal: null };
  });
}

/** Name key of a profile: two profiles of a kind may not share it */
function nameKey(value: KindedProfile): string {
  switch (value.kind) {
    case "printer":
      return `${value.profile.brand}\n${value.profile.model}`
        .trim()
        .toLowerCase();
    case "filament":
      return [value.profile.brand, value.profile.name, value.profile.color ?? ""]
        .map((part) => part.trim().toLowerCase())
        .join("\n");
    case "preset":
      return value.profile.name.trim().toLocaleLowerCase();
  }
}

/** The profile with "(n)" after its name (model, name of a filament or preset) */
function withNumber(value: KindedProfile, number: number): KindedProfile {
  const suffix = ` (${number})`;

  switch (value.kind) {
    case "printer":
      return {
        kind: "printer",
        profile: { ...value.profile, model: `${value.profile.model}${suffix}` },
      };
    case "filament":
      return {
        kind: "filament",
        profile: { ...value.profile, name: `${value.profile.name}${suffix}` },
      };
    case "preset": {
      // At most 50 characters: the end of a long name gives way
      const room = MAX_USER_PRESET_NAME_LENGTH - [...suffix].length;
      const name = [...value.profile.name].slice(0, room).join("").trimEnd();

      return {
        kind: "preset",
        profile: { ...value.profile, name: `${name}${suffix}` },
      };
    }
  }
}

/** Name keys of the profiles here, by kind */
function takenNames(current: CurrentProfiles): Record<ProfileKind, Set<string>> {
  return {
    printer: new Set(
      current.printers.map((profile) => nameKey({ kind: "printer", profile })),
    ),
    filament: new Set(
      current.filaments.map((profile) => nameKey({ kind: "filament", profile })),
    ),
    preset: new Set(
      current.presets.map((profile) => nameKey({ kind: "preset", profile })),
    ),
  };
}

/**
 * The profiles to write for the choices of the user (Q11, Q12 A): a new
 * profile keeps the id of the file; "Keep both" gives a copy with a new id;
 * an added profile whose name is taken (here or by a profile added before
 * it) gets "(2)", "(3)"… after its name. "Replace" keeps the id and the
 * name of the file. The choices of refused or identical profiles are
 * ignored.
 */
export function prepareImport(
  profiles: ReadProfile[],
  entries: ProfileFileEntry[],
  choices: ProfileImportChoice[],
  current: CurrentProfiles,
  createId: (kind: ProfileKind) => string,
): ProfileOperation[] {
  const taken = takenNames(current);
  const operations: ProfileOperation[] = [];

  for (const choice of choices) {
    const read = profiles[choice.index];
    const entry = entries[choice.index];

    if (!read?.value || !entry) {
      continue;
    }

    const allowed =
      (entry.status === "new" && choice.action === "import") ||
      (entry.status === "different" &&
        (choice.action === "replace" || choice.action === "keepBoth"));

    if (!allowed) {
      continue;
    }

    if (choice.action === "replace") {
      operations.push({ index: read.index, action: "replace", value: read.value });
      continue;
    }

    let value: KindedProfile =
      choice.action === "keepBoth"
        ? ({
            kind: read.value.kind,
            profile: { ...read.value.profile, id: createId(read.value.kind) },
          } as KindedProfile)
        : read.value;
    const names = taken[value.kind];
    const original = value;

    for (let number = 2; names.has(nameKey(value)); number += 1) {
      value = withNumber(original, number);
    }

    names.add(nameKey(value));
    operations.push({ index: read.index, action: "add", value });
  }

  return operations;
}
