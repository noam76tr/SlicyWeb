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
import { ImportManager, type PlateChooser } from "../importer/ImportManager";
import { useImportStore } from "../state/importStore";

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

async function importOne(taskId: string, file: File): Promise<void> {
  const store = useImportStore.getState();
  const controller = controllers.get(taskId);

  // Cancelled while waiting
  if (!controller || controller.signal.aborted) {
    return;
  }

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

    // An import is a change of the project (lot 111, Q11 A)
    ProjectService.markChanged();

    store.updateTask(taskId, {
      status: "done",
      progress: 1,
      warningCode: outcome.warningCode,
    });

    // A warning stays until closed (MF_005, lot 135)
    if (outcome.warningCode === null) {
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
