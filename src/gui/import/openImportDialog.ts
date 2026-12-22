/**
 * SlicyWeb
 * Import Dialog
 *
 * Opens the system file dialog and sends the chosen files to the
 * import (ImportService). Only the files chosen by the user are read
 * (ADR-029). Several files can be chosen at once.
 *
 * Based on:
 * - GUI_SPEC.md (File Menu: Import…; Toolbar: Import; Context Menu:
 *   Import…)
 * - DECISIONS.md (ADR-029)
 */

import { ImportService } from "../../services/ImportService";

/**
 * File extensions accepted by the dialog: STL and 3MF together (lot 179;
 * the filters "STL only" and "3MF only" removed at lot 181, decision 187,
 * Q28 A)
 */
export const IMPORT_ACCEPT = {
  all: ".stl,.3mf",
} as const;

export function openImportDialog(accept: string): void {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;
  input.multiple = true;

  input.addEventListener("change", () => {
    if (input.files && input.files.length > 0) {
      ImportService.importFiles(Array.from(input.files));
    }
  });

  input.click();
}
