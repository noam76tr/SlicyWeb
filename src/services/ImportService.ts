/**
 * SlicyWeb
 * Import Service
 *
 * Imports the files chosen by the user (file dialog or drag and drop),
 * one after the other, and publishes their progress and result in the
 * import store for the GUI.
 *
 * A successful import is removed from the list after a few seconds;
 * an error stays until the user closes it.
 *
 * Cancel: an import waiting or in progress can be cancelled (Cancel
 * button). The reading is aborted or the parser worker is terminated at
 * once; nothing is added to the scene; the line is removed and the next
 * file of the queue starts.
 *
 * Plates (lot 135, ADR-044; decision 145 of Noam, Q8 to Q12 A): a 3MF
 * file of Bambu Studio or OrcaSlicer with two plates or more opens the
 * window of the plates (PlateChoiceDialog). The queue waits while it is
 * open. Cancel imports nothing from this file; the next files go on.
 * Plates that cannot be read: the success line shows the warning MF_005
 * and stays until closed.
 *
 * Domain: Service. Depends on the Import Domain and on State
 * Management (DOMAINS_DEPENDENCY_MATRIX.md, ADR-029).
 *
 * Based on:
 * - IMPORT_EXPORT_SPEC.md (Import Workflow, Import Errors)
 * - DECISIONS.md (ADR-029)
 */

import { ImportCancelledError, ImportError } from "../importer/ImportError";
import {
  ImportManager,
  type ImportedFilaments,
  type PlateChooser,
} from "../importer/ImportManager";
import type { FileFilament } from "../importer/ThreeMFColors";
import { highestPaintState, mapPaintStates } from "../scene/PaintCodec";
import { useFilamentStore } from "../state/filamentStore";
import type { ObjectState } from "../state/historyStore";
import { useImportStore } from "../state/importStore";
import { useMaterialStore } from "../state/materialStore";
import { useObjectStore } from "../state/objectStore";
import type { ObjectPaint } from "../types/Object3D";

import { FilamentSlotService } from "./FilamentSlotService";
import { ProjectService } from "./ProjectService";

/** Time a successful import stays displayed, in milliseconds */
const DONE_DISPLAY_MS = 3000;

const importManager = new ImportManager();

/** Files are imported one at a time, in the order received */
let queue: Promise<void> = Promise.resolve();

/** Cancel controller of each import waiting or in progress */
const controllers = new Map<string, AbortController>();

/** Answer of the window of the plates open */
let plateAnswer: ((numbers: number[] | null) => void) | null = null;

/** Opens the window of the plates of a file and waits for its answer */
function plateChooser(taskId: string): PlateChooser {
  return (request) =>
    new Promise((resolve) => {
      plateAnswer = resolve;
      useImportStore.getState().setPlateChoice({ taskId, ...request });
    });
}

export const ImportService = {
  /**
   * Adds files to the import queue.
   */
  importFiles(files: Iterable<File>): void {
    const store = useImportStore.getState();

    for (const file of files) {
      const taskId = crypto.randomUUID();

      store.addTask({
        taskId,
        fileName: file.name,
        status: "waiting",
        progress: 0,
        errorCode: null,
        warningCode: null,
      });

      controllers.set(taskId, new AbortController());
      queue = queue.then(() => importOne(taskId, file));
    }
  },

  /**
   * Removes a finished import from the list (closed by the user).
   */
  dismiss(taskId: string): void {
    useImportStore.getState().removeTask(taskId);
  },

  /**
   * Answer of the window of the plates: the numbers of the plates chosen,
   * or null for Cancel (Q11 A).
   */
  answerPlates(numbers: number[] | null): void {
    const answer = plateAnswer;

    plateAnswer = null;
    useImportStore.getState().setPlateChoice(null);
    answer?.(numbers);
  },

  /**
   * Cancels an import waiting or in progress.
   */
  cancel(taskId: string): void {
    if (useImportStore.getState().plateChoice?.taskId === taskId) {
      ImportService.answerPlates(null);
    }

    controllers.get(taskId)?.abort();
    controllers.delete(taskId);
    useImportStore.getState().removeTask(taskId);
  },
};

/**
 * The extruders of a 3MF file given to its objects and parts (lot 190,
 * Q20 A): slots are added up to the largest extruder, within the limit of
 * the printer (FilamentSlotService.ensure); an extruder above the slots
 * takes the last slot (Q7 A: one slot for a printer of one filament).
 * Lot 191 (Q22 A, Q23 A): the painted colors too (a state n is the
 * filament n of the file, the same rule); the slots added take the color
 * and the material the file gives (slot 1 too when the scene had no other
 * object), with the filament of the project when it is of that material.
 * Part of the import, outside the history. Returns the number of slots
 * when some extruders did not fit (warning MF_007), null otherwise.
 */
function applyImportedFilaments(
  filaments: ImportedFilaments[],
  fileFilaments: FileFilament[] | null,
  firstImport: boolean,
): number | null {
  const wanted = Math.max(
    1,
    ...filaments.flatMap((entry) => [
      entry.extruder ?? 1,
      ...(entry.parts ?? []).map((part) => part ?? entry.extruder ?? 1),
      ...(entry.paint?.codes ?? []).map(highestPaintState),
    ]),
  );

  if (wanted <= 1) {
    return null;
  }

  const before = FilamentSlotService.count();
  const count = FilamentSlotService.ensure(wanted);
  const slot = (extruder: number | null): number => Math.min(extruder ?? 1, count);
  const states: Record<string, ObjectState> = {};
  const objects = new Map(
    useObjectStore.getState().objects.map((object) => [object.objectId, object]),
  );

  applyFileFilaments(fileFilaments, firstImport ? 1 : before + 1, count);

  for (const entry of filaments) {
    const object = objects.get(entry.objectId);

    if (!object) {
      continue;
    }

    const paint = entry.paint && count > 1 ? paintInSlots(entry.paint, count) : null;

    states[entry.objectId] = {
      filamentSlot: slot(entry.extruder),
      ...(object.parts && entry.parts && entry.parts.length === object.parts.length
        ? {
            parts: object.parts.map((part, index) => ({
              ...part,
              filamentSlot: slot(entry.parts?.[index] ?? entry.extruder),
            })),
          }
        : {}),
      ...(paint ? { paint } : {}),
    };
  }

  useObjectStore.getState().updateObjectStates(states);

  return wanted > count ? count : null;
}

/** The painted triangles with their states in the slots (the last one above) */
function paintInSlots(paint: ObjectPaint, count: number): ObjectPaint | null {
  const triangles: number[] = [];
  const codes: string[] = [];

  paint.triangles.forEach((triangle, index) => {
    const code = paint.codes[index];
    const kept =
      highestPaintState(code) <= count
        ? code
        : mapPaintStates(code, (state) => Math.min(state, count));

    if (kept) {
      triangles.push(triangle);
      codes.push(kept);
    }
  });

  return triangles.length > 0 ? { triangles, codes } : null;
}

/**
 * The colors and materials of the filaments of the file given to the
 * slots from..to (Q23 A); a slot of the file without them keeps its own
 */
function applyFileFilaments(
  fileFilaments: FileFilament[] | null,
  from: number,
  to: number,
): void {
  if (!fileFilaments) {
    return;
  }

  const { materials } = useMaterialStore.getState();
  const projectFilament = useFilamentStore.getState().selectedFilament;

  for (let number = from; number <= to; number += 1) {
    const filament = fileFilaments[number - 1];

    if (!filament) {
      continue;
    }

    if (filament.color) {
      FilamentSlotService.setColor(number, filament.color);
    }

    const type = filament.type?.toUpperCase();
    const material = type
      ? materials.find((entry) => entry.category.trim().toUpperCase() === type)
      : undefined;

    // Slot 1 is the material of the project: never changed by an import
    if (material && number >= 2) {
      FilamentSlotService.setMaterial(number, material);

      if (projectFilament && projectFilament.material === material.category) {
        FilamentSlotService.setFilament(number, projectFilament);
      }
    }
  }
}

async function importOne(taskId: string, file: File): Promise<void> {
  const store = useImportStore.getState();
  const controller = controllers.get(taskId);

  // Cancelled while waiting
  if (!controller || controller.signal.aborted) {
    return;
  }

  // Lot 191 (Q23 A): slot 1 takes the color of the file when the scene
  // was empty and the project had one slot
  const firstImport =
    useObjectStore.getState().objects.length === 0 && FilamentSlotService.count() === 1;

  try {
    const outcome = await importManager.importFile(
      file,
      (phase, fraction) => {
        store.updateTask(taskId, { status: phase, progress: fraction });
      },
      controller.signal,
      plateChooser(taskId),
    );

    controllers.delete(taskId);

    // Lot 190 (Q20 A, Q7 A): the filaments of the file become slots
    const limited = applyImportedFilaments(
      outcome.filaments,
      outcome.fileFilaments,
      firstImport,
    );
    const warningCodes = [
      ...(outcome.warningCode ? [outcome.warningCode] : []),
      ...(limited !== null ? ["MF_007"] : []),
    ];

    // An import is a change of the project (lot 111, Q11 A)
    ProjectService.markChanged();

    store.updateTask(taskId, {
      status: "done",
      progress: 1,
      warningCode: warningCodes[0] ?? null,
      warningCodes,
      ...(limited !== null ? { warningCount: limited } : {}),
    });

    // A warning stays until closed (MF_005, lot 135)
    if (warningCodes.length === 0) {
      setTimeout(() => {
        useImportStore.getState().removeTask(taskId);
      }, DONE_DISPLAY_MS);
    }
  } catch (error) {
    controllers.delete(taskId);

    // Cancel button, or Cancel in the window of the plates (Q11 A)
    if (error instanceof ImportCancelledError) {
      store.removeTask(taskId);
      return;
    }

    console.error(`Import failed: ${file.name}`, error);

    store.updateTask(taskId, {
      status: "error",
      errorCode: error instanceof ImportError ? error.code : "UNKNOWN",
    });
  }
}

export default ImportService;
