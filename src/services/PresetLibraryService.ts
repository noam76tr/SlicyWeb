/**
 * SlicyWeb
 * Preset Library Service
 *
 * The presets of the user in the window (Phase 15, lot 126, Preset
 * Library; ADR-042; decision 138 of Noam, answers to lot 125, Q1 to Q24
 * A):
 * - save(): "Save as preset…" (Q8 A): the settings of the object (its
 *   shipped preset, the automatic one for Automatic (Q4 A), and all its
 *   values) become a new preset of the user (preset:add), with the
 *   family of the selected material (Q5 A); the object then uses it (one
 *   action PRINT_SETTINGS);
 * - update(): "Update “<name>”" (Q12 A): the preset takes the settings of
 *   the object (preset:update); the values changed on the object are
 *   removed (it is the preset again); the other objects that use it
 *   follow (link, Q10 A);
 * - rename() and remove() (Q13 A, "Manage Presets" window): a removed
 *   preset leaves its objects with its settings, "Custom (from <shipped
 *   preset>)" (Q14 A);
 * - the names (Q6 A): 1 to 50 characters, trimmed, two presets of the
 *   user never have the same name (case ignored); 100 presets at most
 *   (Q7 A).
 *
 * The changes of the library are not in Undo / Redo (Q11 A); a change of
 * objects they make makes the project modified. The files are written by
 * the main process only (preset:add, preset:update, preset:remove; Q15
 * A). Outside Electron (no window.slicyWeb), nothing is saved.
 *
 * Domain: Service. Depends on the Recommendation Domain (values of the
 * user), the Validation Domain (UserPresetSchema), State Management and
 * the IPC bridge.
 *
 * Based on:
 * - PRINT_PRESETS_SPEC.md 1.5.0 (Preset Library)
 * - DATA_SCHEMA.md (3.23.0: User Preset Schema)
 * - API_SPEC.md 2.5.0 (PresetIPC Channels)
 * - ERROR_CODES_SPEC.md 2.13.0 (PRE_001 to PRE_005)
 * - DECISIONS.md (ADR-042)
 */

import { z } from "zod";

import {
  MAX_USER_PRESETS,
  sameUserPresetName,
  userPresetNameOf,
  UserPresetSchema,
} from "../schemas/UserPresetSchema";
import { useMaterialStore } from "../state/materialStore";
import type { ObjectState } from "../state/historyStore";
import { useObjectStore } from "../state/objectStore";
import {
  findUserPreset,
  isLibraryPreset,
  usePresetStore,
} from "../state/presetStore";
import { useRecommendationStore } from "../state/recommendationStore";
import type { PrintSettings } from "../types/PrintSettings";
import type { UserPreset } from "../types/UserPreset";

import { PrintSettingsService } from "./PrintSettingsService";
import { ProjectService } from "./ProjectService";
import { effectivePrintSettingsOf } from "./RecommendationService";

type Bridge = Pick<Window["slicyWeb"], "invoke">;

/** Why a name is refused (Q6 A) */
export type PresetNameError = "empty" | "tooLong" | "taken";

/** Codes the window shows (ERROR_CODES_SPEC.md 2.13.0) */
export type PresetLibraryError =
  | "PRE_001"
  | "PRE_003"
  | "PRE_004"
  | "PRE_005"
  | "LIMIT"
  | "UNAVAILABLE";

export type PresetLibraryResult =
  | { ok: true; preset: UserPreset | null }
  | { ok: false; error: PresetLibraryError };

const SavedSchema = z.object({
  success: z.literal(true),
  data: z.object({ preset: UserPresetSchema }),
});

const ErrorSchema = z.object({
  errors: z.array(z.string()).default([]),
});

function getBridge(): Bridge | null {
  return typeof globalThis.window?.slicyWeb?.invoke === "function"
    ? globalThis.window.slicyWeb
    : null;
}

/** Code of a refusal of the main process ("PRE_004 … (reason)") */
function errorOf(response: unknown): PresetLibraryError {
  const result = ErrorSchema.safeParse(response);
  const first = result.success ? (result.data.errors[0] ?? "") : "";

  if (first.startsWith("PRE_005") && first.includes("(LIMIT)")) {
    return "LIMIT";
  }

  const code = first.match(/^PRE_00[1345]/)?.[0];

  return (code as PresetLibraryError | undefined) ?? "PRE_005";
}

async function send(
  channel: "preset:add" | "preset:update" | "preset:remove",
  payload: unknown,
): Promise<{ ok: true; response: unknown } | { ok: false; error: PresetLibraryError }> {
  const bridge = getBridge();

  if (!bridge) {
    return { ok: false, error: "UNAVAILABLE" };
  }

  try {
    const response = await bridge.invoke(channel, payload);

    if ((response as { success?: unknown } | null)?.success !== true) {
      console.error(`Preset not changed (${channel}).`, response);
      return { ok: false, error: errorOf(response) };
    }

    return { ok: true, response };
  } catch (error) {
    console.error(`Preset not changed (${channel}).`, error);
    return { ok: false, error: "PRE_005" };
  }
}

function objectsUsing(presetId: string) {
  return useObjectStore
    .getState()
    .objects.filter((object) => object.printSettings.userPresetId === presetId);
}

/**
 * Print settings of objects changed outside Undo / Redo (Q11 A): the
 * project is modified
 */
function setSettings(next: Record<string, PrintSettings>): void {
  if (Object.keys(next).length === 0) {
    return;
  }

  const states: Record<string, ObjectState> = {};

  for (const [objectId, printSettings] of Object.entries(next)) {
    states[objectId] = { printSettings };
  }

  useObjectStore.getState().updateObjectStates(states);
  ProjectService.markChanged();
}

/** The copy of the project with this id is no longer used (Q17 A) */
function forgetProjectCopy(presetId: string): void {
  const { projectPresets, setProjectPresets } = usePresetStore.getState();

  if (projectPresets.some((preset) => preset.id === presetId)) {
    setProjectPresets(projectPresets.filter((preset) => preset.id !== presetId));
  }
}

function replaceInLibrary(preset: UserPreset): void {
  const { userPresets, setUserPresets } = usePresetStore.getState();

  setUserPresets([
    ...userPresets.filter((item) => item.id !== preset.id),
    preset,
  ]);
}

export const PresetLibraryService = {
  /** Most presets of the user (Q7 A) */
  limit: MAX_USER_PRESETS,

  /** 100 presets of the user: no other can be saved (Q7, Q16 A) */
  isFull(): boolean {
    return usePresetStore.getState().userPresets.length >= MAX_USER_PRESETS;
  },

  /** The recommendation of the object is up to date (Q8 A) */
  canSave(objectId: string | null): boolean {
    return (
      objectId !== null &&
      useRecommendationStore.getState().recommendations[objectId]?.status ===
        "generated"
    );
  },

  /**
   * The first name "<format(1)>", "<format(2)>"… not taken by a preset of
   * the user (Q8 A)
   */
  nextDefaultName(format: (number: number) => string): string {
    for (let number = 1; ; number += 1) {
      const name = format(number);

      if (this.nameError(name) === null) {
        return name;
      }
    }
  },

  /** Why a name is refused, null when it can be used (Q6 A) */
  nameError(text: string, exceptId: string | null = null): PresetNameError | null {
    if (text.trim() === "") {
      return "empty";
    }

    const name = userPresetNameOf(text);

    if (name === null) {
      return "tooLong";
    }

    return usePresetStore
      .getState()
      .userPresets.some(
        (preset) => preset.id !== exceptId && sameUserPresetName(preset.name, name),
      )
      ? "taken"
      : null;
  },

  /** Number of objects of the plate that use the preset (Q12, Q14 A) */
  usageCount(presetId: string): number {
    return objectsUsing(presetId).length;
  },

  /**
   * The preset of the library that "Update" would change for this object:
   * the object uses it and has values changed over it (Q12 A)
   */
  updateTargetOf(objectId: string | null): UserPreset | null {
    const object = useObjectStore
      .getState()
      .objects.find((item) => item.objectId === objectId);
    const presetId = object?.printSettings.userPresetId;

    if (
      !object ||
      presetId === undefined ||
      !isLibraryPreset(presetId) ||
      Object.keys(object.printSettings.values).length === 0
    ) {
      return null;
    }

    return (
      usePresetStore
        .getState()
        .userPresets.find((preset) => preset.id === presetId) ?? null
    );
  },

  /** "Save as preset…" (Q4, Q5, Q8 A) */
  async save(objectId: string, text: string): Promise<PresetLibraryResult> {
    const object = useObjectStore
      .getState()
      .objects.find((item) => item.objectId === objectId);
    const name = userPresetNameOf(text);
    const family = useMaterialStore.getState().selectedMaterial?.category;

    if (!object || name === null || !family || !this.canSave(objectId)) {
      return { ok: false, error: "PRE_005" };
    }

    if (this.isFull()) {
      return { ok: false, error: "LIMIT" };
    }

    const resolved = effectivePrintSettingsOf(object.printSettings).printSettings;
    const basePreset = resolved.preset ?? PrintSettingsService.basePresetOf(objectId);

    if (basePreset === null) {
      return { ok: false, error: "PRE_005" };
    }

    const sent = await send("preset:add", {
      name,
      basePreset,
      family,
      values: resolved.values,
    });

    if (!sent.ok) {
      return sent;
    }

    const saved = SavedSchema.safeParse(sent.response);

    if (!saved.success) {
      return { ok: false, error: "PRE_005" };
    }

    replaceInLibrary(saved.data.data.preset);
    PrintSettingsService.chooseUserPreset([objectId], saved.data.data.preset.id);

    return { ok: true, preset: saved.data.data.preset };
  },

  /** "Update “<name>”" (Q12 A) */
  async update(objectId: string): Promise<PresetLibraryResult> {
    const target = this.updateTargetOf(objectId);
    const object = useObjectStore
      .getState()
      .objects.find((item) => item.objectId === objectId);

    if (!target || !object) {
      return { ok: false, error: "PRE_001" };
    }

    const resolved = effectivePrintSettingsOf(object.printSettings).printSettings;
    const sent = await send("preset:update", {
      ...target,
      family: useMaterialStore.getState().selectedMaterial?.category ?? target.family,
      values: resolved.values,
    });

    if (!sent.ok) {
      return sent;
    }

    const saved = SavedSchema.safeParse(sent.response);

    if (!saved.success) {
      return { ok: false, error: "PRE_005" };
    }

    forgetProjectCopy(target.id);
    replaceInLibrary(saved.data.data.preset);
    setSettings({ [objectId]: { ...object.printSettings, values: {} } });

    return { ok: true, preset: saved.data.data.preset };
  },

  /** Renamed in the "Manage Presets" window (Q13 A) */
  async rename(presetId: string, text: string): Promise<PresetLibraryResult> {
    const preset = usePresetStore
      .getState()
      .userPresets.find((item) => item.id === presetId);
    const name = userPresetNameOf(text);

    if (!preset) {
      return { ok: false, error: "PRE_001" };
    }

    if (name === null) {
      return { ok: false, error: "PRE_005" };
    }

    if (name === preset.name) {
      return { ok: true, preset };
    }

    const sent = await send("preset:update", { ...preset, name });

    if (!sent.ok) {
      return sent;
    }

    const saved = SavedSchema.safeParse(sent.response);

    if (!saved.success) {
      return { ok: false, error: "PRE_005" };
    }

    replaceInLibrary(saved.data.data.preset);

    // The copy kept by the project takes the new name
    if (objectsUsing(presetId).length > 0) {
      ProjectService.markChanged();
    }

    return { ok: true, preset: saved.data.data.preset };
  },

  /**
   * Removed after a confirmation (Q13, Q14 A): the objects that use it keep
   * its settings, without the link ("Custom (from <shipped preset>)")
   */
  async remove(presetId: string): Promise<PresetLibraryResult> {
    if (!isLibraryPreset(presetId)) {
      return { ok: false, error: "PRE_001" };
    }

    // Settings of the objects with the preset, before it is removed
    const kept: Record<string, PrintSettings> = {};

    for (const object of objectsUsing(presetId)) {
      kept[object.objectId] = effectivePrintSettingsOf(
        object.printSettings,
      ).printSettings;
    }

    const sent = await send("preset:remove", { presetId });

    if (!sent.ok) {
      return sent;
    }

    const { userPresets, setUserPresets } = usePresetStore.getState();
    setSettings(kept);
    forgetProjectCopy(presetId);
    setUserPresets(userPresets.filter((preset) => preset.id !== presetId));

    return { ok: true, preset: null };
  },

  /** The preset of the user an object uses, null when none */
  presetOf(objectId: string): UserPreset | null {
    const object = useObjectStore
      .getState()
      .objects.find((item) => item.objectId === objectId);
    const presetId = object?.printSettings.userPresetId;

    return presetId === undefined ? null : (findUserPreset(presetId) ?? null);
  },
};

export default PresetLibraryService;
