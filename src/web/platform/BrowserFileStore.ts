/**
 * SlicyWeb
 * Browser File Store (online version)
 *
 * Keeps the files of /userData/ of the online version between two visits,
 * in the IndexedDB database "slicyweb" of the site (store "files": the
 * path of the file as key, its bytes as value). ADR-048, decision 175
 * (Q19 A).
 *
 * - load(): every file kept, read once at start (node-fs.ts mountFiles);
 * - put() and remove(): the changes of node-fs.ts, written in the order
 *   they were made, grouped in transactions; flush() waits for them;
 * - store "handles" (lot 172, version 2 of the database): the files of
 *   the computer opened or saved in Chrome and Edge (File System Access
 *   API), by the id of their place in /files/, so that a recent project
 *   can be opened and saved again after a new visit (Q13 A); the browser
 *   asks the permission again.
 *
 * The data stay in this browser, on this computer, for this address of
 * the site; clearing the data of the site removes them.
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 * - SECURITY_SPEC.md (Online Version)
 */

import type { FilePersistence } from "./node-fs";

const DATABASE = "slicyweb";
const STORE = "files";
const HANDLES = "handles";
const VERSION = 2;

type Change =
  | { kind: "put"; path: string; bytes: Uint8Array }
  | { kind: "remove"; path: string };

function request<T>(target: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    target.onsuccess = () => resolve(target.result);
    target.onerror = () => reject(target.error ?? new Error("IndexedDB"));
  });
}

function done(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("IndexedDB transaction aborted"));
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("IndexedDB transaction failed"));
  });
}

export class BrowserFileStore implements FilePersistence {
  private pending: Change[] = [];
  private writing: Promise<void> = Promise.resolve();
  private scheduled = false;

  private constructor(private readonly database: IDBDatabase) {}

  /** Opens (or creates) the database of the site */
  public static async open(
    factory: IDBFactory = globalThis.indexedDB,
  ): Promise<BrowserFileStore> {
    const opening = factory.open(DATABASE, VERSION);

    opening.onupgradeneeded = () => {
      for (const name of [STORE, HANDLES]) {
        if (!opening.result.objectStoreNames.contains(name)) {
          opening.result.createObjectStore(name);
        }
      }
    };

    return new BrowserFileStore(await request(opening));
  }

  /** Every file kept: [path, bytes] */
  public async load(): Promise<[string, Uint8Array][]> {
    const transaction = this.database.transaction(STORE, "readonly");
    const store = transaction.objectStore(STORE);
    const [keys, values] = await Promise.all([
      request(store.getAllKeys()),
      request(store.getAll()),
    ]);

    return keys.flatMap((key, index) => {
      const value: unknown = values[index];
      return typeof key === "string" && value instanceof Uint8Array
        ? [[key, value] as [string, Uint8Array]]
        : [];
    });
  }

  /** The handle of a file of the computer kept with its id (lot 172) */
  public async putHandle(id: string, handle: object): Promise<void> {
    const transaction = this.database.transaction(HANDLES, "readwrite");
    transaction.objectStore(HANDLES).put(handle, id);
    await done(transaction);
  }

  /** Every handle kept: id -> handle (read once, at start) */
  public async loadHandles(): Promise<Map<string, FileSystemFileHandle>> {
    const transaction = this.database.transaction(HANDLES, "readonly");
    const store = transaction.objectStore(HANDLES);
    const [keys, values] = await Promise.all([
      request(store.getAllKeys()),
      request(store.getAll()),
    ]);
    const handles = new Map<string, FileSystemFileHandle>();

    keys.forEach((key, index) => {
      const value: unknown = values[index];

      if (
        typeof key === "string" &&
        typeof (value as { getFile?: unknown } | null)?.getFile === "function"
      ) {
        handles.set(key, value as FileSystemFileHandle);
      }
    });

    return handles;
  }

  /** Keeps only the handles of these ids */
  public async keepHandles(ids: ReadonlySet<string>): Promise<void> {
    const transaction = this.database.transaction(HANDLES, "readwrite");
    const store = transaction.objectStore(HANDLES);
    const keys = await request(store.getAllKeys());

    for (const key of keys) {
      if (typeof key !== "string" || !ids.has(key)) {
        store.delete(key);
      }
    }
    await done(transaction);
  }

  public put(path: string, bytes: Uint8Array): void {
    this.queue({ kind: "put", path, bytes });
  }

  public remove(path: string): void {
    this.queue({ kind: "remove", path });
  }

  /** Waits until every change made so far is written */
  public async flush(): Promise<void> {
    while (this.scheduled || this.pending.length > 0) {
      await this.writing;
      await Promise.resolve();
    }
    await this.writing;
  }

  private queue(change: Change): void {
    this.pending.push(change);

    if (this.scheduled) {
      return;
    }

    this.scheduled = true;
    // The changes of one call of the main process code (a folder written
    // file by file) go in one transaction
    this.writing = this.writing.then(async () => {
      await Promise.resolve();
      this.scheduled = false;

      const changes = this.pending;
      this.pending = [];

      try {
        const transaction = this.database.transaction(STORE, "readwrite");
        const store = transaction.objectStore(STORE);

        for (const item of changes) {
          if (item.kind === "put") {
            store.put(item.bytes, item.path);
          } else {
            store.delete(item.path);
          }
        }

        await done(transaction);
      } catch (error) {
        console.error(
          "The data of SlicyWeb were not saved in the browser.",
          error,
        );
      }
    });
  }
}
