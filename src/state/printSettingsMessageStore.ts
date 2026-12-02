/**
 * SlicyWeb
 * Print Settings Message Store
 *
 * Messages over the 3D viewport about the print settings of the objects
 * (Phase 15, lot 123, ADR-041; decision 135):
 * - materialReset: another material or filament removed the
 *   temperatures, the fan and the retraction typed by the user (Q11 A);
 * - applied: a proposal of the optimization of time and material was
 *   applied, with its gains (Q25 A);
 * - presetMaterialSkipped: a preset of the user made for another family
 *   of material was applied; its temperatures, fan and retraction are not
 *   used (lot 126, ADR-042; decision 138, Q5 A).
 *
 * In memory only; each message has a Close button.
 *
 * Based on:
 * - GUI_SPEC.md 2.5.0 (Error Handling UI, Time And Material Window)
 * - DECISIONS.md (ADR-041)
 */

import { create } from "zustand";

import type { ProposalKind } from "../optimization_engine/PrintSettingsOptimizer";

export type PrintSettingsMessage =
  | {
      messageId: string;
      kind: "materialReset";
      objectIds: string[];
    }
  | {
      messageId: string;
      kind: "applied";
      objectId: string;
      proposal: ProposalKind;
      /** Gain of time and of material, % (Optimization Result) */
      timeReduction: number;
      materialReduction: number;
    }
  | {
      messageId: string;
      kind: "presetMaterialSkipped";
      /** Family of the material the preset of the user was made for */
      family: string;
    };

/** A message without its id */
export type NewPrintSettingsMessage = PrintSettingsMessage extends infer M
  ? M extends PrintSettingsMessage
    ? Omit<M, "messageId">
    : never
  : never;

interface PrintSettingsMessageState {
  messages: PrintSettingsMessage[];

  show: (message: NewPrintSettingsMessage) => void;

  showMaterialReset: (objectIds: string[]) => void;

  dismiss: (messageId: string) => void;

  clear: () => void;
}

/** Messages kept at most (the oldest leaves) */
const MAX_MESSAGES = 3;

export const usePrintSettingsMessageStore = create<PrintSettingsMessageState>(
  (set, get) => ({
    messages: [],

    show: (message) =>
      set((state) => ({
        messages: [
          ...state.messages,
          { ...message, messageId: crypto.randomUUID() } as PrintSettingsMessage,
        ].slice(-MAX_MESSAGES),
      })),

    showMaterialReset: (objectIds) =>
      get().show({ kind: "materialReset", objectIds }),

    dismiss: (messageId) =>
      set((state) => ({
        messages: state.messages.filter(
          (message) => message.messageId !== messageId,
        ),
      })),

    clear: () => set({ messages: [] }),
  }),
);
