/**
 * SlicyWeb
 * Launch File
 *
 * The .wyproj file given to SlicyWeb by Windows (lot 154, ADR-046 Q18 A;
 * decision 160, Q1 A): a double-click on a project starts SlicyWeb with the
 * path of the file in its command line, or sends it to the SlicyWeb already
 * open (one SlicyWeb at a time). Only an existing file with the extension
 * .wyproj is kept; the other arguments (options of Electron or of Chromium,
 * the path of the application) are ignored.
 *
 * Based on:
 * - DECISIONS.md (ADR-046)
 * - SECURITY_SPEC.md (Application Update Check, Project File Opened By Windows)
 */

import fs from "node:fs";
import path from "node:path";

import { PROJECT_EXTENSION } from "../constants/ProjectConstants";

/** The last .wyproj file of a command line that exists, or null */
export function projectFileFromArgs(
  args: readonly string[],
  exists: (filePath: string) => boolean = isFile,
): string | null {
  for (let i = args.length - 1; i >= 0; i--) {
    const arg = args[i];

    if (
      typeof arg === "string" &&
      !arg.startsWith("-") &&
      arg.toLowerCase().endsWith(PROJECT_EXTENSION) &&
      exists(arg)
    ) {
      return path.resolve(arg);
    }
  }

  return null;
}

function isFile(filePath: string): boolean {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}
