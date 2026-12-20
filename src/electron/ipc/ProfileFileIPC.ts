/**
 * SlicyWeb
 * Profile File IPC
 *
 * Phase 15, subject 3: import and export of profiles (lot 131, ADR-043;
 * decision 142 of Noam, Q1 to Q22 A). The main process alone opens the
 * Windows dialogs, reads and writes the profile files (.wyprofiles) and
 * writes the profiles imported in the user data folder (Q16 A). The
 * window never sends a path to write; it knows a file read by a token.
 *
 * Channels (API_SPEC.md 2.6.0, ProfileFileIPC Channels):
 * - profile:export { selection, texts }: the Save dialog, then the file of
 *   the profiles of the user chosen (Q7 A); { canceled } or
 *   { fileName, count }
 * - profile:read { texts } (Open dialog) or { filePath } (a file dropped
 *   on the view, .wyprofiles only): the file read and checked, the status
 *   of each profile (Q10 A); { canceled } or { token, entries }
 * - profile:import { token, choices }: the profiles chosen written
 *   (Q11, Q12 A); the summary { added, replaced, skipped, failed }
 *
 * Errors: "PRF_00X Name" (ERROR_CODES_SPEC.md 2.14.0, Profile File Errors):
 * PRF_001 unreadable, PRF_002 another format or a newer version, PRF_003
 * too large or too many profiles, PRF_005 not written. A profile refused
 * by its manager (PRN, FIL, PRE codes, LIMIT) is a failure of the summary,
 * the others are written (Q13, Q14 A). An import is not undoable (Q15 A).
 *
 * Based on:
 * - API_SPEC.md 2.6.0 (ProfileFileIPC Channels)
 * - IMPORT_EXPORT_SPEC.md 3.9.0 (Profile Files)
 * - SECURITY_SPEC.md 2.4.0 (Profile Files Chosen By The User)
 * - DECISIONS.md (ADR-043)
 */

import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  type IpcMainInvokeEvent,
  type OpenDialogOptions,
  type SaveDialogOptions,
} from "electron";
import { z } from "zod";

import {
  LIMIT_REASON,
  MAX_PROFILE_FILE_BYTES,
  PROFILE_FILE_EXTENSION,
} from "../../constants/ProfileFileConstants";
import type { UserPresetManager } from "../../preset_engine/UserPresetManager";
import type { FilamentService } from "../../services/FilamentService";
import type { PrinterService } from "../../services/PrinterService";
import {
  buildProfileFile,
  planImport,
  prepareImport,
  readProfileFile,
  type CurrentProfiles,
  type ProfileOperation,
  type ReadProfile,
} from "../../storage/ProfileFile";
import type {
  KindedProfile,
  ProfileFileEntry,
  ProfileImportFailure,
  ProfileImportSummary,
  ProfileKind,
} from "../../types/ProfileFile";

const IPCResponseSchema = z.object({
  channel: z.string(),
  requestId: z.string(),
  success: z.boolean(),
  data: z.record(z.string(), z.unknown()).optional(),
  errors: z.array(z.string()).default([]),
});

type IPCResponse = z.infer<typeof IPCResponseSchema>;

/** Errors of a whole profile file (ERROR_CODES_SPEC.md 2.14.0) */
export type ProfileFileErrorCode =
  | "PRF_001"
  | "PRF_002"
  | "PRF_003"
  | "PRF_005";

const ERROR_NAMES: Record<ProfileFileErrorCode, string> = {
  PRF_001: "Profile File Unreadable",
  PRF_002: "Profile File Not Supported",
  PRF_003: "Profile File Too Large",
  PRF_005: "Profile File Not Saved",
};

export class ProfileFileError extends Error {
  public constructor(
    public readonly code: ProfileFileErrorCode,
    reason: string,
  ) {
    super(`${code} ${ERROR_NAMES[code]} (${reason})`);
  }
}

/** Texts of a Windows dialog, translated by the window */
const DialogTextSchema = z
  .object({
    title: z.string().max(200),
    filterName: z.string().min(1).max(200),
    defaultName: z.string().max(200).optional(),
  })
  .strict();

const IdListSchema = z.array(z.string().min(1).max(200)).max(1000);

const ExportSchema = z
  .object({
    selection: z
      .object({
        printerIds: IdListSchema,
        filamentIds: IdListSchema,
        presetIds: IdListSchema,
      })
      .strict(),
    texts: DialogTextSchema,
  })
  .strict();

const ReadSchema = z.union([
  z.object({ texts: DialogTextSchema }).strict(),
  z.object({ filePath: z.string().min(1).max(4096) }).strict(),
]);

const ImportSchema = z
  .object({
    token: z.string().uuid(),
    choices: z
      .array(
        z
          .object({
            index: z.number().int().min(0),
            action: z.enum(["import", "replace", "keepBoth"]),
          })
          .strict(),
      )
      .max(1000),
  })
  .strict();

/** Characters a file name of Windows cannot hold (and control characters) */
const FORBIDDEN_FILE_CHARACTERS = /[<>:"/\\|?*]/g;

/** Name of the file proposed by the Save dialog */
export function profileFileName(name: string): string {
  const cleaned = [...name]
    .filter((character) => character.charCodeAt(0) >= 32)
    .join("")
    .replace(FORBIDDEN_FILE_CHARACTERS, "")
    .trim()
    .replace(/[. ]+$/, "");

  return `${cleaned || "SlicyWeb Profiles"}${PROFILE_FILE_EXTENSION}`;
}

/** Windows dialogs; replaced in the tests */
export interface ProfileFileDialogs {
  showOpenDialog(
    window: BrowserWindow | null,
    options: OpenDialogOptions,
  ): Promise<{ canceled: boolean; filePaths: string[] }>;
  showSaveDialog(
    window: BrowserWindow | null,
    options: SaveDialogOptions,
  ): Promise<{ canceled: boolean; filePath?: string }>;
}

/** The Electron dialogs, read at each call (the e2e tests replace them) */
const electronDialogs: ProfileFileDialogs = {
  showOpenDialog: (window, options) =>
    window
      ? dialog.showOpenDialog(window, options)
      : dialog.showOpenDialog(options),
  showSaveDialog: (window, options) =>
    window
      ? dialog.showSaveDialog(window, options)
      : dialog.showSaveDialog(options),
};

export interface ProfileFileIPCOptions {
  printers: PrinterService;
  filaments: FilamentService;
  presets: UserPresetManager;
  dialogs?: ProfileFileDialogs;
  /** Folder proposed by the first dialog (Documents) */
  defaultFolder?: string;
}

/** A file read, waiting for the choices of the user */
interface PendingFile {
  token: string;
  profiles: ReadProfile[];
  entries: ProfileFileEntry[];
}

/** Code of a refused change of a manager, and whether it is the limit */
type ChangeResult =
  | { ok: true }
  | { ok: false; code: string; reason: string };

export class ProfileFileIPC {
  private readonly dialogs: ProfileFileDialogs;

  /** Folder of the last profile file of the session (never stored) */
  private lastFolder: string | null = null;

  /** The last file read (one at a time) */
  private pending: PendingFile | null = null;

  public constructor(private readonly options: ProfileFileIPCOptions) {
    this.dialogs = options.dialogs ?? electronDialogs;
  }

  private createResponse(
    channel: string,
    requestId: string,
    success: boolean,
    data?: Record<string, unknown>,
    errors: string[] = [],
  ): IPCResponse {
    return { channel, requestId, success, data: data || {}, errors };
  }

  /** Registers a channel: its result, or its error (PRF_00x) */
  private handle(
    channel: string,
    run: (
      payload: unknown,
      window: BrowserWindow | null,
    ) => Promise<Record<string, unknown>>,
  ): void {
    ipcMain.handle(
      channel,
      async (event: IpcMainInvokeEvent, requestId: string, payload: unknown) => {
        try {
          const window = event?.sender
            ? BrowserWindow.fromWebContents(event.sender)
            : null;
          const data = await run(payload, window);

          return IPCResponseSchema.parse(
            this.createResponse(channel, requestId, true, data),
          );
        } catch (error) {
          const message =
            error instanceof z.ZodError
              ? `Invalid payload: ${error.issues[0]?.message ?? "invalid"}`
              : error instanceof Error
                ? error.message
                : "Unknown error";
          const code = error instanceof ProfileFileError ? error.code : null;

          return IPCResponseSchema.parse(
            this.createResponse(channel, requestId, false, { code }, [message]),
          );
        }
      },
    );
  }

  private defaultFolder(): string {
    if (this.lastFolder) {
      return this.lastFolder;
    }

    if (this.options.defaultFolder) {
      return this.options.defaultFolder;
    }

    try {
      return app.getPath("documents");
    } catch {
      return os.homedir();
    }
  }

  /** The profiles here (printers, filaments, presets of the user) */
  private current(): CurrentProfiles {
    return {
      printers: this.options.printers.getPrinters(),
      userPrinterIds: this.options.printers.getUserPrinterIds(),
      filaments: this.options.filaments.getFilaments(),
      userFilamentIds: this.options.filaments.getUserFilamentIds(),
      presets: this.options.presets.getAll(),
    };
  }

  /** The profiles of the user chosen; a profile of SlicyWeb is ignored */
  private chosenProfiles(selection: z.infer<typeof ExportSchema>["selection"]) {
    const current = this.current();
    const userPrinters = new Set(current.userPrinterIds);
    const userFilaments = new Set(current.userFilamentIds);
    const pick = <T extends { id: string }>(
      items: T[],
      ids: string[],
      mine: (item: T) => boolean,
    ): T[] => {
      const wanted = new Set(ids);
      return items.filter((item) => wanted.has(item.id) && mine(item));
    };

    return [
      ...pick(current.printers, selection.printerIds, (item) =>
        userPrinters.has(item.id),
      ).map((profile): KindedProfile => ({ kind: "printer", profile })),
      ...pick(current.filaments, selection.filamentIds, (item) =>
        userFilaments.has(item.id),
      ).map((profile): KindedProfile => ({ kind: "filament", profile })),
      ...pick(current.presets, selection.presetIds, () => true).map(
        (profile): KindedProfile => ({ kind: "preset", profile }),
      ),
    ];
  }

  /** Writes the file through a temporary file (PRF_003, PRF_005) */
  private writeFile(filePath: string, content: unknown): void {
    const text = `${JSON.stringify(content, null, 2)}\n`;

    if (new TextEncoder().encode(text).length > MAX_PROFILE_FILE_BYTES) {
      throw new ProfileFileError("PRF_003", "more than 5 MB");
    }

    const temporaryPath = `${filePath}.tmp`;

    try {
      fs.writeFileSync(temporaryPath, text, "utf8");
      fs.renameSync(temporaryPath, filePath);
    } catch (error) {
      fs.rmSync(temporaryPath, { force: true });
      throw new ProfileFileError(
        "PRF_005",
        error instanceof Error && "code" in error
          ? String(error.code)
          : "not written",
      );
    }
  }

  /** Reads a file: its size first, then its text (PRF_001, PRF_003) */
  private readFile(filePath: string): string {
    if (!filePath.toLowerCase().endsWith(PROFILE_FILE_EXTENSION)) {
      throw new ProfileFileError("PRF_002", "extension");
    }

    let size: number;

    try {
      size = fs.statSync(filePath).size;
    } catch {
      throw new ProfileFileError("PRF_001", "not found");
    }

    if (size > MAX_PROFILE_FILE_BYTES) {
      throw new ProfileFileError("PRF_003", "more than 5 MB");
    }

    try {
      return fs.readFileSync(filePath, "utf8");
    } catch {
      throw new ProfileFileError("PRF_001", "not read");
    }
  }

  /** A file read and checked, kept for profile:import */
  private open(filePath: string): Record<string, unknown> {
    const reading = readProfileFile(this.readFile(filePath));

    if (!reading.ok) {
      throw new ProfileFileError(reading.code, reading.reason);
    }

    this.lastFolder = path.dirname(filePath);
    this.pending = {
      token: randomUUID(),
      profiles: reading.profiles,
      entries: planImport(reading.profiles, this.current()),
    };

    return {
      token: this.pending.token,
      fileName: path.basename(filePath),
      entries: this.pending.entries,
    };
  }

  /** Writes one profile through its manager */
  private write(operation: ProfileOperation): ChangeResult {
    const { value } = operation;
    const result =
      value.kind === "printer"
        ? this.options.printers.importUserPrinter(value.profile)
        : value.kind === "filament"
          ? this.options.filaments.importUserFilament(value.profile)
          : this.options.presets.importPreset(value.profile);

    return result.ok
      ? { ok: true }
      : { ok: false, code: result.code, reason: result.reason };
  }

  private newId(kind: ProfileKind): string {
    // The ids of the managers: printers with dashes, the others without
    return kind === "printer"
      ? `user_${randomUUID()}`
      : `user_${randomUUID().replaceAll("-", "")}`;
  }

  public register(): void {
    this.handle("profile:export", async (payload, window) => {
      const { selection, texts } = ExportSchema.parse(payload);
      const profiles = this.chosenProfiles(selection);

      if (profiles.length === 0) {
        throw new Error("No profile of the user chosen.");
      }

      const result = await this.dialogs.showSaveDialog(window, {
        title: texts.title,
        defaultPath: path.join(
          this.defaultFolder(),
          profileFileName(texts.defaultName ?? ""),
        ),
        filters: [{ name: texts.filterName, extensions: ["wyprofiles"] }],
      });

      if (result.canceled || !result.filePath) {
        return { canceled: true };
      }

      const filePath = result.filePath.toLowerCase().endsWith(
        PROFILE_FILE_EXTENSION,
      )
        ? result.filePath
        : `${result.filePath}${PROFILE_FILE_EXTENSION}`;

      this.writeFile(
        filePath,
        buildProfileFile(profiles, new Date().toISOString()),
      );
      this.lastFolder = path.dirname(filePath);

      return { fileName: path.basename(filePath), count: profiles.length };
    });

    this.handle("profile:read", async (payload, window) => {
      const request = ReadSchema.parse(payload);

      if ("filePath" in request) {
        return this.open(request.filePath);
      }

      const result = await this.dialogs.showOpenDialog(window, {
        title: request.texts.title,
        defaultPath: this.defaultFolder(),
        properties: ["openFile"],
        filters: [
          { name: request.texts.filterName, extensions: ["wyprofiles"] },
        ],
      });

      const filePath = result.filePaths[0];

      return result.canceled || !filePath
        ? { canceled: true }
        : this.open(filePath);
    });

    this.handle("profile:import", async (payload) => {
      const { token, choices } = ImportSchema.parse(payload);
      const pending = this.pending;

      if (!pending || pending.token !== token) {
        throw new Error("No profile file read for this token.");
      }

      this.pending = null;

      const operations = prepareImport(
        pending.profiles,
        pending.entries,
        choices,
        this.current(),
        (kind) => this.newId(kind),
      );
      const summary: ProfileImportSummary = {
        added: 0,
        replaced: 0,
        skipped: 0,
        failed: [],
      };

      for (const operation of operations) {
        const result = this.write(operation);

        if (!result.ok) {
          const failure: ProfileImportFailure = {
            index: operation.index,
            name: pending.entries[operation.index]?.name ?? "",
            code: result.code,
            limit: result.reason === LIMIT_REASON,
          };
          summary.failed.push(failure);
          continue;
        }

        if (operation.action === "replace") {
          summary.replaced += 1;
        } else {
          summary.added += 1;
        }
      }

      summary.skipped =
        pending.entries.length -
        summary.added -
        summary.replaced -
        summary.failed.length;

      return { summary };
    });
  }
}
