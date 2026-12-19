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
 *   Firefox asks the user);
 * - the handlers shared with Windows are registered (SharedHandlers.ts:
 *   profiles, Refresh Profiles, preferences, storage), then those of the
 *   application (WebAppIPC.ts) and the two project channels read at start
 *   (WebProjectIPC.ts).
 * The other channels of the files (project:*, export:*, profile:*) come
 * with subject 2 of Phase 18; until then the web bridge refuses them.
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 * - API_SPEC.md (IPC Layer)
 */

import {
  registerSharedHandlers,
  sharedFolders,
} from "../electron/SharedHandlers";

import { DATA_FOLDER, loadAppData } from "./AppData";
import { BrowserFileStore } from "./platform/BrowserFileStore";
import {
  PERSISTENT_ROOT,
  existsSync,
  mountFiles,
  setPersistence,
  writeFileSync,
  mkdirSync,
} from "./platform/node-fs";
import { WebAppIPC } from "./WebAppIPC";
import { WebProjectIPC } from "./WebProjectIPC";

/** Written once the browser was asked to keep the data (Q19 A) */
const PERSIST_ASKED_FILE = `${PERSISTENT_ROOT}/web-storage.json`;

/** Asks the browser once to keep the data of the site */
async function askPersistentStorage(): Promise<void> {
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

  mkdirSync(PERSISTENT_ROOT, { recursive: true });
  writeFileSync(
    PERSIST_ASKED_FILE,
    `${JSON.stringify({ askedAt: new Date().toISOString(), persisted }, null, 2)}\n`,
  );
}

/**
 * Starts the online version; returns the store of the browser (to write
 * what is pending before the tab stops)
 */
export async function startWebMain(version: string): Promise<BrowserFileStore> {
  const store = await BrowserFileStore.open();

  mountFiles(await store.load());
  setPersistence(store);
  mkdirSync(PERSISTENT_ROOT, { recursive: true });

  await loadAppData();
  await askPersistentStorage();

  await registerSharedHandlers(sharedFolders(DATA_FOLDER, PERSISTENT_ROOT));
  new WebAppIPC({ version }).register();
  new WebProjectIPC().register();

  return store;
}
