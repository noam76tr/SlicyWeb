/**
 * SlicyWeb
 * node:fs of the online version
 *
 * The online version (npm run build:web) gives this module to the code
 * written for the main process under the name "node:fs"
 * (vite.config.mts, mode "web"; ADR-048), so that the storage code of the
 * Windows version (PrinterProfileStorage, PrinterProfileCache,
 * SettingsStorage, UserPresetManager…) runs unchanged in the page.
 *
 * A file system kept in memory, synchronous as node:fs:
 * - /app/data/: the profiles shipped with SlicyWeb (data/ of the
 *   project), read only, given at start (AppData.ts);
 * - /userData/: the data of the user (preferences, printers, filaments,
 *   presets, caches of the profile repository). Every change is also
 *   sent to the persistence given with setPersistence (IndexedDB,
 *   BrowserFileStore.ts), in order, and read back at the next start;
 * - /files/: the files chosen by the user (opened, saved, exported) for
 *   one call of a channel (lot 172, WebFiles.ts); each file written there
 *   is given to the listener of setOutputListener, which sends it to the
 *   file of the user or to a download.
 * Only the functions used by that code exist, synchronous, and the
 * promises used by ProjectManager, RecoveryManager and
 * SlicerExportManager (lot 172); errors carry the code of Node.js
 * (ENOENT, EEXIST, ENOTDIR, EISDIR, ENOTEMPTY, EROFS).
 *
 * Based on:
 * - DECISIONS.md (ADR-048, platform layer of the online version)
 * - DATA_SCHEMA.md (Storage: user data folder)
 */

import { dirname, normalize } from "./node-path";

/** Where the changes of /userData/ are kept between two visits */
export interface FilePersistence {
  put(filePath: string, bytes: Uint8Array): void;
  remove(filePath: string): void;
}

/** Folders of the file system whose changes are kept */
export const PERSISTENT_ROOT = "/userData";

/** Folder of the files shipped with the application, read only */
export const APPLICATION_ROOT = "/app";

/** Folder of the files chosen by the user (lot 172) */
export const FILES_ROOT = "/files";

type ErrorCode =
  "ENOENT" | "EEXIST" | "ENOTDIR" | "EISDIR" | "ENOTEMPTY" | "EROFS";

function fsError(code: ErrorCode, call: string, target: string): Error {
  const error = new Error(`${code}: ${call} '${target}'`) as Error & {
    code: string;
    path: string;
  };
  error.code = code;
  error.path = target;
  return error;
}

function absolute(target: string): string {
  const value = normalize(String(target));

  if (!value.startsWith("/")) {
    throw fsError("ENOENT", "path", value);
  }
  return value;
}

function isWithin(target: string, folder: string): boolean {
  return target === folder || target.startsWith(`${folder}/`);
}

function isUtf8(options: unknown): boolean {
  const encoding =
    typeof options === "string"
      ? options
      : (options as { encoding?: unknown } | undefined)?.encoding;
  return encoding === "utf8" || encoding === "utf-8";
}

class Entry {
  public constructor(
    public readonly name: string,
    private readonly directory: boolean,
  ) {}

  public isFile(): boolean {
    return !this.directory;
  }

  public isDirectory(): boolean {
    return this.directory;
  }

  public isSymbolicLink(): boolean {
    return false;
  }
}

class Stats {
  public constructor(
    public readonly size: number,
    private readonly directory: boolean,
  ) {}

  public isFile(): boolean {
    return !this.directory;
  }

  public isDirectory(): boolean {
    return this.directory;
  }

  public isSymbolicLink(): boolean {
    return false;
  }
}

const files = new Map<string, Uint8Array>();
const folders = new Set<string>(["/"]);
let persistence: FilePersistence | null = null;
let outputListener: ((filePath: string) => void) | null = null;

/** Gives where the changes of /userData/ are kept (once, at start) */
export function setPersistence(target: FilePersistence | null): void {
  persistence = target;
}

/** Gives the listener of the files written under /files/ (lot 172) */
export function setOutputListener(
  listener: ((filePath: string) => void) | null,
): void {
  outputListener = listener;
}

/** Adds the parent folders of a path (without checks) */
function addFolders(target: string): void {
  let folder = dirname(target);

  while (!folders.has(folder)) {
    folders.add(folder);
    folder = dirname(folder);
  }
}

/**
 * Puts files without sending them to the persistence: the files shipped
 * with the application, and those read back from the persistence at start
 */
export function mountFiles(entries: Iterable<[string, Uint8Array]>): void {
  for (const [target, bytes] of entries) {
    const file = absolute(target);
    files.set(file, bytes);
    addFolders(file);
  }
}

/** Empties the file system (unit tests) */
export function resetFileSystem(): void {
  files.clear();
  folders.clear();
  folders.add("/");
  persistence = null;
  outputListener = null;
}

function checkWritable(call: string, target: string): void {
  if (isWithin(target, APPLICATION_ROOT)) {
    throw fsError("EROFS", call, target);
  }
}

function checkParent(call: string, target: string): void {
  const parent = dirname(target);

  if (!folders.has(parent)) {
    throw fsError(files.has(parent) ? "ENOTDIR" : "ENOENT", call, target);
  }
}

function persistPut(target: string, bytes: Uint8Array): void {
  if (persistence && isWithin(target, PERSISTENT_ROOT)) {
    persistence.put(target, bytes.slice());
  }
  if (outputListener && isWithin(target, FILES_ROOT)) {
    outputListener(target);
  }
}

function persistRemove(target: string): void {
  if (persistence && isWithin(target, PERSISTENT_ROOT)) {
    persistence.remove(target);
  }
}

export function existsSync(target: string): boolean {
  try {
    const value = absolute(target);
    return files.has(value) || folders.has(value);
  } catch {
    return false;
  }
}

export function statSync(target: string): Stats {
  const value = absolute(target);
  const bytes = files.get(value);

  if (bytes) {
    return new Stats(bytes.length, false);
  }
  if (folders.has(value)) {
    return new Stats(0, true);
  }
  throw fsError("ENOENT", "stat", value);
}

export const lstatSync = statSync;

/** Names (or entries) of a folder, sorted by name */
export function readdirSync(
  target: string,
  options?: { withFileTypes?: boolean },
): (string | Entry)[] {
  const folder = absolute(target);

  if (!folders.has(folder)) {
    throw fsError(files.has(folder) ? "ENOTDIR" : "ENOENT", "scandir", folder);
  }

  const children = new Map<string, boolean>();
  const prefix = folder === "/" ? "/" : `${folder}/`;

  for (const child of folders) {
    if (child !== folder && dirname(child) === folder) {
      children.set(child.slice(prefix.length), true);
    }
  }
  for (const file of files.keys()) {
    if (dirname(file) === folder) {
      children.set(file.slice(prefix.length), false);
    }
  }

  const names = [...children.keys()].sort();

  return options?.withFileTypes
    ? names.map((name) => new Entry(name, children.get(name) === true))
    : names;
}

export function readFileSync(
  target: string,
  options?: unknown,
): string | Uint8Array {
  const file = absolute(target);
  const bytes = files.get(file);

  if (!bytes) {
    throw fsError(folders.has(file) ? "EISDIR" : "ENOENT", "open", file);
  }

  return isUtf8(options) ? new TextDecoder().decode(bytes) : bytes.slice();
}

/** Writes a file; the encoding given as third argument is always UTF-8 */
export function writeFileSync(target: string, data: string | Uint8Array): void {
  const file = absolute(target);

  checkWritable("open", file);
  if (folders.has(file)) {
    throw fsError("EISDIR", "open", file);
  }
  checkParent("open", file);

  const bytes =
    typeof data === "string" ? new TextEncoder().encode(data) : data.slice();

  files.set(file, bytes);
  persistPut(file, bytes);
}

export function mkdirSync(
  target: string,
  options?: { recursive?: boolean },
): void {
  const folder = absolute(target);

  if (files.has(folder)) {
    throw fsError("EEXIST", "mkdir", folder);
  }
  if (folders.has(folder)) {
    if (options?.recursive) {
      return;
    }
    throw fsError("EEXIST", "mkdir", folder);
  }

  checkWritable("mkdir", folder);

  if (options?.recursive) {
    folders.add(folder);
    addFolders(folder);
    return;
  }

  checkParent("mkdir", folder);
  folders.add(folder);
}

export function rmSync(
  target: string,
  options?: { recursive?: boolean; force?: boolean },
): void {
  const value = absolute(target);

  if (files.has(value)) {
    checkWritable("rm", value);
    files.delete(value);
    persistRemove(value);
    return;
  }

  if (!folders.has(value)) {
    if (options?.force) {
      return;
    }
    throw fsError("ENOENT", "rm", value);
  }

  checkWritable("rm", value);
  if (!options?.recursive) {
    throw fsError("EISDIR", "rm", value);
  }

  for (const file of [...files.keys()]) {
    if (isWithin(file, value)) {
      files.delete(file);
      persistRemove(file);
    }
  }
  for (const folder of [...folders]) {
    if (isWithin(folder, value) && folder !== "/") {
      folders.delete(folder);
    }
  }
}

export function renameSync(from: string, to: string): void {
  const source = absolute(from);
  const target = absolute(to);

  checkWritable("rename", source);
  checkWritable("rename", target);

  if (source === target) {
    if (!existsSync(source)) {
      throw fsError("ENOENT", "rename", source);
    }
    return;
  }

  checkParent("rename", target);

  const bytes = files.get(source);

  if (bytes) {
    if (folders.has(target)) {
      throw fsError("EISDIR", "rename", target);
    }
    files.delete(source);
    persistRemove(source);
    files.set(target, bytes);
    persistPut(target, bytes);
    return;
  }

  if (!folders.has(source)) {
    throw fsError("ENOENT", "rename", source);
  }
  if (isWithin(target, source)) {
    throw fsError("EROFS", "rename", target);
  }
  if (files.has(target)) {
    throw fsError("ENOTDIR", "rename", target);
  }
  if (folders.has(target)) {
    // As on Linux: an empty folder is replaced, a folder with files is not
    if (readdirSync(target).length > 0) {
      throw fsError("ENOTEMPTY", "rename", target);
    }
    folders.delete(target);
  }

  for (const folder of [...folders]) {
    if (isWithin(folder, source)) {
      folders.delete(folder);
      folders.add(target + folder.slice(source.length));
    }
  }
  for (const [file, content] of [...files]) {
    if (isWithin(file, source)) {
      const moved = target + file.slice(source.length);
      files.delete(file);
      persistRemove(file);
      files.set(moved, content);
      persistPut(moved, content);
    }
  }
}

/** Runs a synchronous call as a promise (fs.promises) */
function later<T>(call: () => T): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    try {
      resolve(call());
    } catch (error) {
      reject(error);
    }
  });
}

/** The promises of node:fs used by the code of the main process */
export const promises = {
  access: (target: string): Promise<void> =>
    later(() => {
      statSync(target);
    }),
  stat: (target: string): Promise<Stats> => later(() => statSync(target)),
  readFile: (target: string, options?: unknown): Promise<string | Uint8Array> =>
    later(() => readFileSync(target, options)),
  writeFile: (target: string, data: string | Uint8Array): Promise<void> =>
    later(() => writeFileSync(target, data)),
  mkdir: (target: string, options?: { recursive?: boolean }): Promise<void> =>
    later(() => mkdirSync(target, options)),
  rm: (
    target: string,
    options?: { recursive?: boolean; force?: boolean },
  ): Promise<void> => later(() => rmSync(target, options)),
  rename: (from: string, to: string): Promise<void> =>
    later(() => renameSync(from, to)),
};

const fs = {
  promises,
  existsSync,
  statSync,
  lstatSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  rmSync,
  renameSync,
};

export default fs;
