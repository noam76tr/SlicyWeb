/**
 * SlicyWeb
 * Application Data (online version)
 *
 * Reads app-data.json, the profiles shipped with SlicyWeb in one file
 * (scripts/build/web-app-data.mjs), and puts each file in /app/data/ of
 * the file system of the page (read only), where the shared handlers read
 * them as the Windows version reads data/ (lot 171, ADR-048).
 * The address is relative to the page: the site works at any address and
 * with any host of static pages (decision 175, Q3 and Q4 left to
 * subject 4).
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 */

import { APPLICATION_ROOT, mountFiles } from "./platform/node-fs";

/** Folder of the shipped profiles in the file system of the page */
export const DATA_FOLDER = `${APPLICATION_ROOT}/data`;

/** Must match APP_DATA_FORMAT of scripts/build/web-app-data.mjs */
const APP_DATA_FORMAT = 1;

const SAFE_NAME = /^[A-Za-z0-9_.-]+(\/[A-Za-z0-9_.-]+)*$/;

/** The files of app-data.json, checked: [path in /app/data, bytes] */
export function readAppData(text: string): [string, Uint8Array][] {
  const parsed = JSON.parse(text) as {
    format?: unknown;
    files?: unknown;
  };

  if (
    parsed.format !== APP_DATA_FORMAT ||
    typeof parsed.files !== "object" ||
    parsed.files === null
  ) {
    throw new Error("app-data.json: unknown format.");
  }

  const encoder = new TextEncoder();

  return Object.entries(parsed.files as Record<string, unknown>).map(
    ([name, content]) => {
      if (
        !SAFE_NAME.test(name) ||
        name.split("/").includes("..") ||
        typeof content !== "string"
      ) {
        throw new Error(`app-data.json: invalid file ${name}.`);
      }
      return [`${DATA_FOLDER}/${name}`, encoder.encode(content)];
    },
  );
}

/** Downloads app-data.json next to the page and mounts its files */
export async function loadAppData(
  fetcher: typeof fetch = (...args) => globalThis.fetch(...args),
): Promise<void> {
  const response = await fetcher(new URL("app-data.json", document.baseURI), {
    cache: "no-cache",
  });

  if (!response.ok) {
    throw new Error(`app-data.json: HTTP ${response.status}.`);
  }

  mountFiles(readAppData(await response.text()));
}
