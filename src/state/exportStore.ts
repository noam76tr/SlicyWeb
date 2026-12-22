/**
 * SlicyWeb
 * Export Store
 *
 * State of the export to the target slicer in the window (Phase 14, lot
 * 117; SLICER_EXPORT_SPEC.md 2.1.0, Export Window, Project Data):
 * - targetSlicer: the target slicer of the project (DATA_SCHEMA.md 3.19.0,
 *   Project Schema: targetSlicer), saved with the project;
 * - lastSlicer: the last slicer chosen (settings.json, export.lastSlicer);
 *   a new project starts with it;
 * - the Export window: open, its step, the result of the last check, the
 *   report of the last export (never stored, Q25 A).
 *
 * Written by SlicerExportService only.
 */

import { create } from "zustand";

import type { TargetSlicer } from "../constants/SlicerExportConstants";
import type { ExportIssue, ExportReport } from "../types/SlicerExport";
import type { CuraProfileRecord } from "../types/UserPreferences";

/** Result of the check of the main process (export:slicer, check) */
export interface ExportCheckResult {
  errors: ExportIssue[];
  warnings: ExportIssue[];
  versions: string[];
  printerProfile: string | null;
  filamentProfile: string | null;
}

/**
 * Step of the Export window:
 * - waiting: analyses or recommendations in progress (lot 115 Q19 A);
 * - checking: the main process checks the plate;
 * - ready: the check is shown (errors, warnings), Export… may be clicked;
 * - exporting: the Save dialog is open, or the files are written;
 * - done: the report is shown;
 * - failed: the export failed (EXP_005, EXP_006)
 */
export type ExportStep =
  | "waiting"
  | "checking"
  | "ready"
  | "exporting"
  | "done"
  | "failed";

interface ExportState {
  targetSlicer: TargetSlicer | null;
  lastSlicer: TargetSlicer | null;
  open: boolean;
  step: ExportStep;
  check: ExportCheckResult | null;
  report: ExportReport | null;
  /** Token of the last 3MF written ("Show in folder") */
  exportId: string | null;
  /** Code of the failure (EXP_005, EXP_006) */
  failure: string | null;
  /**
   * Stable profiles of Cura exported (export.curaProfiles, lot 181) and,
   * after an export to Cura, the state of the profile of the report: new,
   * unchanged since its last export, or changed (to import again)
   */
  curaProfiles: CuraProfileRecord[];
  profileStatus: "new" | "unchanged" | "changed" | null;

  set: (state: Partial<Omit<ExportState, "set">>) => void;
}

export const useExportStore = create<ExportState>((set) => ({
  targetSlicer: null,
  lastSlicer: null,
  open: false,
  step: "waiting",
  check: null,
  report: null,
  exportId: null,
  failure: null,
  curaProfiles: [],
  profileStatus: null,

  set: (state) => set(state),
}));
