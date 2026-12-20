/**
 * SlicyWeb
 * Web Files (online version)
 *
 * The files of the computer for the online version (lot 172, subject 2 of
 * Phase 18, ADR-048; decision 175 Q12 to Q15, Q17). The handlers shared
 * with Windows (ProjectIPC, ExportIPC, ProfileFileIPC) read and write
 * paths; here, every file chosen by the user has a path of the file
 * system of the page: /files/<id>/<name of the file>.
 * - Open (project, profile file): the Open window of the browser (File
 *   System Access in Chrome and Edge; a file input elsewhere); the file
 *   read is put at its path for the handler, then removed.
 * - Save (project, profile file): Chrome and Edge, the Save window of the
 *   browser, then the same file at each Save (permission asked once);
 *   elsewhere, a download with the same name (Q12 A, Q15 A).
 * - Export: always downloads (1 to 3 files), never "Show in folder" (Q14).
 * - A file written by a handler under /files/ is sent after the channel
 *   (to its file of the computer, or downloaded), then removed; when it
 *   cannot be sent, the channel fails (PROJ_004, EXP_006, PRF_005).
 * - A file dropped on the window: its path at once, its bytes read before
 *   the next channel.
 * - Recent projects (Q13 A): Chrome and Edge only; the file of each one
 *   is kept in the browser (IndexedDB, store "handles") and asked again
 *   for permission when it is opened. Without File System Access, the
 *   list stays empty.
 *
 * Based on:
 * - API_SPEC.md (Online Version Bridge)
 * - SECURITY_SPEC.md (Online Version)
 * - DECISIONS.md (ADR-048)
 */

import type { OpenDialogOptions, SaveDialogOptions } from "electron";

import type { ExportShell } from "../electron/ipc/ExportIPC";
import type { ProfileFileDialogs } from "../electron/ipc/ProfileFileIPC";
import type { ProjectDialogs } from "../electron/ipc/ProjectIPC";
import { RecentProjectsStorage } from "../storage/RecentProjectsStorage";
import type { SettingsStorage } from "../storage/SettingsStorage";

import {
  FILES_ROOT,
  existsSync,
  mkdirSync,
  mountFiles,
  readFileSync,
  rmSync,
  setOutputListener,
} from "./platform/node-fs";

/** Write permission of a file of the computer (File System Access) */
type PermissionMode = "read" | "readwrite";

/** A file of the computer chosen in a window of Chrome or Edge */
export interface WebFileHandle {
  readonly name: string;
  getFile(): Promise<File>;
  createWritable(): Promise<{
    write(data: Uint8Array): Promise<void>;
    close(): Promise<void>;
  }>;
  isSameEntry(other: WebFileHandle): Promise<boolean>;
  queryPermission?(options: { mode: PermissionMode }): Promise<PermissionState>;
  requestPermission?(options: {
    mode: PermissionMode;
  }): Promise<PermissionState>;
}

interface PickerType {
  description: string;
  accept: Record<string, string[]>;
}

/** Where the handles of the recent projects are kept (BrowserFileStore) */
export interface HandleStore {
  putHandle(id: string, handle: WebFileHandle): Promise<void>;
  keepHandles(ids: ReadonlySet<string>): Promise<void>;
}

/** What the browser gives; replaced in the tests */
export interface WebFilesEnvironment {
  /** File System Access (Chrome, Edge); absent elsewhere */
  showOpenFilePicker?(options: {
    types: PickerType[];
    multiple: false;
  }): Promise<WebFileHandle[]>;
  showSaveFilePicker?(options: {
    suggestedName: string;
    types: PickerType[];
  }): Promise<WebFileHandle>;
  /** The Open window of a file input: the file, or null (cancelled) */
  chooseFile(accept: string): Promise<File | null>;
  /** A download of the browser */
  download(name: string, bytes: Uint8Array): void;
  randomId(): string;
}

export interface WebFilesOptions {
  environment?: WebFilesEnvironment;
  handleStore?: HandleStore | null;
  /** Handles kept by the browser (read at start) */
  handles?: Map<string, WebFileHandle>;
}

/** Answer of a channel (IPCResponse) */
interface Response {
  channel: string;
  requestId: string;
  success: boolean;
  data: Record<string, unknown>;
  errors: string[];
}

/** Channels that read a file chosen or dropped: removed after */
const INPUT_CHANNELS = new Set([
  "project:open",
  "project:openRecent",
  "project:openPath",
  "profile:read",
]);

/** Code of a channel that writes files, when they cannot be sent */
const OUTPUT_ERRORS: Record<string, string> = {
  "project:save": "PROJ_004",
  "project:saveAs": "PROJ_004",
  "export:slicer": "EXP_006",
  "profile:export": "PRF_005",
};

/** Index of project:openRecent (checked again by the handler) */
function recentIndex(data: unknown): number | null {
  const index = (data as { index?: unknown } | null)?.index;
  return typeof index === "number" && Number.isInteger(index) ? index : null;
}

function isAbort(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

function basename(filePath: string): string {
  return filePath.split(/[\\/]/).pop() ?? "";
}

/** Id of a path /files/<id>/<name>, or null */
export function fileIdOf(filePath: string): string | null {
  const parts = filePath.split("/");

  return parts.length === 4 && `/${parts[1]}` === FILES_ROOT && parts[2]
    ? parts[2]
    : null;
}

/** Types of the windows of the browser, from those of the handler */
function pickerTypes(filters: { name: string; extensions: string[] }[] = []) {
  return filters.map((filter) => ({
    description: filter.name,
    accept: {
      "application/octet-stream": filter.extensions.map(
        (extension) => `.${extension}`,
      ),
    },
  }));
}

function acceptOf(filters: { name: string; extensions: string[] }[] = []) {
  return filters
    .flatMap((filter) => filter.extensions.map((extension) => `.${extension}`))
    .join(",");
}

/** A download of the browser (a link with download, clicked) */
export function downloadBytes(name: string, bytes: Uint8Array): void {
  const url = URL.createObjectURL(
    new Blob([bytes as BlobPart], { type: "application/octet-stream" }),
  );
  const link = document.createElement("a");

  link.href = url;
  link.download = name;
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
  // Removed later: the download starts after the click
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** The Open window of a file input (Firefox, Safari) */
export function chooseWithInput(accept: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");

    input.type = "file";
    input.accept = accept;
    input.addEventListener("change", () => resolve(input.files?.[0] ?? null), {
      once: true,
    });
    input.addEventListener("cancel", () => resolve(null), { once: true });
    input.click();
  });
}

/** What the browser of the page gives */
export function browserEnvironment(): WebFilesEnvironment {
  const pickers = globalThis as unknown as Pick<
    WebFilesEnvironment,
    "showOpenFilePicker" | "showSaveFilePicker"
  >;
  const fileSystemAccess =
    typeof pickers.showOpenFilePicker === "function" &&
    typeof pickers.showSaveFilePicker === "function";

  return {
    ...(fileSystemAccess
      ? {
          showOpenFilePicker: (options) => pickers.showOpenFilePicker!(options),
          showSaveFilePicker: (options) => pickers.showSaveFilePicker!(options),
        }
      : {}),
    chooseFile: chooseWithInput,
    download: downloadBytes,
    randomId: () => globalThis.crypto.randomUUID(),
  };
}

/** Permission of a file of the computer, asked when needed */
async function allowed(
  handle: WebFileHandle,
  mode: PermissionMode,
): Promise<boolean> {
  try {
    if (!handle.queryPermission || !handle.requestPermission) {
      return true;
    }
    if ((await handle.queryPermission({ mode })) === "granted") {
      return true;
    }
    return (await handle.requestPermission({ mode })) === "granted";
  } catch {
    return false;
  }
}

/**
 * Recent projects of the online version: only the files of the computer
 * that the browser can open again (Chrome, Edge; Q13 A)
 */
export class WebRecentProjects extends RecentProjectsStorage {
  public constructor(
    settings: SettingsStorage,
    private readonly files: WebFiles,
  ) {
    super(settings, "web");
  }

  public override add(filePath: string): string[] {
    if (!this.files.canReopen(filePath)) {
      return this.list();
    }
    return this.files.keepRecent(super.add(filePath));
  }

  public override remove(filePath: string): string[] {
    return this.files.keepRecent(super.remove(filePath));
  }

  public override clear(): string[] {
    return this.files.keepRecent(super.clear());
  }
}

export class WebFiles {
  private readonly environment: WebFilesEnvironment;
  private readonly handleStore: HandleStore | null;
  private readonly handles: Map<string, WebFileHandle>;

  /** Files written under /files/ by the handlers, not sent yet */
  private readonly outputs = new Set<string>();
  /** Files put for a handler (opened, dropped) */
  private readonly inputs = new Set<string>();
  /** Files dropped, still being read */
  private readonly reading = new Set<Promise<void>>();
  /** Writes of the handles kept, one after the other */
  private keeping: Promise<void> = Promise.resolve();

  private recent: RecentProjectsStorage | null = null;
  private projectPath: ((token: string) => string | null) | null = null;

  public constructor(options: WebFilesOptions = {}) {
    this.environment = options.environment ?? browserEnvironment();
    this.handleStore = options.handleStore ?? null;
    this.handles = options.handles ?? new Map();
    setOutputListener((filePath) => this.outputs.add(filePath));
  }

  /** Chrome and Edge: files of the computer opened and saved again */
  public get fileSystemAccess(): boolean {
    return Boolean(
      this.environment.showOpenFilePicker &&
      this.environment.showSaveFilePicker,
    );
  }

  /** What the project handlers give (the recent list, the paths) */
  public connect(
    recent: RecentProjectsStorage,
    projectPath: (token: string) => string | null,
  ): void {
    this.recent = recent;
    this.projectPath = projectPath;
  }

  /** A path of a file the browser can open again */
  public canReopen(filePath: string): boolean {
    const id = fileIdOf(filePath);
    return this.fileSystemAccess && id !== null && this.handles.has(id);
  }

  /** Keeps in the browser only the handles of the recent projects */
  public keepRecent(list: string[]): string[] {
    const store = this.handleStore;

    if (!store) {
      return list;
    }

    const ids = new Set(
      list.map(fileIdOf).filter((id): id is string => id !== null),
    );
    const kept = [...ids].flatMap((id) => {
      const handle = this.handles.get(id);
      return handle ? [[id, handle] as const] : [];
    });

    this.keeping = this.keeping
      .then(async () => {
        for (const [id, handle] of kept) {
          await store.putHandle(id, handle);
        }
        await store.keepHandles(ids);
      })
      .catch((error: unknown) => {
        console.warn("The recent projects were not kept.", error);
      });

    return list;
  }

  /** Waits until the handles are kept (tests, end of the page) */
  public async flush(): Promise<void> {
    await this.keeping;
  }

  /** Same file as a handle already known: its id; otherwise a new id */
  private async idOf(handle: WebFileHandle): Promise<string> {
    for (const [id, known] of this.handles) {
      try {
        if (await known.isSameEntry(handle)) {
          this.handles.set(id, handle);
          return id;
        }
      } catch {
        // A file no longer there: another id
      }
    }

    const id = this.environment.randomId();
    this.handles.set(id, handle);
    return id;
  }

  private mount(filePath: string, bytes: Uint8Array): void {
    mountFiles([[filePath, bytes]]);
    this.inputs.add(filePath);
  }

  /** Open window: the path of the file read, or cancelled */
  private async open(
    options: OpenDialogOptions,
  ): Promise<{ canceled: boolean; filePaths: string[] }> {
    const cancelled = { canceled: true, filePaths: [] };
    let id: string;
    let file: File | null;

    if (this.environment.showOpenFilePicker) {
      let handles: WebFileHandle[];

      try {
        handles = await this.environment.showOpenFilePicker({
          types: pickerTypes(options.filters),
          multiple: false,
        });
      } catch (error) {
        if (isAbort(error)) {
          return cancelled;
        }
        throw error;
      }
      if (!handles[0]) {
        return cancelled;
      }
      id = await this.idOf(handles[0]);
      file = await handles[0].getFile();
    } else {
      file = await this.environment.chooseFile(acceptOf(options.filters));
      id = this.environment.randomId();
    }

    if (!file) {
      return cancelled;
    }

    const filePath = `${FILES_ROOT}/${id}/${file.name}`;

    this.mount(filePath, new Uint8Array(await file.arrayBuffer()));

    return { canceled: false, filePaths: [filePath] };
  }

  /** Save window (or a download): the path to write, or cancelled */
  private async save(
    options: SaveDialogOptions,
    download: boolean,
  ): Promise<{ canceled: boolean; filePath?: string }> {
    const suggestedName = basename(options.defaultPath ?? "") || "file";
    let id: string | null = null;
    let name = suggestedName;

    if (!download && this.environment.showSaveFilePicker) {
      let handle: WebFileHandle;

      try {
        handle = await this.environment.showSaveFilePicker({
          suggestedName,
          types: pickerTypes(options.filters),
        });
      } catch (error) {
        if (isAbort(error)) {
          return { canceled: true };
        }
        throw error;
      }
      id = await this.idOf(handle);
      name = handle.name;
    }

    id ??= this.environment.randomId();

    const filePath = `${FILES_ROOT}/${id}/${name}`;

    mkdirSync(`${FILES_ROOT}/${id}`, { recursive: true });
    if (existsSync(filePath)) {
      rmSync(filePath, { force: true });
    }

    return { canceled: false, filePath };
  }

  /** Windows of the projects (ProjectIPC) */
  public readonly projectDialogs: ProjectDialogs = {
    showOpenDialog: (_window, options) => this.open(options),
    showSaveDialog: (_window, options) => this.save(options, false),
  };

  /** Windows of the profile files (ProfileFileIPC) */
  public readonly profileDialogs: ProfileFileDialogs = {
    showOpenDialog: (_window, options) => this.open(options),
    showSaveDialog: (_window, options) => this.save(options, false),
  };

  /** Export (ExportIPC): always downloads, no folder to show (Q14 A) */
  public readonly exportShell: ExportShell = {
    showSaveDialog: (_window, options) => this.save(options, true),
    showItemInFolder: () => undefined,
  };

  /** Path of a file dropped on the window (its bytes read before use) */
  public pathForFile(file: File): string {
    const filePath = `${FILES_ROOT}/${this.environment.randomId()}/${file.name}`;
    const read = file
      .arrayBuffer()
      .then((buffer) => this.mount(filePath, new Uint8Array(buffer)))
      .catch((error: unknown) => {
        console.warn("The dropped file was not read.", error);
      })
      .finally(() => this.reading.delete(read));

    this.reading.add(read);

    return filePath;
  }

  private answer(
    channel: string,
    requestId: string,
    data: Record<string, unknown>,
  ): Response {
    return { channel, requestId, success: true, data, errors: [] };
  }

  /**
   * Before a channel: the dropped files read; a recent project read from
   * its file (permission asked again); Save of a project asks the
   * permission to write (or, in Chrome and Edge, where to save a project
   * without a file of the computer). An answer here replaces the handler.
   */
  public async before(
    channel: string,
    requestId: string,
    data: unknown,
  ): Promise<Response | undefined> {
    await Promise.all([...this.reading]);

    if (channel === "project:openRecent") {
      return this.openRecent(requestId, recentIndex(data));
    }
    if (channel === "project:save") {
      const token = (data as { token?: unknown } | null)?.token;
      return this.prepareSave(
        requestId,
        typeof token === "string" ? (this.projectPath?.(token) ?? null) : null,
      );
    }
    return undefined;
  }

  private async openRecent(
    requestId: string,
    index: number | null,
  ): Promise<Response | undefined> {
    const filePath = index === null ? undefined : this.recent?.list()[index];
    const id = filePath ? fileIdOf(filePath) : null;
    const handle = id ? this.handles.get(id) : undefined;

    // No file of the computer: the handler answers PROJ_001 (removed)
    if (!filePath || !handle) {
      return undefined;
    }
    if (!(await allowed(handle, "read"))) {
      return this.answer("project:openRecent", requestId, { cancelled: true });
    }

    try {
      const file = await handle.getFile();
      this.mount(filePath, new Uint8Array(await file.arrayBuffer()));
    } catch (error) {
      console.warn("The recent project was not read.", error);
    }
    return undefined;
  }

  private async prepareSave(
    requestId: string,
    filePath: string | null,
  ): Promise<Response | undefined> {
    const id = filePath ? fileIdOf(filePath) : null;

    if (!filePath || !id || !this.fileSystemAccess) {
      return undefined;
    }

    const handle = this.handles.get(id);

    if (handle) {
      return (await allowed(handle, "readwrite"))
        ? undefined
        : this.answer("project:save", requestId, { cancelled: true });
    }

    // A project dropped or restored: where to save it, once
    try {
      this.handles.set(
        id,
        await this.environment.showSaveFilePicker!({
          suggestedName: basename(filePath),
          types: pickerTypes([{ name: "SlicyWeb", extensions: ["wyproj"] }]),
        }),
      );
    } catch (error) {
      if (isAbort(error)) {
        return this.answer("project:save", requestId, { cancelled: true });
      }
      throw error;
    }
    return undefined;
  }

  /** Sends the files written; false when one could not be sent */
  private async deliver(): Promise<boolean> {
    let delivered = true;

    for (const filePath of [...this.outputs]) {
      this.outputs.delete(filePath);

      // A temporary file, renamed since
      if (!existsSync(filePath)) {
        continue;
      }

      const bytes = readFileSync(filePath) as Uint8Array;
      const id = fileIdOf(filePath);
      const handle = id ? this.handles.get(id) : undefined;

      try {
        if (handle && this.fileSystemAccess) {
          if (!(await allowed(handle, "readwrite"))) {
            throw new Error("Permission to write refused.");
          }
          const writable = await handle.createWritable();
          await writable.write(bytes);
          await writable.close();
        } else {
          this.environment.download(basename(filePath), bytes);
        }
      } catch (error) {
        console.error(`The file was not sent: ${basename(filePath)}`, error);
        delivered = false;
      } finally {
        rmSync(filePath, { force: true });
      }
    }

    return delivered;
  }

  /**
   * After a channel: the files written are sent, the files read are
   * removed. A file not sent makes the channel fail.
   */
  public async after(channel: string, result: unknown): Promise<unknown> {
    const delivered = await this.deliver();

    if (INPUT_CHANNELS.has(channel)) {
      for (const filePath of this.inputs) {
        rmSync(filePath, { force: true });
      }
      this.inputs.clear();
    }

    const response = result as Response | undefined;
    const code = OUTPUT_ERRORS[channel];

    if (delivered || !code || !response?.success) {
      return result;
    }

    return {
      ...response,
      success: false,
      data: { code, params: {} },
      errors: [`${code} The file could not be sent to the computer.`],
    };
  }
}
