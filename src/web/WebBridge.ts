/**
 * SlicyWeb
 * Web Bridge (online version)
 *
 * window.slicyWeb of the online version (lot 171, ADR-048, decision 175
 * Q24 A): the same object as the preload bridge of the Windows version
 * (src/electron/preload.ts), so that the window and its services are the
 * same in both versions.
 * - invoke(): only the channels of the allow list (IpcChannels.ts); the
 *   handler registered for the channel (platform/electron.ts) runs in the
 *   page. The data are copied both ways (structuredClone), as Electron
 *   copies them between its processes: the window never holds an object
 *   of the handlers. A channel of the list without handler in the online
 *   version is refused (Error), as an unknown channel.
 * - send(): no channel (SEND_CHANNELS is empty): refused.
 * - on(): app:openFile is never sent in a browser; the function returned
 *   removes nothing.
 * - getPathForFile(): a file of a browser has no path: "".
 *
 * Based on:
 * - API_SPEC.md (IPC Layer, Allowed IPC Channels)
 * - SECURITY_SPEC.md (Online Version)
 * - DECISIONS.md (ADR-048)
 */

import {
  isInvokeChannel,
  isReceiveChannel,
  isSendChannel,
} from "../electron/ipc/IpcChannels";

import { invokeHandler } from "./platform/electron";

export interface WebBridgeOptions {
  /** Version of SlicyWeb (package.json) */
  version: string;
}

function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function refusedChannel(channel: string): Error {
  return new Error(`IPC channel not allowed: ${channel}`);
}

export function createWebBridge(options: WebBridgeOptions): Window["slicyWeb"] {
  return {
    version: options.version,

    platform: "web",

    isElectron: false,

    send: (channel: string): void => {
      if (!isSendChannel(channel)) {
        throw refusedChannel(channel);
      }
    },

    invoke: async (channel: string, data?: unknown): Promise<unknown> => {
      if (!isInvokeChannel(channel)) {
        throw refusedChannel(channel);
      }

      const result = await invokeHandler(
        channel,
        generateRequestId(),
        data === undefined ? undefined : structuredClone(data),
      );

      return result === undefined ? undefined : structuredClone(result);
    },

    on: (channel: string): (() => void) => {
      if (!isReceiveChannel(channel)) {
        throw refusedChannel(channel);
      }

      return () => undefined;
    },

    getPathForFile: (): string => "",
  };
}
