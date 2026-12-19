/**
 * SlicyWeb
 * Application Data of the online version
 *
 * The profiles shipped with SlicyWeb (data/ of the project) in one file,
 * app-data.json, for the online version (lot 171, ADR-048): the page
 * cannot list a folder of the site, and one file loads faster than about
 * 120 small ones. At start, the page puts each file in /app/data/ of its
 * file system (src/web/AppData.ts), where the shared handlers read them
 * as the Windows version reads data/.
 *
 * The same files as the installer of the Windows version
 * (electron-builder.json): every file of data/, except SOURCES.md, the
 * signatures index.json.sig and data/cache/. Format:
 *   { "format": 1, "files": { "printers/bambu_a1.json": "<text>", ... } }
 * Names use "/" and are sorted, so that the same data/ gives the same file.
 *
 * Used by vite.config.mts (mode "web"): written into dist/web/ by
 * npm run build:web, served by npm run dev:web.
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 */

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Format of app-data.json, checked by src/web/AppData.ts */
export const APP_DATA_FORMAT = 1;

/** Name of the file in the built site */
export const APP_DATA_FILE = "app-data.json";

function isShipped(relative) {
  const name = relative.split("/").pop() ?? "";

  return (
    !relative.startsWith("cache/") &&
    name !== "SOURCES.md" &&
    name !== "index.json.sig"
  );
}

function listFiles(folder, prefix = "") {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? listFiles(join(folder, entry.name), `${prefix}${entry.name}/`)
      : entry.isFile()
        ? [`${prefix}${entry.name}`]
        : [],
  );
}

/** The text of app-data.json for the folder data/ given */
export function buildAppData(dataFolder) {
  const files = {};

  for (const relative of listFiles(dataFolder).filter(isShipped).sort()) {
    files[relative] = readFileSync(
      join(dataFolder, ...relative.split("/")),
      "utf8",
    );
  }

  return `${JSON.stringify({ format: APP_DATA_FORMAT, files })}\n`;
}
