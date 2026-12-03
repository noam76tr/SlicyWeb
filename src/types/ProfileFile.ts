/**
 * SlicyWeb
 * Profile File Types
 *
 * Phase 15, subject 3: import and export of profiles (lot 131, ADR-043;
 * decision 142 of Noam, Q1 to Q22 A). A profile file (.wyprofiles) holds
 * printers, filaments and presets of the user, each in the envelope of its
 * file in the user data folder (Repository Data Schema).
 *
 * Based on:
 * - DATA_SCHEMA.md 3.24.0 (Profile File Schema)
 * - IMPORT_EXPORT_SPEC.md 3.9.0 (Profile Files)
 * - API_SPEC.md 2.6.0 (ProfileFileIPC Channels)
 */

import type { Filament } from "./Filament";
import type { Printer } from "./Printer";
import type { UserPreset } from "./UserPreset";

/** Kinds of profile a file holds (Q1 A) */
export type ProfileKind = "printer" | "filament" | "preset";

/** A profile of a file, with its kind */
export type KindedProfile =
  | { kind: "printer"; profile: Printer }
  | { kind: "filament"; profile: Filament }
  | { kind: "preset"; profile: UserPreset };

/**
 * Status of a profile of a file before the import (Q10 A): not here, here
 * and the same, here and different, or refused
 */
export type ProfileEntryStatus = "new" | "identical" | "different" | "refused";

/**
 * Why a profile is refused (Q5, Q13, Q14 A): invalid (schema, id, kind),
 * a profile of SlicyWeb (Official), the same id twice in the file, or the
 * limit of 100 of its kind
 */
export type ProfileRefusal = "invalid" | "official" | "duplicate" | "limit";

/** One profile of a file, as the Import window lists it */
export interface ProfileFileEntry {
  /** Place of the profile in the file, from 0 */
  index: number;
  /** null when the kind cannot be read */
  kind: ProfileKind | null;
  /** Name shown (brand and model, brand and name, name of the preset) */
  name: string;
  status: ProfileEntryStatus;
  refusal: ProfileRefusal | null;
  /** First error of the schema, for a profile refused as invalid */
  detail: string | null;
}

/**
 * What to do with a profile chosen (Q11 A): add a new profile, replace the
 * profile with the same id, or keep both (a copy with a new id and "(2)")
 */
export type ProfileImportAction = "import" | "replace" | "keepBoth";

export interface ProfileImportChoice {
  index: number;
  action: ProfileImportAction;
}

/** A profile that could not be written */
export interface ProfileImportFailure {
  index: number;
  name: string;
  /** PRN_00x, FIL_00x, PRE_00x or PRF_004 */
  code: string;
  /** true for the limit of 100 of its kind */
  limit: boolean;
}

/** Result of an import (Q10 A): counts and failures */
export interface ProfileImportSummary {
  added: number;
  replaced: number;
  skipped: number;
  failed: ProfileImportFailure[];
}

/** Profiles of the user chosen in the Export window (Q7 A) */
export interface ProfileExportSelection {
  printerIds: string[];
  filamentIds: string[];
  presetIds: string[];
}
