/**
 * SlicyWeb
 * Profile File Service
 *
 * Window side of the import and export of profiles (Phase 15, subject 3,
 * lot 131, ADR-043; decision 142 of Noam, Q1 to Q22 A):
 * - openExport(): File > Export Profiles…, Printer > Export Profile and
 *   Filament > Export Filament open the Export window (Q7, Q9 A);
 * - exportProfiles(): profile:export, the profiles of the user checked;
 * - openImport(): File > Import Profiles…, Printer > Import Profile and
 *   Filament > Import Filament: profile:read with the Open dialog, then the
 *   Import window with the status of each profile (Q9, Q10 A);
 * - dropFiles(): a .wyprofiles file dropped on the view is read the same
 *   way (Q9 A); the other files dropped go on to the import of models;
 * - importChosen(): profile:import with the choices of the user (Q11 A),
 *   then the printers, the filaments and the presets are read again; a
 *   profile replaced marks the project modified when it has objects
 *   (Q15 A: not undoable).
 *
 * The window never reads nor writes a file (SECURITY_SPEC.md 2.4.0). The
 * texts of the Windows dialogs are given by the GUI (setDialogTexts).
 *
 * Domain: Service. Depends on State Management and the IPC bridge
 * (DOMAINS_DEPENDENCY_MATRIX.md).
 *
 * Based on:
 * - API_SPEC.md 2.6.0 (ProfileFileIPC Channels)
 * - GUI_SPEC.md 2.7.0 (Export Profiles Window, Import Profiles Window)
 * - DECISIONS.md (ADR-043)
 */

import { z } from "zod";

import { PROFILE_FILE_EXTENSION } from "../constants/ProfileFileConstants";
import { useObjectStore } from "../state/objectStore";
import { useProfileFileStore } from "../state/profileFileStore";
import type {
  ProfileExportSelection,
  ProfileImportChoice,
} from "../types/ProfileFile";

import { MaterialSelectionService } from "./MaterialSelectionService";
import { PrinterSelectionService } from "./PrinterSelectionService";
import { ProjectService } from "./ProjectService";
import { RecommendationService } from "./RecommendationService";

type Bridge = Pick<Window["slicyWeb"], "invoke">;

/** Texts of the Windows dialogs, translated by the GUI */
export interface ProfileDialogTexts {
  exportTitle: string;
  importTitle: string;
  filterName: string;
  defaultName: string;
}

let dialogTexts: ProfileDialogTexts = {
  exportTitle: "Export Profiles",
  importTitle: "Import Profiles",
  filterName: "SlicyWeb profiles",
  defaultName: "SlicyWeb Profiles",
};

/** Error codes the windows show (ERROR_CODES_SPEC.md 2.14.0) */
const FILE_ERRORS = ["PRF_001", "PRF_002", "PRF_003", "PRF_005"] as const;

const ResponseSchema = z.object({
  success: z.boolean(),
  data: z.record(z.string(), z.unknown()).optional(),
  errors: z.array(z.string()).default([]),
});

const EntrySchema = z.object({
  index: z.number().int().min(0),
  kind: z.enum(["printer", "filament", "preset"]).nullable(),
  name: z.string(),
  status: z.enum(["new", "identical", "different", "refused"]),
  refusal: z.enum(["invalid", "official", "duplicate", "limit"]).nullable(),
  detail: z.string().nullable(),
});

const ReadSchema = z.union([
  z.object({ canceled: z.literal(true) }),
  z.object({
    token: z.string(),
    fileName: z.string(),
    entries: z.array(EntrySchema),
  }),
]);

const ExportedSchema = z.union([
  z.object({ canceled: z.literal(true) }),
  z.object({ fileName: z.string(), count: z.number().int() }),
]);

const SummarySchema = z.object({
  summary: z.object({
    added: z.number().int(),
    replaced: z.number().int(),
    skipped: z.number().int(),
    failed: z.array(
      z.object({
        index: z.number().int(),
        name: z.string(),
        code: z.string(),
        limit: z.boolean(),
      }),
    ),
  }),
});

function getBridge(): Bridge | null {
  return typeof globalThis.window?.slicyWeb?.invoke === "function"
    ? globalThis.window.slicyWeb
    : null;
}

/** Key of the message of a refused file */
export function fileErrorKey(errors: string[]): string {
  const code = FILE_ERRORS.find((item) =>
    errors.some((error) => error.startsWith(item)),
  );

  return code ? `profileFile.error.${code}` : "profileFile.error.other";
}

async function invoke(
  channel: string,
  payload: unknown,
): Promise<
  { ok: true; data: Record<string, unknown> } | { ok: false; key: string }
> {
  const bridge = getBridge();

  if (!bridge) {
    return { ok: false, key: "profileFile.error.other" };
  }

  try {
    const response = ResponseSchema.safeParse(
      await bridge.invoke(channel, payload),
    );

    if (!response.success) {
      return { ok: false, key: "profileFile.error.other" };
    }

    return response.data.success
      ? { ok: true, data: response.data.data ?? {} }
      : { ok: false, key: fileErrorKey(response.data.errors) };
  } catch {
    return { ok: false, key: "profileFile.error.other" };
  }
}

/** Shows the Import window with the profiles of a file read */
async function read(payload: unknown): Promise<void> {
  const store = useProfileFileStore.getState();
  store.setImport({ status: "reading" });

  const result = await invoke("profile:read", payload);

  if (!result.ok) {
    useProfileFileStore.getState().setImport({ status: "error", key: result.key });
    return;
  }

  const data = ReadSchema.safeParse(result.data);

  if (!data.success) {
    useProfileFileStore
      .getState()
      .setImport({ status: "error", key: "profileFile.error.other" });
    return;
  }

  if ("canceled" in data.data) {
    useProfileFileStore.getState().setImport(null);
    return;
  }

  useProfileFileStore.getState().setImport({
    status: "ready",
    token: data.data.token,
    fileName: data.data.fileName,
    entries: data.data.entries,
  });
}

export const ProfileFileService = {
  setDialogTexts(texts: ProfileDialogTexts): void {
    dialogTexts = texts;
  },

  openExport(): void {
    useProfileFileStore.getState().setExport({ status: "choosing" });
  },

  closeExport(): void {
    useProfileFileStore.getState().setExport(null);
  },

  /** profile:export: the Save dialog, then the file (Q7 A) */
  async exportProfiles(selection: ProfileExportSelection): Promise<void> {
    const result = await invoke("profile:export", {
      selection,
      texts: {
        title: dialogTexts.exportTitle,
        filterName: dialogTexts.filterName,
        defaultName: dialogTexts.defaultName,
      },
    });
    const store = useProfileFileStore.getState();

    if (!result.ok) {
      store.setExport({ status: "error", key: result.key });
      return;
    }

    const data = ExportedSchema.safeParse(result.data);

    if (!data.success) {
      store.setExport({ status: "error", key: "profileFile.error.other" });
      return;
    }

    if ("canceled" in data.data) {
      return;
    }

    store.setExport({
      status: "done",
      fileName: data.data.fileName,
      count: data.data.count,
    });
  },

  /** profile:read with the Open dialog (Q9 A) */
  async openImport(): Promise<void> {
    await read({
      texts: {
        title: dialogTexts.importTitle,
        filterName: dialogTexts.filterName,
      },
    });
  },

  /**
   * Files dropped on the view: the first .wyprofiles file is read and
   * shown in the Import window. Returns the other files.
   */
  dropFiles(files: File[]): File[] {
    const profileFile = files.find((file) =>
      file.name.toLowerCase().endsWith(PROFILE_FILE_EXTENSION),
    );

    if (!profileFile) {
      return files;
    }

    const filePath =
      globalThis.window?.slicyWeb?.getPathForFile?.(profileFile) ?? "";

    if (filePath) {
      void read({ filePath });
    } else {
      useProfileFileStore
        .getState()
        .setImport({ status: "error", key: "profileFile.error.PRF_001" });
    }

    return files.filter(
      (file) => !file.name.toLowerCase().endsWith(PROFILE_FILE_EXTENSION),
    );
  },

  /**
   * profile:import with the choices (Q11 A), then the lists read again.
   * A profile replaced marks the project modified (Q15 A).
   */
  async importChosen(choices: ProfileImportChoice[]): Promise<void> {
    const current = useProfileFileStore.getState().importState;

    if (current?.status !== "ready") {
      return;
    }

    useProfileFileStore.getState().setImport({ ...current, status: "importing" });

    const result = await invoke("profile:import", {
      token: current.token,
      choices,
    });

    if (!result.ok) {
      useProfileFileStore.getState().setImport({ status: "error", key: result.key });
      return;
    }

    const data = SummarySchema.safeParse(result.data);

    if (!data.success) {
      useProfileFileStore
        .getState()
        .setImport({ status: "error", key: "profileFile.error.other" });
      return;
    }

    const { summary } = data.data;

    await PrinterSelectionService.reload();
    await MaterialSelectionService.reload();
    await RecommendationService.loadPresets();

    if (summary.replaced > 0 && useObjectStore.getState().objects.length > 0) {
      ProjectService.markChanged();
    }

    useProfileFileStore.getState().setImport({
      status: "done",
      fileName: current.fileName,
      summary,
    });
  },

  closeImport(): void {
    useProfileFileStore.getState().setImport(null);
  },
};
