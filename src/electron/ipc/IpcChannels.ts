/**
 * SlicyWeb
 * IPC Channels
 *
 * Allow list of the IPC channels the renderer may use through the
 * preload bridge (src/electron/preload.ts). Any other channel is
 * refused by the bridge.
 *
 * INVOKE_CHANNELS: request/response channels registered with
 * ipcMain.handle in src/electron/ipc/. A new handler must be added
 * here; npm run check:ipc compares this list with the handlers.
 *
 * SEND_CHANNELS and RECEIVE_CHANNELS: one-way messages from and to
 * the renderer. RECEIVE_CHANNELS: app:openFile (lot 154), a .wyproj file
 * given to the SlicyWeb already open.
 *
 * Based on:
 * - API_SPEC.md (IPC API, Allowed IPC Channels)
 * - ARCHITECTURE.md
 * - CHANGELOG.md (KI-016)
 */

export const INVOKE_CHANNELS = [
  "app:info",
  "app:launchFile",
  "app:open",
  "export:showInFolder",
  "export:slicer",
  "filament:add",
  "filament:getAll",
  "filament:remove",
  "filament:update",
  "import:3mf",
  "import:stl",
  "import:validate",
  "material:getAll",
  "preset:add",
  "preset:getAll",
  "preset:remove",
  "preset:update",
  "printer:add",
  "printer:count",
  "printer:get",
  "printer:getAll",
  "printer:refresh",
  "printer:remove",
  "printer:update",
  "profile:export",
  "profile:import",
  "profile:read",
  "project:autosave",
  "project:clearRecent",
  "project:discardRecovery",
  "project:open",
  "project:openPath",
  "project:openRecent",
  "project:recent",
  "project:recovery",
  "project:save",
  "project:saveAs",
  "settings:get",
  "settings:language",
  "settings:reset",
  "settings:theme",
  "settings:update",
  "storage:clear",
  "storage:delete",
  "storage:load",
  "storage:save",
  "update:check",
  "update:download",
] as const;

export const SEND_CHANNELS = [] as const;

export const RECEIVE_CHANNELS = ["app:openFile"] as const;

export type InvokeChannel = (typeof INVOKE_CHANNELS)[number];

export function isInvokeChannel(channel: string): channel is InvokeChannel {
  return (INVOKE_CHANNELS as readonly string[]).includes(channel);
}

export function isSendChannel(channel: string): boolean {
  return (SEND_CHANNELS as readonly string[]).includes(channel);
}

export function isReceiveChannel(channel: string): boolean {
  return (RECEIVE_CHANNELS as readonly string[]).includes(channel);
}
