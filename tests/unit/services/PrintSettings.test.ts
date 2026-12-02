/**
 * SlicyWeb
 * Print Settings Service Tests
 *
 * Phase 15, lot 123 (ADR-041; decision 135 of Noam, answers to lot 122):
 * preset chosen for several objects (Q4 to Q6 A), values of "Details"
 * (Q8 A), undo and redo (PRINT_SETTINGS, Q14 A), another material removes
 * the temperatures, the fan and the retraction (Q11 A), duplicate keeps the
 * settings (Q13 A), the window Optimize Time And Material (Q16 to Q25 A).
 *
 * The engines are the real ones, with the printers, materials, filaments
 * and presets shipped in data/. The analyses are built in the tests.
 *
 * Based on:
 * - DATA_SCHEMA.md 3.22.0 (Print Settings Rules)
 * - UNDO_REDO_SPEC.md 2.8.0 (PRINT_SETTINGS)
 * - TEST_PLAN.md 2.5.0 (Print Settings Tests)
 */

import fs from "node:fs";
import path from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

import { ObjectDuplicator } from "../../../src/object_manager/ObjectDuplicator";
import { ObjectFactory } from "../../../src/object_manager/ObjectFactory";
import { PresetLoader } from "../../../src/preset_engine/PresetLoader";
import { RecommendationEngine } from "../../../src/recommendation_engine/RecommendationEngine";
import { PrintSettingsService } from "../../../src/services/PrintSettingsService";
import {
  createRecommendationService,
  type RecommendationServiceInstance,
} from "../../../src/services/RecommendationService";
import { TransformService } from "../../../src/services/TransformService";
import { useAnalysisStore } from "../../../src/state/analysisStore";
import { useAnalysisTaskStore } from "../../../src/state/analysisTaskStore";
import { useFilamentStore } from "../../../src/state/filamentStore";
import { useHistoryStore } from "../../../src/state/historyStore";
import { useMaterialStore } from "../../../src/state/materialStore";
import { useObjectStore } from "../../../src/state/objectStore";
import { usePresetStore } from "../../../src/state/presetStore";
import { usePrintSettingsMessageStore } from "../../../src/state/printSettingsMessageStore";
import { usePrinterStore } from "../../../src/state/printerStore";
import { useRecommendationStore } from "../../../src/state/recommendationStore";
import type { Analysis } from "../../../src/types/Analysis";
import type { Filament } from "../../../src/types/Filament";
import type { Material } from "../../../src/types/Material";
import type { Printer } from "../../../src/types/Printer";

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
const PLA_FILAMENT = data<Filament>("filaments", "prusament_pla");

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
let service: RecommendationServiceInstance;
let stop: () => void;

const objectOf = (objectId: string) =>
  useObjectStore
    .getState()
    .objects.find((object) => object.objectId === objectId)!;
const recommendationOf = (objectId: string) =>
  useRecommendationStore.getState().recommendations[objectId];

beforeEach(() => {
  stop?.();
  useObjectStore.getState().clearObjects();
  useAnalysisStore.getState().clearAnalysis();
  useRecommendationStore.getState().clearRecommendations();
  useHistoryStore.getState().clear();
  usePrintSettingsMessageStore.getState().clear();
  usePresetStore.setState({ presets: PRESETS });
  usePrinterStore.setState({
    selectedPrinter: data<Printer>("printers", "prusa_mk4s"),
    userPrinterIds: [],
  });
  useMaterialStore.setState({
    selectedMaterial: data<Material>("materials", "pla"),
  });
  useFilamentStore.setState({
    filaments: [PLA_FILAMENT],
    selectedFilament: PLA_FILAMENT,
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

describe("Preset chosen and values changed (Q4 to Q8 A)", () => {
  it("Automatic by default; a preset chosen for two objects: one action, recommendations generated again", () => {
    expect(objectOf("a").printSettings).toEqual({ preset: null, values: {} });
    expect(recommendationOf("a").preset.category).toBe("balanced");
    expect(PrintSettingsService.basePresetOf("a")).toBe("balanced");

    expect(PrintSettingsService.choosePreset(["a", "b"], "draft")).toBe(true);
    service.flush();

    expect(recommendationOf("a").preset.category).toBe("draft");
    expect(recommendationOf("b").preset.category).toBe("draft");
    expect(useHistoryStore.getState().undoStack.map((entry) => entry.type)).toEqual([
      "PRINT_SETTINGS",
    ]);
    // The same choice again changes nothing
    expect(PrintSettingsService.choosePreset(["a", "b"], "draft")).toBe(false);
  });

  it("a value changed: Custom; the value shown again changes nothing; ↺ and Back to the recommendation", () => {
    // Balanced: 3 walls
    expect(PrintSettingsService.setValue("a", "wallCount", 3)).toBe(false);
    expect(PrintSettingsService.setValue("a", "wallCount", 4)).toBe(true);
    expect(PrintSettingsService.setValue("a", "infillDensity", 250)).toBe(true);
    service.flush();

    expect(objectOf("a").printSettings.values).toEqual({
      quality: { wallCount: 4 },
      infillDensity: 100,
    });
    expect(recommendationOf("a").preset.category).toBe("custom");
    expect(recommendationOf("a").recommendedProfile.quality.wallCount).toBe(4);

    PrintSettingsService.resetValue("a", "infillDensity");
    expect(objectOf("a").printSettings.values).toEqual({ quality: { wallCount: 4 } });

    PrintSettingsService.resetValues("a");
    service.flush();
    expect(objectOf("a").printSettings.values).toEqual({});
    expect(recommendationOf("a").preset.category).toBe("balanced");
  });

  it("choosing a preset removes the values changed", () => {
    PrintSettingsService.setValue("a", "wallCount", 4);
    PrintSettingsService.choosePreset(["a"], "functional");

    expect(objectOf("a").printSettings).toEqual({ preset: "functional", values: {} });
  });

  it("a value not allowed is refused (raft, text)", () => {
    expect(PrintSettingsService.setValue("a", "adhesion", "raft")).toBe(false);
    expect(PrintSettingsService.setValue("a", "fanSpeed", Number.NaN)).toBe(false);
    expect(useHistoryStore.getState().undoStack).toHaveLength(0);
  });
});

describe("Undo and redo (PRINT_SETTINGS, Q14 A)", () => {
  it("undo gives the settings back and the recommendation is generated again", () => {
    PrintSettingsService.choosePreset(["a"], "draft");
    service.flush();
    PrintSettingsService.setValue("a", "wallCount", 3);
    service.flush();
    expect(recommendationOf("a").preset.category).toBe("custom");

    TransformService.undo();
    service.flush();
    expect(objectOf("a").printSettings).toEqual({ preset: "draft", values: {} });
    expect(recommendationOf("a").preset.category).toBe("draft");

    TransformService.undo();
    service.flush();
    expect(objectOf("a").printSettings).toEqual({ preset: null, values: {} });
    expect(recommendationOf("a").preset.category).toBe("balanced");

    TransformService.redo();
    service.flush();
    expect(objectOf("a").printSettings.preset).toBe("draft");
  });
});

describe("Another material (Q11 A)", () => {
  it("removes the temperatures, the fan and the retraction, keeps the rest, with a message; no history action", () => {
    PrintSettingsService.setValue("a", "nozzleTemperature", 220);
    PrintSettingsService.setValue("a", "fanSpeed", 50);
    PrintSettingsService.setValue("a", "wallCount", 4);
    service.flush();
    const actions = useHistoryStore.getState().undoStack.length;

    useMaterialStore.setState({
      selectedMaterial: data<Material>("materials", "petg"),
    });
    useFilamentStore.setState({ selectedFilament: null });
    service.flush();

    expect(objectOf("a").printSettings.values).toEqual({ quality: { wallCount: 4 } });
    expect(recommendationOf("a").materialId).toBe("petg");
    expect(useHistoryStore.getState().undoStack).toHaveLength(actions);
    expect(
      usePrintSettingsMessageStore.getState().messages.map((message) => message.kind),
    ).toEqual(["materialReset"]);
  });
});

describe("Duplicate (Q13 A)", () => {
  it("the copy keeps the print settings, as a separate copy", () => {
    PrintSettingsService.choosePreset(["a"], "high_quality");
    PrintSettingsService.setValue("a", "wallCount", 5);

    const copy = new ObjectDuplicator().duplicate(objectOf("a"));

    expect(copy.printSettings).toEqual({
      preset: "high_quality",
      values: { quality: { wallCount: 5 } },
    });
    expect(copy.printSettings.values).not.toBe(objectOf("a").printSettings.values);
  });
});

describe("Optimize Time And Material (Q16 to Q25 A)", () => {
  it("proposes for an object up to date, applies a proposal with a message; one action", () => {
    expect(PrintSettingsService.canOptimize("a")).toBe(true);

    const result = PrintSettingsService.propose("a")!;
    expect(result.current.figures.printTime).toBeGreaterThan(0);
    const draft = result.proposals.find(
      (proposal) => proposal.kind.type === "preset" && proposal.kind.preset === "draft",
    )!;
    expect(draft.timeReduction).toBeGreaterThanOrEqual(5);

    expect(PrintSettingsService.apply("a", draft)).toBe(true);
    service.flush();

    expect(objectOf("a").printSettings).toEqual({ preset: "draft", values: {} });
    expect(recommendationOf("a").preset.category).toBe("draft");
    const [message] = usePrintSettingsMessageStore.getState().messages;
    expect(message).toMatchObject({
      kind: "applied",
      objectId: "a",
      proposal: { type: "preset", preset: "draft" },
      timeReduction: draft.timeReduction,
    });
    expect(useHistoryStore.getState().undoStack).toHaveLength(1);
  });

  it("not possible while the recommendation is outdated", () => {
    useAnalysisStore.getState().markAnalysisOutdated("a");
    service.flush();

    expect(PrintSettingsService.canOptimize("a")).toBe(false);
    expect(PrintSettingsService.propose("a")).toBeNull();
  });
});
