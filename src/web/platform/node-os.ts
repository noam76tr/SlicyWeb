/**
 * SlicyWeb
 * node:os of the online version
 *
 * Given to the code of the main process under the names "node:os" and
 * "os" by the build of the site (vite.config.mts, mode "web"; ADR-048,
 * lot 172). Only homedir() is used: the folder proposed by a dialog when
 * Electron has no Documents folder. In the page, it is the folder of the
 * files chosen by the user (/files, WebFiles.ts); the dialogs of the site
 * use only the name of the file proposed.
 *
 * Based on:
 * - DECISIONS.md (ADR-048, platform layer of the online version)
 */

import { FILES_ROOT } from "./node-fs";

export function homedir(): string {
  return FILES_ROOT;
}

const os = { homedir };

export default os;
