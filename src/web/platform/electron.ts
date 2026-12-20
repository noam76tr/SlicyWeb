/**
 * SlicyWeb
 * electron of the online version
 *
 * The online version (npm run build:web) gives this module to the code
 * written for the main process under the name "electron"
 * (vite.config.mts, mode "web"; ADR-048). ipcMain: the IPC classes of
 * src/electron/ipc/ register their handlers here, unchanged, and the web
 * bridge (WebBridge.ts) calls them in the page, as the preload bridge
 * calls them through Electron in the Windows version.
 * Lot 172: app, BrowserWindow, dialog and shell, for ProjectIPC,
 * ExportIPC and ProfileFileIPC, which get the dialogs of the site
 * (WebFiles.ts) in their options: there is no window to give
 * (fromWebContents gives null), no Documents folder (getPath fails, the
 * dialogs then propose a folder of node-os.ts), and the dialogs and the
 * folder window of Electron are refused.
 * Any other import from "electron" stops the build of the site.
 *
 * Based on:
 * - DECISIONS.md (ADR-048, platform layer of the online version)
 * - API_SPEC.md (IPC Layer, Allowed IPC Channels)
 */

export type IpcHandler = (event: unknown, ...args: unknown[]) => unknown;

const handlers = new Map<string, IpcHandler>();

export const ipcMain = {
  handle(channel: string, handler: IpcHandler): void {
    if (handlers.has(channel)) {
      throw new Error(
        `Attempted to register a second handler for '${channel}'`,
      );
    }
    handlers.set(channel, handler);
  },

  removeHandler(channel: string): void {
    handlers.delete(channel);
  },
};

function notInBrowser(name: string): never {
  throw new Error(`${name} is not available in the online version.`);
}

export const app = {
  getPath(name: string): string {
    return notInBrowser(`app.getPath("${name}")`);
  },
};

export const BrowserWindow = {
  fromWebContents(): null {
    return null;
  },
};

export const dialog = {
  showOpenDialog(): Promise<never> {
    return Promise.reject(new Error("dialog.showOpenDialog: use WebFiles"));
  },
  showSaveDialog(): Promise<never> {
    return Promise.reject(new Error("dialog.showSaveDialog: use WebFiles"));
  },
};

export const shell = {
  showItemInFolder(): void {
    notInBrowser("shell.showItemInFolder");
  },
};

/** True when a handler is registered for the channel */
export function hasHandler(channel: string): boolean {
  return handlers.has(channel);
}

/**
 * Calls the handler of a channel as Electron does: an event first (an
 * empty object: no window, no sender in a page), then the arguments.
 */
export async function invokeHandler(
  channel: string,
  ...args: unknown[]
): Promise<unknown> {
  const handler = handlers.get(channel);

  if (!handler) {
    throw new Error(`No handler registered for '${channel}'`);
  }

  return handler({}, ...args);
}

/** Removes every handler (unit tests) */
export function resetHandlers(): void {
  handlers.clear();
}
