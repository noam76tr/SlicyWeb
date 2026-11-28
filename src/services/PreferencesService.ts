/**
 * SlicyWeb
 * Preferences Service Definition
 *
 * Settings of the Preferences window (lot 114, ADR-039; decision 123 of
 * Noam, Q1 to Q12 A; USER_SETTINGS_SPEC.md 2.5.0):
 * - load(): reads layout, the two settings of the start and project from
 *   settings.json (settings:get) into the preferences store;
 * - setObjectGap(): space between two objects (layout.objectGap, 0 to
 *   50 mm, Q5 A); the next Arrange, Duplicate, Optimize and import use it,
 *   the objects already placed do not move (Q6 A);
 * - setAutoloadLastPrinter(), setAutoloadLastMaterial(): the settings of
 *   the start (Q10 A), saved by PrinterSelectionService and
 *   MaterialSelectionService (printer and material are theirs);
 * - setAutoSave(), setAutoSaveInterval(): the automatic save of the
 *   project (Q9 A: whole minutes 1 to 60, stored in seconds); the
 *   automatic save starts again at once with the new setting
 *   (ProjectService.startAutoSave).
 * - parseObjectGap(), parseAutoSaveMinutes(): reading of a value typed.
 * A value is shown at once; when the save is refused, the settings are
 * read again (the value saved before comes back). The preferences are not
 * part of Undo / Redo (UNDO_REDO_SPEC.md).
 *
 * Outside Electron (no window.slicyWeb), the settings stay in memory.
 *
 * Domain: Service. Depends on State Management, the Validation Domain
 * (UserPreferencesSchema) and the IPC bridge (DOMAINS_DEPENDENCY_MATRIX.md).
 *
 * Based on:
 * - DATA_SCHEMA.md (3.17.0: User Preferences Schema)
 * - USER_SETTINGS_SPEC.md (2.5.0: Layout Settings, Project Settings,
 *   Printer Settings, Material Settings)
 * - GUI_SPEC.md (Preferences Window)
 * - DECISIONS.md (ADR-039)
 */

import { z } from "zod";

import {
  AUTOSAVE_MINUTES_LIMITS,
  OBJECT_GAP_LIMITS,
} from "../constants/LayoutConstants";
import {
  LayoutPreferencesSchema,
  MaterialPreferencesSchema,
  PrinterPreferencesSchema,
  ProjectPreferencesSchema,
} from "../schemas/UserPreferencesSchema";
import {
  usePreferencesStore,
  type PreferencesValues,
} from "../state/preferencesStore";

import { MaterialSelectionService } from "./MaterialSelectionService";
import { PrinterSelectionService } from "./PrinterSelectionService";
import { ProjectService } from "./ProjectService";

type Bridge = Pick<Window["slicyWeb"], "invoke">;

const SettingsResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    settings: z.object({
      layout: LayoutPreferencesSchema,
      printer: PrinterPreferencesSchema,
      material: MaterialPreferencesSchema,
      project: ProjectPreferencesSchema,
    }),
  }),
});

function getBridge(): Bridge | null {
  return typeof globalThis.window?.slicyWeb?.invoke === "function"
    ? globalThis.window.slicyWeb
    : null;
}

/** Reading of a field: a number, or the key of the error */
export type PreferenceFieldResult =
  { ok: true; value: number } | { ok: false; error: string };

/** A text typed as a number; a comma is accepted as decimal separator */
function readNumber(text: string): number | null {
  const normalized = text.trim().replace(",", ".");

  if (normalized === "") {
    return null;
  }

  const value = Number(normalized);

  return Number.isFinite(value) ? value : null;
}

/**
 * Space between the objects typed (Q5 A): 0 to 50 mm, decimals; never
 * empty.
 */
export function parseObjectGap(text: string): PreferenceFieldResult {
  const value = readNumber(text);

  return value !== null &&
    value >= OBJECT_GAP_LIMITS.min &&
    value <= OBJECT_GAP_LIMITS.max
    ? { ok: true, value }
    : { ok: false, error: "preferences.error.objectGap" };
}

/**
 * Interval of the automatic save typed (Q9 A): whole minutes, 1 to 60;
 * the value is given in seconds.
 */
export function parseAutoSaveMinutes(text: string): PreferenceFieldResult {
  const value = readNumber(text);

  return value !== null &&
    Number.isInteger(value) &&
    value >= AUTOSAVE_MINUTES_LIMITS.min &&
    value <= AUTOSAVE_MINUTES_LIMITS.max
    ? { ok: true, value: value * 60 }
    : { ok: false, error: "preferences.error.autoSaveInterval" };
}

async function load(): Promise<void> {
  const bridge = getBridge();

  if (!bridge) {
    return;
  }

  try {
    const result = SettingsResponseSchema.safeParse(
      await bridge.invoke("settings:get"),
    );

    if (!result.success) {
      console.error("Preferences could not be read.");
      return;
    }

    const { layout, printer, material, project } = result.data.data.settings;

    usePreferencesStore.getState().setValues(
      {
        objectGap: layout.objectGap,
        autoloadLastPrinter: printer.autoloadLastPrinter,
        autoloadLastMaterial: material.autoloadLastMaterial,
        autoSave: project.autoSave,
        autoSaveInterval: project.autoSaveInterval,
      },
      true,
    );
  } catch (error) {
    console.error("Preferences could not be read.", error);
  }
}

/** Saves a block of the preferences; reads them again when refused */
async function update(change: Record<string, unknown>): Promise<boolean> {
  const bridge = getBridge();

  if (!bridge) {
    return true;
  }

  try {
    const response = (await bridge.invoke("settings:update", change)) as {
      success?: boolean;
      errors?: unknown;
    };

    if (response.success === true) {
      return true;
    }

    console.error("Preferences could not be saved.", response.errors);
  } catch (error) {
    console.error("Preferences could not be saved.", error);
  }

  await load();
  return false;
}

function show(values: Partial<PreferencesValues>): void {
  usePreferencesStore.getState().setValues(values);
}

/** Saves project as a whole, then starts the automatic save again */
async function saveProject(): Promise<void> {
  const { autoSave, autoSaveInterval } = usePreferencesStore.getState();

  await update({ project: { autoSave, autoSaveInterval } });
  await ProjectService.startAutoSave();
}

export const PreferencesService = {
  load,

  async setObjectGap(objectGap: number): Promise<void> {
    show({ objectGap });
    await update({ layout: { objectGap } });
  },

  async setAutoloadLastPrinter(enabled: boolean): Promise<void> {
    show({ autoloadLastPrinter: enabled });
    await PrinterSelectionService.setAutoloadLastPrinter(enabled);
  },

  async setAutoloadLastMaterial(enabled: boolean): Promise<void> {
    show({ autoloadLastMaterial: enabled });
    await MaterialSelectionService.setAutoloadLastMaterial(enabled);
  },

  async setAutoSave(enabled: boolean): Promise<void> {
    show({ autoSave: enabled });
    await saveProject();
  },

  /** Interval of the automatic save, in seconds (from whole minutes) */
  async setAutoSaveInterval(seconds: number): Promise<void> {
    show({ autoSaveInterval: seconds });
    await saveProject();
  },
};

export default PreferencesService;
