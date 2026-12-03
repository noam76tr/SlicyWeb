/**
 * SlicyWeb
 * Profile File Store
 *
 * State of the windows Export Profiles and Import Profiles (Phase 15,
 * subject 3, lot 131, ADR-043). Nothing is saved.
 *
 * Based on:
 * - GUI_SPEC.md 2.7.0 (Export Profiles Window, Import Profiles Window)
 */

import { create } from "zustand";

import type {
  ProfileFileEntry,
  ProfileImportSummary,
} from "../types/ProfileFile";

/** Export window: open (choosing), the file written, or an error */
export type ProfileExportState =
  | { status: "choosing" }
  | { status: "done"; fileName: string; count: number }
  | { status: "error"; key: string };

/** Import window: the file read, the import, its summary, or an error */
export type ProfileImportState =
  | { status: "reading" }
  | {
      status: "ready" | "importing";
      token: string;
      fileName: string;
      entries: ProfileFileEntry[];
    }
  | { status: "done"; fileName: string; summary: ProfileImportSummary }
  | { status: "error"; key: string };

interface ProfileFileStore {
  /** null: the Export window is closed */
  exportState: ProfileExportState | null;
  /** null: the Import window is closed */
  importState: ProfileImportState | null;
  setExport: (state: ProfileExportState | null) => void;
  setImport: (state: ProfileImportState | null) => void;
}

export const useProfileFileStore = create<ProfileFileStore>((set) => ({
  exportState: null,
  importState: null,
  setExport: (exportState) => set({ exportState }),
  setImport: (importState) => set({ importState }),
}));
