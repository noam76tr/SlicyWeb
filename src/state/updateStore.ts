/**
 * SlicyWeb
 * Update Store
 *
 * State of the search for a new version of SlicyWeb (Phase 16, subject 4,
 * lot 154, ADR-046, decision 160):
 * - autoCheck: setting updates.autoCheck, as saved (Q3 A);
 * - checking: a search asked by Help > Check For Updates is running;
 * - notice: the message of the bar at the top of the window (Q2 A), or
 *   null when the bar is hidden. The close button hides it until the
 *   next search (Q4 A); "installed": the first start of a newer version,
 *   "SlicyWeb X is installed." with What's New (lot 157, decision 165
 *   Q11 A). Nothing is saved.
 *
 * Based on:
 * - GUI_SPEC.md (Update Bar)
 * - USER_SETTINGS_SPEC.md (Update Settings)
 */

import { create } from "zustand";

/** Message of the bar: result of the last search shown */
export type UpdateNotice =
  | { status: "available"; version: string }
  | { status: "upToDate"; version: string }
  | { status: "installed"; version: string }
  | { status: "limited"; minutes: number }
  | { status: "serverError"; code: number }
  | { status: "notPublished" | "unreachable" | "refused" };

interface UpdateState {
  autoCheck: boolean;

  checking: boolean;

  notice: UpdateNotice | null;

  setAutoCheck: (autoCheck: boolean) => void;

  setChecking: (checking: boolean) => void;

  setNotice: (notice: UpdateNotice | null) => void;
}

export const useUpdateStore = create<UpdateState>((set) => ({
  autoCheck: true,
  checking: false,
  notice: null,

  setAutoCheck: (autoCheck) => set({ autoCheck }),

  setChecking: (checking) => set({ checking }),

  setNotice: (notice) => set({ notice }),
}));
