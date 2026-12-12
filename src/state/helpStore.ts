/**
 * SlicyWeb
 * Help Store
 *
 * State of the windows of the Help menu (Phase 16, subject 5, lot 157,
 * ADR-046; decision 165 of Noam, Q4 A, Q10 A, Q14 A):
 * - window: the window open (Documentation, Release Notes or About), or
 *   null; one at a time;
 * - info: the versions given by the main process at start (app:info):
 *   SlicyWeb, Electron, Chromium, Node.js; null outside Electron or
 *   before the answer.
 * Nothing is saved.
 *
 * Based on:
 * - GUI_SPEC.md (Help Menu)
 */

import { create } from "zustand";

export type HelpWindow = "manual" | "releaseNotes" | "about";

/** Versions shown in About */
export interface AppInfo {
  version: string;
  electron: string;
  chrome: string;
  node: string;
}

interface HelpState {
  window: HelpWindow | null;

  info: AppInfo | null;

  setWindow: (window: HelpWindow | null) => void;

  setInfo: (info: AppInfo | null) => void;
}

export const useHelpStore = create<HelpState>((set) => ({
  window: null,
  info: null,

  setWindow: (window) => set({ window }),

  setInfo: (info) => set({ info }),
}));
