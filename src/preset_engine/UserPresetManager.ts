/**
 * SlicyWeb
 * User Preset Manager
 *
 * The presets of the user (main process; Phase 15, lot 126, Preset
 * Library; ADR-042; decision 138 of Noam, Q6, Q7, Q15 and Q16 A):
 * - load(): reads the presets/ folder of the user data folder (Local
 *   Custom), one file per preset; a refused file (PRE_002) is reported
 *   and ignored, the other presets stay;
 * - add(), update(), remove(): write or delete the file of the preset
 *   first, then change the presets; a failed write changes nothing
 *   (PRE_005). The id of a new preset is chosen here ("user_" + random
 *   UUID without dashes). An unknown preset is refused (PRE_001), a
 *   shipped preset is never changed (PRE_003), the same name (case
 *   ignored) is refused (PRE_004), and no preset is added past
 *   MAX_USER_PRESETS (PRE_005, reason LIMIT).
 *
 * The presets are kept sorted by name (the order of the lists, Q9 A).
 *
 * No business logic of the recommendation.
 *
 * Based on:
 * - DATA_SCHEMA.md (3.23.0: User Preset Schema, Repository Data Schema)
 * - PRINT_PRESETS_SPEC.md 1.5.0 (Preset Library)
 * - API_SPEC.md 2.5.0 (PresetIPC Channels)
 * - ERROR_CODES_SPEC.md 2.13.0 (PRE_001 to PRE_005)
 * - DECISIONS.md (ADR-042)
 */

import { randomUUID } from "node:crypto";

import { CHOSEN_PRESET_CATEGORIES } from "../constants/PresetConstants";
import { LIMIT_REASON } from "../constants/ProfileFileConstants";
import {
  MAX_USER_PRESETS,
  sameUserPresetName,
  UserPresetFileSchema,
} from "../schemas/UserPresetSchema";
import { PrinterProfileStorage } from "../storage/PrinterProfileStorage";
import type { UserPreset } from "../types/UserPreset";

/** A refused preset file, named by its file name only */
export interface RejectedUserPreset {
  fileName: string;
  code: "PRE_002";
  reason: string;
}

export interface UserPresetLoadResult {
  loaded: number;
  rejected: RejectedUserPreset[];
}

export type UserPresetErrorCode = "PRE_001" | "PRE_003" | "PRE_004" | "PRE_005";

/** Result of a change of a preset of the user */
export type UserPresetChangeResult =
  | { ok: true; preset: UserPreset }
  | { ok: false; code: UserPresetErrorCode; reason: string };

/** Version of the files written for the presets of the user */
const USER_PRESET_VERSION = "1.0.0";

/** Reason of PRE_005 when MAX_USER_PRESETS presets exist */
export { LIMIT_REASON };

/** Stored values of the shipped presets (never changed, PRE_003) */
const SHIPPED = new Set<string>(CHOSEN_PRESET_CATEGORIES);

/**
 * PRE_005: the file could not be written or deleted. The reason is the
 * system error code (ENOSPC, EACCES…), never a message with a path.
 */
function notSaved(error: unknown): UserPresetChangeResult {
  const code =
    error instanceof Error && "code" in error && typeof error.code === "string"
      ? error.code
      : null;

  return {
    ok: false,
    code: "PRE_005",
    reason: code ?? (error instanceof Error ? error.message : "File not saved"),
  };
}

function byName(a: UserPreset, b: UserPreset): number {
  return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
}

export class UserPresetManager {
  private presets: UserPreset[] = [];

  /** File name of each preset, by id */
  private readonly files = new Map<string, string>();

  private folder: string | null = null;

  public constructor(
    private readonly storage = new PrinterProfileStorage(),
    private readonly createId: () => string = () =>
      `user_${randomUUID().replaceAll("-", "")}`,
  ) {}

  /** Replaces the presets with the valid files of the folder */
  public load(folder: string): UserPresetLoadResult {
    this.folder = folder;
    this.presets = [];
    this.files.clear();

    const rejected: RejectedUserPreset[] = [];
    const content = this.storage.readFolder(folder);

    for (const { fileName, reason } of content.errors) {
      rejected.push({ fileName, code: "PRE_002", reason });
    }

    for (const file of content.files) {
      const result = UserPresetFileSchema.safeParse(file.content);

      if (!result.success) {
        const issue = result.error.issues[0];

        rejected.push({
          fileName: file.fileName,
          code: "PRE_002",
          reason: `${issue?.path.join(".") || "preset"}: ${issue?.message ?? "invalid"}`,
        });
        continue;
      }

      const preset = result.data.data;
      const refused = this.files.has(preset.id)
        ? `id: ${preset.id} is already loaded`
        : this.presets.some((item) => sameUserPresetName(item.name, preset.name))
          ? `name: ${preset.name} is already loaded`
          : this.presets.length >= MAX_USER_PRESETS
            ? `more than ${MAX_USER_PRESETS} presets`
            : null;

      if (refused) {
        rejected.push({ fileName: file.fileName, code: "PRE_002", reason: refused });
        continue;
      }

      this.presets.push(preset);
      this.files.set(preset.id, file.fileName);
    }

    this.presets.sort(byName);

    return { loaded: this.presets.length, rejected };
  }

  /** The presets of the user, sorted by name */
  public getAll(): UserPreset[] {
    return [...this.presets];
  }

  /** Adds a preset; its id is chosen here */
  public add(draft: Omit<UserPreset, "id">): UserPresetChangeResult {
    if (this.presets.length >= MAX_USER_PRESETS) {
      return { ok: false, code: "PRE_005", reason: LIMIT_REASON };
    }

    const preset: UserPreset = { ...draft, id: this.createId() };

    return this.checkName(preset) ?? this.save(preset, `${preset.id}.json`);
  }

  /** Replaces a preset of the user, found by its id */
  /**
   * Import of a profile file (lot 131, ADR-043): the preset keeps its id.
   * A preset of the user with this id is replaced; otherwise it is added
   * (limit of 100, PRE_005 LIMIT). A shipped id is refused (PRE_003).
   */
  public importPreset(preset: UserPreset): UserPresetChangeResult {
    if (SHIPPED.has(preset.id) || preset.id === "custom") {
      return { ok: false, code: "PRE_003", reason: `id: ${preset.id}` };
    }

    if (this.files.has(preset.id)) {
      return this.update(preset);
    }

    if (this.presets.length >= MAX_USER_PRESETS) {
      return { ok: false, code: "PRE_005", reason: LIMIT_REASON };
    }

    return this.checkName(preset) ?? this.save(preset, `${preset.id}.json`);
  }

  public update(preset: UserPreset): UserPresetChangeResult {
    const refused = this.checkEditable(preset.id) ?? this.checkName(preset);

    return refused ?? this.save(preset, this.files.get(preset.id)!);
  }

  /** Removes a preset of the user and its file */
  public remove(presetId: string): UserPresetChangeResult {
    const refused = this.checkEditable(presetId);

    if (refused) {
      return refused;
    }

    const preset = this.presets.find((item) => item.id === presetId)!;

    try {
      this.storage.deleteFile(this.folderOrThrow(), this.files.get(presetId)!);
    } catch (error) {
      return notSaved(error);
    }

    this.presets = this.presets.filter((item) => item.id !== presetId);
    this.files.delete(presetId);

    return { ok: true, preset };
  }

  private folderOrThrow(): string {
    if (!this.folder) {
      throw new Error("No folder for the presets of the user");
    }

    return this.folder;
  }

  /** PRE_003 for a shipped preset, PRE_001 for an unknown id */
  private checkEditable(presetId: string): UserPresetChangeResult | null {
    if (SHIPPED.has(presetId) || presetId === "custom") {
      return { ok: false, code: "PRE_003", reason: `id: ${presetId}` };
    }

    return this.files.has(presetId)
      ? null
      : { ok: false, code: "PRE_001", reason: `id: ${presetId}` };
  }

  /** PRE_004 when another preset of the user has the same name */
  private checkName(preset: UserPreset): UserPresetChangeResult | null {
    const other = this.presets.find(
      (item) => item.id !== preset.id && sameUserPresetName(item.name, preset.name),
    );

    return other ? { ok: false, code: "PRE_004", reason: preset.name } : null;
  }

  /** Writes the file, then keeps the preset */
  private save(preset: UserPreset, fileName: string): UserPresetChangeResult {
    try {
      this.storage.writeFile(this.folderOrThrow(), fileName, {
        id: preset.id,
        type: "preset",
        version: USER_PRESET_VERSION,
        source: "Local Custom",
        data: preset,
        validated: false,
      });
    } catch (error) {
      return notSaved(error);
    }

    this.presets = [
      ...this.presets.filter((item) => item.id !== preset.id),
      preset,
    ].sort(byName);
    this.files.set(preset.id, fileName);

    return { ok: true, preset };
  }
}
