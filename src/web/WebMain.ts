/**
 * SlicyWeb
 * Web Main (online version)
 *
 * What the main process of the Windows version does at start, for the
 * online version (lot 171, ADR-048; decision 175 Q24 A): in the page.
 * - the data of the user kept in the browser (BrowserFileStore, IndexedDB)
 *   are put in /userData/ of the file system of the page; every change is
 *   written back there;
 * - the profiles shipped with SlicyWeb (app-data.json) are put in
 *   /app/data/;
 * - the browser is asked once to keep the data of the site (Q19 A;
 *   Firefox asks the user): askPersistentStorage(), called by main.ts
 *   after the licence is accepted and never awaited (lot 177 v3: Firefox
 *   waits for the answer of the user; SlicyWeb starts without it, and
 *   works the same when the user refuses or never answers);
 * - the handlers shared with Windows are registered (SharedHandlers.ts:
 *   profiles, Refresh Profiles, preferences, storage), then those of the
 *   application (WebAppIPC.ts);
 * - the handlers of the files of Windows (projects, export, profile
 *   files), with the windows and downloads of the browser (WebFiles.ts,
 *   lot 172, subject 2 of Phase 18): every channel of the allow list has
 *   its handler. The copy of the automatic save is in /userData/recovery
 *   (kept in the browser, Q17 A); the recent projects in the preferences
 *   (Chrome and Edge only, Q13 A).
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 * - API_SPEC.md (IPC Layer)
 */

import { ExportIPC } from "../electron/ipc/ExportIPC";
import { ProfileFileIPC } from "../electron/ipc/ProfileFileIPC";
import { ProjectIPC } from "../electron/ipc/ProjectIPC";
import {
  registerSharedHandlers,
  sharedFolders,
} from "../electron/SharedHandlers";
import { RECOVERY_FOLDER } from "../constants/ProjectConstants";

import { DATA_FOLDER, loadAppData } from "./AppData";
import { BrowserFileStore } from "./platform/BrowserFileStore";
import {
  FILES_ROOT,
  PERSISTENT_ROOT,
  existsSync,
  mountFiles,
  setPersistence,
  writeFileSync,
  mkdirSync,
} from "./platform/node-fs";
import { WebAppIPC, type WebAppIPCOptions } from "./WebAppIPC";
import { WebFiles, WebRecentProjects, type WebFileHandle } from "./WebFiles";

/** Written once the browser was asked to keep the data (Q19 A) */
const PERSIST_ASKED_FILE = `${PERSISTENT_ROOT}/web-storage.json`;

/**
 * Asks the browser once to keep the data of the site. Written in
 * web-storage.json once the browser answered: a question never answered
 * is asked again at the next visit. Never throws.
 */
export async function askPersistentStorage(): Promise<void> {
  const storage = (navigator as { storage?: StorageManager }).storage;

  if (!storage?.persist || existsSync(PERSIST_ASKED_FILE)) {
    return;
  }

  let persisted = false;

  try {
    persisted = (await storage.persisted()) || (await storage.persist());
  } catch (error) {
    console.warn("The browser was not asked to keep the data.", error);
  }

  try {
    mkdirSync(PERSISTENT_ROOT, { recursive: true });
    writeFileSync(
      PERSIST_ASKED_FILE,
      `${JSON.stringify({ askedAt: new Date().toISOString(), persisted }, null, 2)}\n`,
    );
  } catch (error) {
    console.warn("The answer of the browser was not kept.", error);
  }
}

/** What the page keeps of the start */
export interface WebSite {
  /** The store of the browser (written before the tab stops) */
  store: BrowserFileStore;
  /** The files of the computer (window.slicyWeb) */
  files: WebFiles;
}

/**
 * Registers every handler of the page: those shared with Windows, those
 * of the application, those of the files (with WebFiles)
 */
export async function registerWebHandlers(
  files: WebFiles,
  application: WebAppIPCOptions,
): Promise<void> {
  const shared = await registerSharedHandlers(
    sharedFolders(DATA_FOLDER, PERSISTENT_ROOT),
  );
  new WebAppIPC(application).register();

  new ProfileFileIPC({
    printers: shared.printerService,
    filaments: shared.filamentService,
    presets: shared.userPresetManager,
    dialogs: files.profileDialogs,
    defaultFolder: FILES_ROOT,
  }).register();

  const recentProjects = new WebRecentProjects(shared.settingsStorage, files);
  const projectIPC = new ProjectIPC({
    recoveryFolder: `${PERSISTENT_ROOT}/${RECOVERY_FOLDER}`,
    recentProjects,
    dialogs: files.projectDialogs,
    defaultFolder: FILES_ROOT,
  });
  projectIPC.register();
  files.connect(recentProjects, (token) => projectIPC.pathOf(token));

  new ExportIPC({
    templatesFolder: shared.templateFolders,
    projectPath: (token) => projectIPC.pathOf(token),
    shell: files.exportShell,
    defaultFolder: FILES_ROOT,
  }).register();
}

/** Starts the online version */
export async function startWebMain(version: string): Promise<WebSite> {
  const store = await BrowserFileStore.open();

  mountFiles(await store.load());
  setPersistence(store);
  mkdirSync(PERSISTENT_ROOT, { recursive: true });

  await loadAppData();

  const files = new WebFiles({
    handleStore: store,
    handles: (await store.loadHandles()) as unknown as Map<
      string,
      WebFileHandle
    >,
  });

  await registerWebHandlers(files, { version });

  return { store, files };
}
