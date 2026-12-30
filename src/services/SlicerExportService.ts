/**
 * SlicyWeb
 * Slicer Export Service
 *
 * Window side of the export to the target slicer (Phase 14, lot 117,
 * ADR-040; SLICER_EXPORT_SPEC.md 2.1.0, Export Window, Project Data):
 * - load(): the last target slicer chosen (settings.json,
 *   export.lastSlicer); a new project starts with it;
 * - openWindow(): File > Export To Slicer (Ctrl+E) and the Export button:
 *   opens the Export window when an object is visible and a printer and a
 *   material are selected; it first waits for the analyses in progress
 *   (lot 115, Q19 A), then asks the main process to check the plate
 *   (export:slicer, check), and checks again after each change of the
 *   plate while it is open;
 * - chooseSlicer(): the target slicer of the project (the project becomes
 *   modified) and export.lastSlicer;
 * - exportPlate(): export:slicer (export): the main process checks again,
 *   opens the Save dialog and writes the files; the report is shown in the
 *   window (not stored, Q25 A);
 * - showInFolder(): export:showInFolder.
 * - Cura (lot 181, decision 187, Q22 A): the stable profile of the report
 *   is compared with the last export of the same profile
 *   (export.curaProfiles): new, unchanged or changed (to import again);
 *   the window shows the steps that follow from it.
 *
 * The window never writes a file and never sends a path (SECURITY_SPEC.md,
 * Slicer Export Security). The visible objects are sent with their
 * triangles (as for the project) and their recommendations; the hidden
 * objects are not exported, only counted.
 *
 * Domain: Service. Depends on State Management, the Scene Domain
 * (GeometryRegistry) and the IPC bridge (DOMAINS_DEPENDENCY_MATRIX.md).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.1.0
 * - API_SPEC.md (ExportIPC Channels)
 * - DATA_SCHEMA.md 3.19.0 (targetSlicer, export.lastSlicer)
 * - DATA_SCHEMA.md 3.30.0 (export.curaProfiles)
 */

import { z } from "zod";

import {
  EXPERT_CODES,
  EXPORTED_SLICERS,
  type TargetSlicer,
} from "../constants/SlicerExportConstants";
import { PRESET_CATEGORIES } from "../constants/PresetConstants";
import { usedSlot } from "../constants/FilamentSlotConstants";
import { RecommendationEngine } from "../recommendation_engine/RecommendationEngine";
import { GeometryRegistry } from "../scene/GeometryRegistry";
import { paintWithinSlots } from "../scene/PaintCodec";
import { TargetSlicerSchema } from "../schemas/SlicerMappingSchema";
import {
  CuraProfileRecordSchema,
  MAX_CURA_PROFILES,
} from "../schemas/UserPreferencesSchema";
import { useAnalysisTaskStore } from "../state/analysisTaskStore";
import { useExportStore } from "../state/exportStore";
import { useFilamentSlotStore } from "../state/filamentSlotStore";
import { useFilamentStore } from "../state/filamentStore";
import { useMaterialStore } from "../state/materialStore";
import { useObjectStore } from "../state/objectStore";
import { usePrinterStore } from "../state/printerStore";
import { useProjectStore } from "../state/projectStore";
import { useRecommendationStore } from "../state/recommendationStore";
import type { CuraProfileRecord } from "../types/UserPreferences";
import type { FilamentSlot } from "../types/FilamentSlot";
import type { ObjectPaint } from "../types/Object3D";
import { FilamentSlotService } from "./FilamentSlotService";
import { SupportZoneService } from "./SupportZoneService";

type Bridge = Pick<Window["slicyWeb"], "invoke">;

type ProfileStatus = NonNullable<
  ReturnType<typeof useExportStore.getState>["profileStatus"]
>;

/** Names shown in the Object Panel, by objectId */
export type NameOf = (objectId: string) => string;

/** Name of the color of a slot of the filaments, in the language shown */
export type ColorNameOf = (slot: FilamentSlot) => string;

/** Texts of the Save dialog, translated by the GUI */
export interface ExportDialogTexts {
  title: string;
  filterName: string;
}

/** Time between a change of the plate and the next check */
const CHECK_DELAY_MS = 150;

const IssueSchema = z.object({
  code: z.string(),
  severity: z.enum(["error", "warning"]),
  key: z.string(),
  params: z.record(z.string(), z.string()),
});

const CheckSchema = z.object({
  errors: z.array(IssueSchema),
  warnings: z.array(IssueSchema),
  versions: z.array(z.string()),
  printerProfile: z.string().nullable(),
  filamentProfile: z.string().nullable(),
});

const ReportSchema = z.object({
  slicer: TargetSlicerSchema,
  versions: z.array(z.string()),
  files: z.array(z.string()),
  folder: z.string(),
  objects: z.array(
    z.object({
      name: z.string(),
      layerHeight: z.number(),
      wallCount: z.number(),
      infillDensity: z.number(),
      supports: z.enum(["none", "tree", "standard"]),
      adhesion: z.enum(["none", "skirt", "brim", "raft"]),
      // Preset of each object (lot 126, ADR-042, Q19 A)
      presetCategory: z.enum(PRESET_CATEGORIES),
      userPresetName: z.string().nullable(),
      // Sunk object cut at the plate (lot 139, Q17 A)
      cutDepth: z.number().nullable(),
      // Expert settings written for the object (lot 183, Q14 to Q19 A)
      expert: z.array(z.enum(EXPERT_CODES)),
    }),
  ),
  hiddenCount: z.number(),
  printerProfile: z.string().nullable(),
  processProfile: z.string().nullable(),
  filamentProfile: z.string().nullable(),
  presetName: z.string().nullable(),
  // Stable profile of Cura, printer and filament of SlicyWeb (lot 181)
  profileFingerprint: z.string().nullable(),
  printer: z.string(),
  material: z.string(),
  warnings: z.array(IssueSchema),
  // Slots of the filaments to choose in the slicer (lot 190, Q27 A)
  filamentSlots: z.array(
    z.object({
      slot: z.number(),
      material: z.string(),
      color: z.string(),
      colorName: z.string(),
      profile: z.string().nullable(),
    }),
  ),
  // Settings of the whole plate to set by hand (PrusaSlicer, lot 119)
  manualSettings: z.array(
    z.object({
      setting: z.enum([
        "nozzleTemperature",
        "bedTemperature",
        "fanSpeed",
        "minimumLayerTime",
        "retractionDistance",
        "retractionSpeed",
        "travelSpeed",
        "skirt",
        "vaseMode",
      ]),
      value: z.union([z.number(), z.boolean()]),
    }),
  ),
});

const ResponseSchema = z.object({
  success: z.boolean(),
  data: z.record(z.string(), z.unknown()).default({}),
});

const SettingsSchema = z.object({
  success: z.literal(true),
  data: z.object({
    settings: z.object({
      export: z.object({
        lastSlicer: TargetSlicerSchema.nullable(),
        curaProfiles: z
          .array(CuraProfileRecordSchema)
          .max(MAX_CURA_PROFILES)
          .catch([]),
      }),
    }),
  }),
});

function getBridge(): Bridge | null {
  return typeof globalThis.window?.slicyWeb?.invoke === "function"
    ? globalThis.window.slicyWeb
    : null;
}

let nameOf: NameOf = (objectId) => objectId;
// Lot 190: the name of the color of a slot, translated by the GUI
let colorNameOf: ColorNameOf = (slot) => slot.colorName ?? slot.color;
let checkTimer: ReturnType<typeof setTimeout> | null = null;
let checkRun = 0;
let stopWatching: (() => void) | null = null;
let markChanged: () => void = () => undefined;

/** The plate can be exported: an object visible, a printer, a material */
export function canExport(): boolean {
  return (
    useObjectStore.getState().objects.some((object) => object.visible) &&
    usePrinterStore.getState().selectedPrinter !== null &&
    useMaterialStore.getState().selectedMaterial !== null
  );
}

/** The slicer shown in the window: the project's, the last one, OrcaSlicer */
export function shownSlicer(): TargetSlicer {
  const { targetSlicer, lastSlicer } = useExportStore.getState();

  for (const slicer of [targetSlicer, lastSlicer]) {
    if (slicer && EXPORTED_SLICERS.includes(slicer)) {
      return slicer;
    }
  }

  return EXPORTED_SLICERS[0];
}

/** Visible objects still analyzed (the window waits for them) */
function waitingObjectIds(): string[] {
  const pending = new Set(useAnalysisTaskStore.getState().pendingObjectIds);

  return useObjectStore
    .getState()
    .objects.filter((object) => object.visible && pending.has(object.objectId))
    .map((object) => object.objectId);
}

/** The request of export:slicer, or null when the plate cannot be exported */
function buildRequest(): Record<string, unknown> | null {
  const printer = usePrinterStore.getState().selectedPrinter;
  const material = useMaterialStore.getState().selectedMaterial;
  const filament = useFilamentStore.getState().selectedFilament;
  const all = useObjectStore.getState().objects;
  const visible = all.filter((object) => object.visible);

  if (!printer || !material || visible.length === 0) {
    return null;
  }

  const recommendations = useRecommendationStore.getState().recommendations;
  const objects = [];
  // Lot 190 (Q16 A, Q7 A): the slots the printer accepts; an object of a
  // slot beyond takes the last one
  const engine = new RecommendationEngine();
  const slots = FilamentSlotService.slots()
    .slice(0, FilamentSlotService.limit())
    .map((slot) => ({
      material: slot.material,
      filament: slot.filament,
      color: slot.color,
      colorName: colorNameOf(slot),
      values: slot.material
        ? engine.filamentValues(printer, slot.material, slot.filament)
        : null,
    }));

  for (const object of visible) {
    const positions =
      GeometryRegistry.get(object.objectId)?.getAttribute("position")?.array;

    if (!(positions instanceof Float32Array)) {
      return null;
    }

    const plan = SupportZoneService.planOf(object.objectId);

    objects.push({
      objectId: object.objectId,
      name: nameOf(object.objectId),
      transform: object.transform,
      positions,
      recommendation: recommendations[object.objectId] ?? null,
      ...(slots.length > 1
        ? {
            filamentSlot: usedSlot(object.filamentSlot, slots.length),
            ...(object.parts
              ? {
                  parts: object.parts.map((part) => ({
                    ...part,
                    filamentSlot: usedSlot(part.filamentSlot, slots.length),
                  })),
                }
              : {}),
            // Lot 191 (Q22 A): the painted colors, in the slots exported
            ...(object.paint ? exportPaint(object.paint, slots.length) : {}),
          }
        : {}),
      // Lot 182 (decision 187, Q7 A): the zones of support decide
      ...(plan
        ? {
            supports: {
              enabled: plan.enabled,
              zones: plan.kept.map((zone) => zone.triangles),
              blocked: plan.left.map((zone) => zone.triangles),
              onPart: plan.onPart,
            },
          }
        : {}),
    });
  }

  const { projectName } = useProjectStore.getState();

  return {
    slicer: shownSlicer(),
    name: projectName || objects[0].name,
    objects,
    hiddenCount: all.length - visible.length,
    printer,
    material,
    filament,
    ...(slots.length > 1 ? { filamentSlots: slots } : {}),
  };
}

/**
 * The painted triangles of an object for the export (lot 191): a state
 * of a slot that is not exported is read as slot 1 (usedSlot, as the slot
 * of an object); nothing when no triangle is left painted
 */
function exportPaint(
  paint: ObjectPaint,
  slotCount: number,
): { paint?: { triangles: number[]; codes: string[] } } {
  const kept = paintWithinSlots(paint, slotCount);

  return kept ? { paint: kept } : {};
}

async function invoke(
  channel: string,
  payload: unknown,
): Promise<z.infer<typeof ResponseSchema> | null> {
  const bridge = getBridge();

  if (!bridge) {
    return null;
  }

  try {
    const response = ResponseSchema.safeParse(
      await bridge.invoke(channel, payload),
    );

    return response.success ? response.data : null;
  } catch (error) {
    console.error(`${channel} failed.`, error);
    return null;
  }
}

function failureCode(data: Record<string, unknown>): string {
  const code = typeof data.code === "string" ? data.code : "";

  return /^EXP_00[156]$/.test(code) ? code : "EXP_006";
}

async function runCheck(): Promise<void> {
  checkTimer = null;

  const store = useExportStore.getState();

  if (!store.open || store.step === "exporting" || store.step === "done") {
    return;
  }

  if (waitingObjectIds().length > 0) {
    store.set({ step: "waiting" });
    return;
  }

  const request = buildRequest();

  if (!request) {
    store.set({ step: "waiting" });
    return;
  }

  const run = (checkRun += 1);

  store.set({ step: "checking" });

  const response = await invoke("export:slicer", {
    action: "check",
    request,
    projectToken: useProjectStore.getState().token,
  });

  // A newer check, or the window closed
  if (run !== checkRun || !useExportStore.getState().open) {
    return;
  }

  if (!response?.success) {
    useExportStore.getState().set({
      step: "failed",
      failure: failureCode(response?.data ?? {}),
    });
    return;
  }

  const check = CheckSchema.safeParse(response.data.check);

  if (!check.success) {
    console.error("Export check refused by the window.", check.error.issues);
    useExportStore.getState().set({ step: "failed", failure: "EXP_006" });
    return;
  }

  useExportStore.getState().set({
    step: "ready",
    check: check.data as never,
    failure: null,
  });
}

function scheduleCheck(): void {
  if (checkTimer) {
    clearTimeout(checkTimer);
  }

  checkTimer = setTimeout(() => void runCheck(), CHECK_DELAY_MS);
}

/** Checks again after each change of the plate while the window is open */
function watch(): () => void {
  const unsubscribes = [
    useObjectStore.subscribe((state, before) => {
      if (state.objects !== before.objects) scheduleCheck();
    }),
    useRecommendationStore.subscribe((state, before) => {
      if (state.recommendations !== before.recommendations) scheduleCheck();
    }),
    useAnalysisTaskStore.subscribe((state, before) => {
      if (state.pendingObjectIds !== before.pendingObjectIds) scheduleCheck();
    }),
    usePrinterStore.subscribe((state, before) => {
      if (state.selectedPrinter !== before.selectedPrinter) scheduleCheck();
    }),
    useMaterialStore.subscribe((state, before) => {
      if (state.selectedMaterial !== before.selectedMaterial) scheduleCheck();
    }),
    useFilamentStore.subscribe((state, before) => {
      if (state.selectedFilament !== before.selectedFilament) scheduleCheck();
    }),
    useFilamentSlotStore.subscribe((state, before) => {
      if (state.slots !== before.slots) scheduleCheck();
    }),
  ];

  return () => {
    for (const unsubscribe of unsubscribes) unsubscribe();
  };
}

/** Saves export as a whole: the last slicer and the profiles of Cura */
async function saveExportPreferences(): Promise<void> {
  const { lastSlicer, curaProfiles } = useExportStore.getState();

  await invoke("settings:update", { export: { lastSlicer, curaProfiles } });
}

async function saveLastSlicer(slicer: TargetSlicer): Promise<void> {
  useExportStore.getState().set({ lastSlicer: slicer });
  await saveExportPreferences();
}

/**
 * The stable profile of Cura of a report (lot 181, Q22 A): new, unchanged
 * or changed since the last export of the same profile; the record of the
 * profile becomes the first one (50 at most)
 */
export function profileStatusOf(
  records: CuraProfileRecord[],
  name: string,
  fingerprint: string,
): { status: ProfileStatus; records: CuraProfileRecord[] } {
  const known = records.find((record) => record.name === name);
  const status: ProfileStatus = !known
    ? "new"
    : known.fingerprint === fingerprint
      ? "unchanged"
      : "changed";

  return {
    status,
    records: [
      { name, fingerprint },
      ...records.filter((record) => record.name !== name),
    ].slice(0, MAX_CURA_PROFILES),
  };
}

export const SlicerExportService = {
  /**
   * The function that marks the project modified (ProjectService), given
   * at start (no dependency of this service on the project service)
   */
  setMarkChanged(callback: () => void): void {
    markChanged = callback;
  },

  /** Reads export.lastSlicer; a project without a slicer starts with it */
  async load(): Promise<void> {
    const bridge = getBridge();

    if (!bridge) {
      return;
    }

    try {
      const result = SettingsSchema.safeParse(await bridge.invoke("settings:get"));

      if (!result.success) {
        return;
      }

      const { lastSlicer, curaProfiles } = result.data.data.settings.export;
      const store = useExportStore.getState();

      store.set({
        lastSlicer,
        curaProfiles,
        targetSlicer:
          store.targetSlicer === null &&
          useProjectStore.getState().token === null
            ? lastSlicer
            : store.targetSlicer,
      });
    } catch (error) {
      console.error("settings:get failed.", error);
    }
  },

  /** The target slicer of a project opened, or of a new project (null: last) */
  setProjectSlicer(slicer: TargetSlicer | null | "last"): void {
    const store = useExportStore.getState();

    store.set({ targetSlicer: slicer === "last" ? store.lastSlicer : slicer });
  },

  /** File > Export To Slicer (Ctrl+E), the Export button */
  openWindow(names: NameOf): void {
    if (!canExport() || useExportStore.getState().open) {
      return;
    }

    nameOf = names;
    useExportStore.getState().set({
      open: true,
      step: "waiting",
      check: null,
      report: null,
      exportId: null,
      failure: null,
    });

    stopWatching?.();
    stopWatching = watch();
    void runCheck();
  },

  /** The names of the Object Panel changed while the window is open */
  setNames(names: NameOf): void {
    nameOf = names;
  },

  /** The names of the colors of the slots, in the language shown (lot 190) */
  setColorNames(names: ColorNameOf): void {
    colorNameOf = names;
  },

  closeWindow(): void {
    stopWatching?.();
    stopWatching = null;
    checkRun += 1;

    if (checkTimer) {
      clearTimeout(checkTimer);
      checkTimer = null;
    }

    useExportStore.getState().set({ open: false });
  },

  /** The target slicer chosen in the window: project modified, last slicer */
  async chooseSlicer(slicer: TargetSlicer): Promise<void> {
    const store = useExportStore.getState();

    if (!EXPORTED_SLICERS.includes(slicer) || store.step === "exporting") {
      return;
    }

    if (store.targetSlicer !== slicer) {
      store.set({ targetSlicer: slicer });
      markChanged();
    }

    if (store.step === "done") {
      store.set({ step: "waiting", report: null, exportId: null });
    }

    void runCheck();
    await saveLastSlicer(slicer);
  },

  /** Export…: the Save dialog, the files written, the report */
  async exportPlate(dialog: ExportDialogTexts): Promise<void> {
    const store = useExportStore.getState();

    if (store.step !== "ready" || (store.check?.errors.length ?? 0) > 0) {
      return;
    }

    const request = buildRequest();

    if (!request) {
      return;
    }

    store.set({ step: "exporting" });

    const response = await invoke("export:slicer", {
      action: "export",
      request,
      projectToken: useProjectStore.getState().token,
      dialog,
    });

    if (!useExportStore.getState().open) {
      return;
    }

    if (!response?.success) {
      useExportStore.getState().set({
        step: "failed",
        failure: failureCode(response?.data ?? {}),
      });
      return;
    }

    const data = response.data;

    if (data.cancelled === true) {
      useExportStore.getState().set({ step: "ready" });
      return;
    }

    if (data.blocked === true) {
      const errors = z.array(IssueSchema).safeParse(data.errors);
      const check = useExportStore.getState().check;

      useExportStore.getState().set({
        step: "ready",
        check: check
          ? { ...check, errors: errors.success ? (errors.data as never) : [] }
          : null,
      });
      return;
    }

    const report = ReportSchema.safeParse(data.report);

    if (!report.success || typeof data.exportId !== "string") {
      console.error("Export report refused by the window.", data);
      useExportStore.getState().set({ step: "failed", failure: "EXP_006" });
      return;
    }

    const slicer = report.data.slicer;

    // An export to a slicer is the choice of that slicer for the project
    if (useExportStore.getState().targetSlicer !== slicer) {
      useExportStore.getState().set({ targetSlicer: slicer });
      markChanged();
    }

    // Lot 181 (Q22 A): the stable profile of Cura, new or changed
    const { presetName, profileFingerprint } = report.data;
    let profileStatus: ProfileStatus | null = null;
    let profilesChanged = false;

    if (slicer === "cura" && presetName && profileFingerprint) {
      const result = profileStatusOf(
        useExportStore.getState().curaProfiles,
        presetName,
        profileFingerprint,
      );

      profileStatus = result.status;
      profilesChanged = true;
      useExportStore.getState().set({ curaProfiles: result.records });
    }

    useExportStore.getState().set({
      step: "done",
      report: report.data as never,
      exportId: data.exportId,
      profileStatus,
    });

    if (useExportStore.getState().lastSlicer !== slicer) {
      await saveLastSlicer(slicer);
    } else if (profilesChanged) {
      await saveExportPreferences();
    }
  },

  /** Back from the report or from a failure to the settings of the plate */
  back(): void {
    useExportStore.getState().set({
      step: "waiting",
      report: null,
      exportId: null,
      failure: null,
    });
    void runCheck();
  },

  /** "Show in folder": the 3MF in the folder window of Windows */
  async showInFolder(): Promise<void> {
    const exportId = useExportStore.getState().exportId;

    if (exportId) {
      await invoke("export:showInFolder", { exportId });
    }
  },
};

export default SlicerExportService;
