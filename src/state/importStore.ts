/**
 * SlicyWeb
 * Import Store Definition
 *
 * Imports in progress and their result, displayed by the GUI
 * (progress, success, errors; IMPORT_EXPORT_SPEC.md, Performance
 * Requirements: Provide Progress Updates), and the plates of a 3MF file
 * to choose (lot 135, ADR-044: window of the plates).
 *
 * No business logic.
 *
 * Based on:
 * - ARCHITECTURE.md
 * - IMPORT_EXPORT_SPEC.md (Import Errors, Performance Requirements)
 * - DECISIONS.md (ADR-029)
 */

import { create } from "zustand";

export type ImportTaskStatus =
  | "waiting"
  | "reading"
  | "analyzing"
  | "done"
  | "error";

export interface ImportTask {
  taskId: string;

  fileName: string;

  status: ImportTaskStatus;

  /** Fraction from 0 to 1 */
  progress: number;

  /** Error code (ImportError) when status is "error" */
  errorCode: string | null;

  /**
   * Warning of a file imported (MF_005, lot 135) when status is "done";
   * the line then stays until closed
   */
  warningCode?: string | null;

  /**
   * All the warnings of the file imported (lot 190: MF_005, MF_006,
   * MF_007), shown one after the other; warningCode is the first one
   */
  warningCodes?: string[];

  /** Slots of the project after an import with MF_007 (lot 190) */
  warningCount?: number;
}

/** A plate of a 3MF file in the window of the plates */
export interface PlateChoiceEntry {
  number: number;
  name: string | null;
  objectNames: string[];
}

/** The plates of a 3MF file to choose (lot 135, Q8 A) */
export interface PlateChoiceRequest {
  taskId: string;
  fileName: string;
  plates: PlateChoiceEntry[];
}

interface ImportState {
  tasks: ImportTask[];

  /** Window of the plates open; null when closed */
  plateChoice: PlateChoiceRequest | null;

  setPlateChoice: (
    request: PlateChoiceRequest | null
  ) => void;

  addTask: (
    task: ImportTask
  ) => void;

  updateTask: (
    taskId: string,
    update: Partial<Omit<ImportTask, "taskId">>
  ) => void;

  removeTask: (
    taskId: string
  ) => void;
}

export const useImportStore =
  create<ImportState>((set) => ({
    tasks: [],

    plateChoice: null,

    setPlateChoice: (request) =>
      set({ plateChoice: request }),

    addTask: (task) =>
      set((state) => ({
        tasks: [...state.tasks, task]
      })),

    updateTask: (taskId, update) =>
      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.taskId === taskId ? { ...task, ...update } : task
        )
      })),

    removeTask: (taskId) =>
      set((state) => ({
        tasks: state.tasks.filter((task) => task.taskId !== taskId)
      }))
  }));
