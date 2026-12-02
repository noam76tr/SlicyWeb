/**
 * SlicyWeb
 * Preset Library Tests (window)
 *
 * Phase 15, lot 126 (Preset Library; ADR-042; decision 138 of Noam,
 * answers to lot 125, Q1 to Q24 A):
 * - the settings of a preset of the user: its shipped preset, its values,
 *   the values of the object over them; another family of material leaves
 *   the temperatures, the fan and the retraction out (Q5 A);
 * - the recommendation is named after the preset of the user, category
 *   custom (Q19 A);
 * - "Save as preset…": the preset is saved (preset:add) and the object
 *   uses it; the proposed name "Custom 1", "Custom 2"…; a name taken is
 *   refused (Q6, Q8 A);
 * - a preset applied to two objects is one action; undo (Q11 A);
 * - "Update": the objects that use it follow (link, Q10 and Q12 A);
 * - rename and delete: the objects keep the settings (Q13, Q14 A);
 * - Duplicate keeps the link (Q18 A); a proposal of the optimization
 *   replaces the preset of the user (Q20 A);
 * - a project opened: the copies of its presets (Q17 A).
 *
 * The bridge window.slicyWeb is replaced by the real channels of
 * PresetIPC, with the presets of the user in a folder of the test. The
 * engines are the real ones, with the profiles shipped in data/.
 *
 * Based on:
 * - DATA_SCHEMA.md 3.23.0 (User Preset Schema)
 * - PRINT_PRESETS_SPEC.md 1.5.0 (Preset Library)
 * - TEST_PLAN.md (lot 126)
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Handler = (
  event: unknown,
  requestId: string,
  payload?: unknown,
) => Promise<unknown>;

const handlers = new Map<string, Handler>();

vi.mock("electron", () => ({
  ipcMain: {
    handle: (channel: string, handler: Handler) =>
      handlers.set(channel, handler),
  },
}));

const { PresetIPC } = await import("../../../src/electron/ipc/PresetIPC");
const { ObjectDuplicator } = await import(
  "../../../src/object_manager/ObjectDuplicator"
);
const { ObjectFactory } = await import("../../../src/object_manager/ObjectFactory");
const { PresetLoader } = await import("../../../src/preset_engine/PresetLoader");
const { UserPresetManager } = await import(
  "../../../src/preset_engine/UserPresetManager"
);
const { RecommendationEngine } = await import(
  "../../../src/recommendation_engine/RecommendationEngine"
);
const { resolvePrintSettings } = await import(
  "../../../src/recommendation_engine/UserPresets"
);
const { PresetLibraryService } = await import(
  "../../../src/services/PresetLibraryService"
);
const { PrintSettingsService } = await import(
  "../../../src/services/PrintSettingsService"
);
const { collectContent, resolveProjectPresets } = await import(
  "../../../src/services/ProjectService"
);
const { createRecommendationService } = await import(
  "../../../src/services/RecommendationService"
);
const { TransformService } = await import("../../../src/services/TransformService");
const { useAnalysisStore } = await import("../../../src/state/analysisStore");
const { useAnalysisTaskStore } = await import("../../../src/state/analysisTaskStore");
const { useFilamentStore } = await import("../../../src/state/filamentStore");
const { useHistoryStore } = await import("../../../src/state/historyStore");
const { useMaterialStore } = await import("../../../src/state/materialStore");
const { useObjectStore } = await import("../../../src/state/objectStore");
const { usePresetStore } = await import("../../../src/state/presetStore");
const { usePrintSettingsMessageStore } = await import(
  "../../../src/state/printSettingsMessageStore"
);
const { usePrinterStore } = await import("../../../src/state/printerStore");
const { useRecommendationStore } = await import(
  "../../../src/state/recommendationStore"
);

import type { Analysis } from "../../../src/types/Analysis";
import type { Filament } from "../../../src/types/Filament";
import type { Material } from "../../../src/types/Material";
import type { Printer } from "../../../src/types/Printer";
import type { UserPreset } from "../../../src/types/UserPreset";

const DATA = path.resolve(__dirname, "../../../data");

function data<T>(folder: string, id: string): T {
  return (
    JSON.parse(
      fs.readFileSync(path.join(DATA, folder, `${id}.json`), "utf8"),
    ) as { data: T }
  ).data;
}

const loader = new PresetLoader();
loader.loadPresets([{ folder: path.join(DATA, "presets"), source: "Official" }]);
const PRESETS = loader.getPresets();
const PLA = data<Material>("materials", "pla");
const PETG = data<Material>("materials", "petg");

/** Analysis of a cube of 20 mm, unknown type (Balanced) */
function analysis(objectId: string): Analysis {
  return {
    analysisId: `analysis-${objectId}`,
    objectId,
    status: "generated",
    dimensions: { width: 20, depth: 20, height: 20 },
    geometry: { width: 20, depth: 20, height: 20, volume: 8000, surfaceArea: 2400 },
    mesh: { vertices: 8, triangles: 12 },
    stability: {
      contactArea: 400,
      heightRatio: 1,
      centerOfGravity: { x: 0, y: 0, z: 0 },
      riskScore: 0,
    },
    overhangs: { detected: false, maxAngle: 0, percentage: 0 },
    bridges: { detected: false, count: 0, longestBridge: 0 },
    thinWalls: { detected: false, minimumThickness: 20 },
    classification: {
      category: "unknown",
      subcategory: "",
      confidenceScore: 0,
      detectedFeatures: [],
      detectedTags: [],
      classificationVersion: "1.2.2",
      source: "automatic",
    },
  };
}

function addObject(objectId: string): void {
  useObjectStore
    .getState()
    .addObject(ObjectFactory.create(objectId, `${objectId}.stl`, "stl"));
  useAnalysisStore.getState().setAnalysis(analysis(objectId));
  useAnalysisTaskStore
    .getState()
    .setFaceAreas(objectId, { up: 400, down: 400, side: 1600 });
}

const engine = new RecommendationEngine();
let service: ReturnType<typeof createRecommendationService>;
let stop: () => void;
let folder: string;
let ids: number;

const objectOf = (objectId: string) =>
  useObjectStore
    .getState()
    .objects.find((object) => object.objectId === objectId)!;
const recommendationOf = (objectId: string) =>
  useRecommendationStore.getState().recommendations[objectId];

/** "Save as preset…" of an object, then the recommendations made again */
async function save(objectId: string, name: string): Promise<UserPreset> {
  const result = await PresetLibraryService.save(objectId, name);
  service.flush();

  if (!result.ok || !result.preset) {
    throw new Error(`not saved: ${JSON.stringify(result)}`);
  }

  return result.preset;
}

beforeEach(() => {
  folder = fs.mkdtempSync(path.join(os.tmpdir(), "slicyweb-library-"));
  ids = 0;
  handlers.clear();

  const manager = new UserPresetManager(undefined, () => `user_test_${++ids}`);
  manager.load(folder);
  new PresetIPC(loader, manager).register();
  vi.stubGlobal("window", {
    slicyWeb: {
      invoke: (channel: string, payload?: unknown) =>
        handlers.get(channel)!(null, "test", payload),
    },
  });

  stop?.();
  useObjectStore.getState().clearObjects();
  useAnalysisStore.getState().clearAnalysis();
  useRecommendationStore.getState().clearRecommendations();
  useHistoryStore.getState().clear();
  usePrintSettingsMessageStore.getState().clear();
  usePresetStore.setState({ presets: PRESETS, userPresets: [], projectPresets: [] });
  usePrinterStore.setState({
    selectedPrinter: data<Printer>("printers", "prusa_mk4s"),
    userPrinterIds: [],
  });
  useMaterialStore.setState({ selectedMaterial: PLA });
  useFilamentStore.setState({
    filaments: [],
    selectedFilament: null as Filament | null,
    userFilamentIds: [],
  });

  service = createRecommendationService({
    generate: (input) => engine.generateRecommendation(input),
    readPresets: () => Promise.resolve(null),
  });
  stop = service.start();
  addObject("a");
  addObject("b");
  service.flush();
});

afterEach(() => {
  vi.unstubAllGlobals();
  fs.rmSync(folder, { recursive: true, force: true });
});

describe("Settings of a preset of the user (Q5, Q10 A)", () => {
  const preset: UserPreset = {
    id: "user_p",
    name: "Mon PLA",
    basePreset: "draft",
    family: "PLA",
    values: {
      quality: { wallCount: 4 },
      infillDensity: 20,
      temperature: { nozzle: 215 },
      retraction: { distance: 1 },
    },
  };
  const find = (presetId: string) => (presetId === preset.id ? preset : undefined);

  it("the values of the object over those of the preset", () => {
    const resolved = resolvePrintSettings(
      { preset: "draft", userPresetId: "user_p", values: { infillDensity: 40 } },
      find,
      "PLA",
    );

    expect(resolved.printSettings).toEqual({
      preset: "draft",
      values: {
        quality: { wallCount: 4 },
        infillDensity: 40,
        temperature: { nozzle: 215 },
        retraction: { distance: 1 },
      },
    });
    expect(resolved.materialSkipped).toBe(false);
  });

  it("another family: no temperature, fan nor retraction of the preset", () => {
    const resolved = resolvePrintSettings(
      { preset: "draft", userPresetId: "user_p", values: {} },
      find,
      "PETG",
    );

    expect(resolved.printSettings.values).toEqual({
      quality: { wallCount: 4 },
      infillDensity: 20,
    });
    expect(resolved.materialSkipped).toBe(true);
  });

  it("a preset not found: the settings of the object as they are", () => {
    const resolved = resolvePrintSettings(
      { preset: "draft", userPresetId: "user_gone", values: { infillDensity: 40 } },
      find,
      "PLA",
    );

    expect(resolved.userPreset).toBeNull();
    expect(resolved.printSettings).toEqual({
      preset: "draft",
      values: { infillDensity: 40 },
    });
  });
});

describe("Save as preset, apply, update (Q4, Q8 to Q12, Q19 A)", () => {
  it("saves the settings of an object on Automatic: base Balanced, the object uses the preset", async () => {
    PrintSettingsService.setValue("a", "wallCount", 5);
    service.flush();

    const preset = await save("a", "  Mon PLA solide  ");

    expect(preset).toEqual({
      id: "user_test_1",
      name: "Mon PLA solide",
      basePreset: "balanced",
      family: "PLA",
      values: { quality: { wallCount: 5 } },
    });
    expect(fs.existsSync(path.join(folder, "user_test_1.json"))).toBe(true);
    expect(objectOf("a").printSettings).toEqual({
      preset: "balanced",
      userPresetId: "user_test_1",
      values: {},
    });
    expect(recommendationOf("a").preset).toMatchObject({
      category: "custom",
      name: "Mon PLA solide",
    });
    expect(recommendationOf("a").recommendedProfile.quality.wallCount).toBe(5);
    expect(PrintSettingsService.describePreset("a")).toEqual({
      kind: "user",
      name: "Mon PLA solide",
    });
  });

  it("proposes Custom 1, Custom 2…; refuses a name taken, empty or too long", async () => {
    const format = (number: number) => `Custom ${number}`;

    expect(PresetLibraryService.nextDefaultName(format)).toBe("Custom 1");
    await save("a", "custom 1");
    expect(PresetLibraryService.nextDefaultName(format)).toBe("Custom 2");

    expect(PresetLibraryService.nameError("CUSTOM 1")).toBe("taken");
    expect(PresetLibraryService.nameError("  ")).toBe("empty");
    expect(PresetLibraryService.nameError("x".repeat(51))).toBe("tooLong");
    expect(PresetLibraryService.nameError("Custom 1 ", "user_test_1")).toBeNull();

    const refused = await PresetLibraryService.save("b", "Custom 1");
    expect(refused).toEqual({ ok: false, error: "PRE_004" });
  });

  it("applies a preset to two objects: one action, undo", async () => {
    PrintSettingsService.choosePreset(["a"], "functional");
    service.flush();
    const preset = await save("a", "Fonctionnel+");
    const before = useHistoryStore.getState().undoStack.length;

    expect(PrintSettingsService.chooseUserPreset(["b"], preset.id)).toBe(true);
    service.flush();
    expect(useHistoryStore.getState().undoStack).toHaveLength(before + 1);
    expect(recommendationOf("b").preset.name).toBe("Fonctionnel+");

    TransformService.undo();
    service.flush();
    expect(objectOf("b").printSettings).toEqual({ preset: null, values: {} });
    expect(recommendationOf("b").preset.category).toBe("balanced");
  });

  it("a value changed over the preset: Custom (from the preset); Update changes every object", async () => {
    PrintSettingsService.setValue("a", "infillDensity", 25);
    service.flush();
    const preset = await save("a", "Rapide");
    PrintSettingsService.chooseUserPreset(["b"], preset.id);
    service.flush();

    PrintSettingsService.setValue("a", "wallCount", 6);
    service.flush();
    expect(PrintSettingsService.describePreset("a")).toEqual({
      kind: "customFromUser",
      name: "Rapide",
    });
    expect(PresetLibraryService.updateTargetOf("a")?.id).toBe(preset.id);
    expect(PresetLibraryService.usageCount(preset.id)).toBe(2);
    const actions = useHistoryStore.getState().undoStack.length;

    const result = await PresetLibraryService.update("a");
    service.flush();

    expect(result.ok).toBe(true);
    expect(objectOf("a").printSettings.values).toEqual({});
    expect(recommendationOf("b").recommendedProfile.quality.wallCount).toBe(6);
    expect(recommendationOf("b").recommendedProfile.infillDensity).toBe(25);
    // Not in Undo / Redo (Q11 A)
    expect(useHistoryStore.getState().undoStack).toHaveLength(actions);
  });

  it("a preset made for PLA on PETG: the rest applied, with a message (Q5 A)", async () => {
    PrintSettingsService.setValue("a", "nozzleTemperature", 215);
    PrintSettingsService.setValue("a", "wallCount", 4);
    service.flush();
    const preset = await save("a", "PLA chaud");

    useMaterialStore.setState({ selectedMaterial: PETG });
    service.flush();
    usePrintSettingsMessageStore.getState().clear();

    PrintSettingsService.chooseUserPreset(["b"], preset.id);
    service.flush();

    expect(usePrintSettingsMessageStore.getState().messages).toMatchObject([
      { kind: "presetMaterialSkipped", family: "PLA" },
    ]);
    expect(recommendationOf("b").recommendedProfile.quality.wallCount).toBe(4);
    expect(recommendationOf("b").recommendedProfile.temperature.nozzle).not.toBe(215);
  });
});

describe("Rename, delete, duplicate, optimization (Q13, Q14, Q18, Q20 A)", () => {
  it("rename: the recommendation takes the new name; delete: the objects keep the settings", async () => {
    PrintSettingsService.setValue("a", "wallCount", 5);
    service.flush();
    const preset = await save("a", "Ancien");

    expect((await PresetLibraryService.rename(preset.id, "Nouveau")).ok).toBe(true);
    service.flush();
    expect(recommendationOf("a").preset.name).toBe("Nouveau");

    expect((await PresetLibraryService.remove(preset.id)).ok).toBe(true);
    service.flush();
    expect(usePresetStore.getState().userPresets).toEqual([]);
    expect(objectOf("a").printSettings).toEqual({
      preset: "balanced",
      values: { quality: { wallCount: 5 } },
    });
    expect(recommendationOf("a").preset.name).toBe("Custom");
    expect(recommendationOf("a").recommendedProfile.quality.wallCount).toBe(5);
    expect(fs.readdirSync(folder)).toEqual([]);
  });

  it("Duplicate keeps the link", async () => {
    const preset = await save("a", "Lien");
    const copy = new ObjectDuplicator().duplicate(objectOf("a"));

    expect(copy.printSettings.userPresetId).toBe(preset.id);
  });

  it("a proposal of the optimization replaces the preset of the user", async () => {
    PrintSettingsService.setValue("a", "infillDensity", 40);
    service.flush();
    await save("a", "Dense");

    const result = PrintSettingsService.propose("a");
    const proposal = result?.proposals.find((item) => item.kind.type !== "current");

    expect(proposal).toBeDefined();
    expect(proposal!.printSettings.userPresetId).toBeUndefined();
    expect(PrintSettingsService.apply("a", proposal!)).toBe(true);
    expect(objectOf("a").printSettings.userPresetId).toBeUndefined();
  });
});

describe("Project (Q17 A)", () => {
  it("collects a copy of each preset used", async () => {
    const preset = await save("a", "Projet");

    expect(collectContent().userPresets).toEqual([preset]);
  });

  it("opened: the same preset here, another copy (changed), a copy missing here", () => {
    const mine: UserPreset = {
      id: "user_1",
      name: "Mien",
      basePreset: "draft",
      family: "PLA",
      values: {},
    };
    const renamed = { ...mine, name: "Ancien nom" };
    const changed = { ...mine, id: "user_2", values: { infillDensity: 30 } };
    const missing = { ...mine, id: "user_3" };

    const result = resolveProjectPresets(
      [renamed, changed, missing],
      [mine, { ...changed, values: {} }],
    );

    expect(result.changed).toEqual([changed]);
    expect(result.missing).toEqual([missing]);
    expect(result.projectPresets).toEqual([changed, missing]);
  });
});
