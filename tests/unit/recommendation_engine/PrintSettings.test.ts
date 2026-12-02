/**
 * SlicyWeb
 * Print Settings Tests
 *
 * Phase 15, lot 123 (ADR-041; decision 135 of Noam, answers to lot 122,
 * Q4 to Q19 A and the addition to Q9): preset chosen by the user, values
 * changed (Custom), limits, warnings VASE_MODE_MANUAL,
 * NOZZLE_OUT_OF_RANGE and BED_OUT_OF_RANGE; the proposals of the
 * optimization of time and material (cube of 20 mm of LOT122-QUESTIONS.md,
 * part 2), with the printers, materials, filaments and presets shipped in
 * data/.
 *
 * Based on:
 * - RECOMMENDATION_RULES.md 1.3.0 (Values Of The User)
 * - AI_ENGINE_SPEC.md 1.2.0 (Rules Of Version 1.2.0)
 * - DATA_SCHEMA.md 3.22.0 (Print Settings Rules)
 * - TEST_PLAN.md 2.5.0 (Print Settings Tests, Print Time Optimization Test)
 */

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { CostCalculator } from "../../../src/cost_engine/CostCalculator";
import { MaterialEstimator } from "../../../src/cost_engine/MaterialEstimator";
import {
  proposePrintSettings,
  type OptimizerInput,
} from "../../../src/optimization_engine/PrintSettingsOptimizer";
import { PresetLoader } from "../../../src/preset_engine/PresetLoader";
import {
  RecommendationEngine,
  type RecommendationInput,
} from "../../../src/recommendation_engine/RecommendationEngine";
import {
  boundedNumber,
  changedFields,
  isAllowedValue,
  userValueLimits,
  withUserValue,
  withoutMaterialValues,
} from "../../../src/recommendation_engine/UserValues";
import { RecommendationSchema } from "../../../src/schemas/RecommendationSchema";
import {
  PrintSettingsSchema,
  defaultPrintSettings,
} from "../../../src/schemas/PrintSettingsSchema";
import type { Analysis } from "../../../src/types/Analysis";
import type { Classification } from "../../../src/types/Classification";
import type { Filament } from "../../../src/types/Filament";
import type { Material } from "../../../src/types/Material";
import type { Printer } from "../../../src/types/Printer";
import type { PrintSettings } from "../../../src/types/PrintSettings";
import type { Recommendation } from "../../../src/types/Recommendation";

const DATA = path.resolve(__dirname, "../../../data");

function data<T>(folder: string, id: string): T {
  return (
    JSON.parse(
      fs.readFileSync(path.join(DATA, folder, `${id}.json`), "utf8"),
    ) as { data: T }
  ).data;
}

const printer = (id: string) => data<Printer>("printers", id);
const material = (id: string) => data<Material>("materials", id);
const filament = (id: string) => data<Filament>("filaments", id);

const loader = new PresetLoader();
loader.loadPresets([{ folder: path.join(DATA, "presets"), source: "Official" }]);
const PRESETS = loader.getPresets();

function classification(
  category: Classification["category"],
  confidenceScore = 0,
): Classification {
  return {
    category,
    subcategory: "",
    confidenceScore,
    detectedFeatures: [],
    detectedTags: [],
    classificationVersion: "1.2.2",
    source: "automatic",
  };
}

/** Analysis of a cube of 20 mm (unknown: Balanced) */
function analysis(change: Partial<Analysis> = {}): Analysis {
  return {
    analysisId: "analysis-1",
    objectId: "object-1",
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
    classification: classification("unknown"),
    ...change,
  };
}

function input(change: Partial<RecommendationInput> = {}): RecommendationInput {
  return {
    analysis: analysis(),
    meshClosed: true,
    printer: printer("prusa_mk4s"),
    printerIsUser: false,
    material: material("pla"),
    filament: filament("prusament_pla"),
    filamentIsUser: false,
    presets: PRESETS,
    ...change,
  };
}

const engine = new RecommendationEngine();

function generate(
  printSettings: PrintSettings | null,
  change: Partial<RecommendationInput> = {},
): Recommendation {
  return engine.generateRecommendation(input({ ...change, printSettings }));
}

const codes = (recommendation: Recommendation) =>
  recommendation.warnings.map((warning) => warning.code);

describe("Preset chosen by the user (Q4, Q5 A)", () => {
  it("Automatic (null) gives the preset of the type, as in Phase 10", () => {
    const result = generate(defaultPrintSettings());

    expect(result.preset.category).toBe("balanced");
    expect(codes(result)).toContain("CLASSIFICATION_UNCERTAIN");
  });

  it("a chosen preset is used, without the warnings of the automatic choice", () => {
    const result = generate({ preset: "draft", values: {} });

    expect(result.preset.category).toBe("draft");
    expect(result.recommendedProfile.quality.layerHeight).toBe(0.28);
    expect(codes(result)).not.toContain("CLASSIFICATION_UNCERTAIN");
    expect(RecommendationSchema.safeParse(result).success).toBe(true);
  });

  it("a chosen preset not loaded: the automatic preset with EXPECTED_PRESET_UNAVAILABLE", () => {
    const result = generate(
      { preset: "draft", values: {} },
      { presets: PRESETS.filter((preset) => preset.category !== "draft") },
    );

    expect(result.preset.category).toBe("balanced");
    expect(codes(result)).toContain("EXPECTED_PRESET_UNAVAILABLE");
  });

  it("Vase chosen for an object that is not a vase: VASE_MODE_MANUAL (medium), vase mode", () => {
    const result = generate({ preset: "vase", values: {} });

    expect(result.recommendedProfile.vaseMode).toBe(true);
    expect(
      result.warnings.find((warning) => warning.code === "VASE_MODE_MANUAL")
        ?.severity,
    ).toBe("medium");

    const vase = generate(
      { preset: "vase", values: {} },
      { analysis: analysis({ classification: classification("vase", 75) }) },
    );
    expect(codes(vase)).not.toContain("VASE_MODE_MANUAL");
  });
});

describe("Values of the user, Custom preset (Q7 to Q10 A)", () => {
  it("a value changed: used, the preset becomes Custom with the settings of its base", () => {
    const result = generate({
      preset: null,
      values: { infillDensity: 40, quality: { wallCount: 5 } },
    });

    expect(result.preset.category).toBe("custom");
    expect(result.recommendedProfile.preset.category).toBe("custom");
    expect(result.preset.settings.layerHeight).toBe(0.2);
    expect(result.recommendedProfile.infillDensity).toBe(40);
    expect(result.recommendedProfile.quality.wallCount).toBe(5);
    // The confidence does not change (Q10 A)
    expect(result.confidenceScore).toBe(generate(null).confidenceScore);
    expect(RecommendationSchema.safeParse(result).success).toBe(true);
  });

  it("limits of the printer: layer at most 75 % of the nozzle, speeds at most maxPrintSpeed (Q9 A)", () => {
    // Prusa MK4S: nozzle 0.4 (0.30, then 0.28)
    const result = generate({
      preset: null,
      values: { quality: { layerHeight: 0.28 }, speed: { infill: 5000, travel: 5000 } },
    });
    const limits = userValueLimits(printer("prusa_mk4s"), "PLA");

    expect(result.recommendedProfile.quality.layerHeight).toBe(0.28);
    expect(result.recommendedProfile.speed.infill).toBe(limits.printSpeed);
    expect(result.recommendedProfile.speed.travel).toBe(limits.travelSpeed);
  });

  it("TPU: the speeds typed at most 30 mm/s", () => {
    const result = generate(
      { preset: null, values: { speed: { outerWall: 80 } } },
      { material: material("tpu"), filament: null },
    );

    expect(result.recommendedProfile.speed.outerWall).toBe(30);
  });

  it("a temperature outside the range of the filament is kept, with a medium warning (addition of Noam to Q9)", () => {
    const range = filament("prusament_pla").temperature;
    const result = generate({
      preset: null,
      values: { temperature: { nozzle: (range.maxNozzle ?? 230) + 20 } },
    });

    expect(result.recommendedProfile.temperature.nozzle).toBe(
      (range.maxNozzle ?? 230) + 20,
    );
    expect(
      result.warnings.find((warning) => warning.code === "NOZZLE_OUT_OF_RANGE")
        ?.severity,
    ).toBe("medium");
    expect(codes(result)).not.toContain("BED_OUT_OF_RANGE");
  });

  it("a temperature above the maximum of the printer is lowered to it", () => {
    const mk4s = printer("prusa_mk4s");
    const result = generate({
      preset: null,
      values: { temperature: { bed: 500 } },
    });

    expect(result.recommendedProfile.temperature.bed).toBe(
      mk4s.thermal.maxBedTemp,
    );
    expect(codes(result)).toContain("BED_OUT_OF_RANGE");
  });

  it("supports enabled by the user use the type of the preset; disabled keep the warning of the overhang", () => {
    const overhang = analysis({
      overhangs: { detected: true, maxAngle: 70, percentage: 10 },
    });
    const off = generate(
      { preset: null, values: { supports: { enabled: false } } },
      { analysis: overhang },
    );

    expect(off.recommendedProfile.supports.enabled).toBe(false);
    expect(codes(off)).toContain("OVERHANG_HIGH");

    const on = generate({ preset: "draft", values: { supports: { enabled: true } } });
    expect(on.recommendedProfile.supports).toEqual({ enabled: true, type: "standard" });
  });
});

describe("Fields (RECOMMENDATION_RULES.md 1.3.0, Values Of The User)", () => {
  it("simple bounds when typed", () => {
    expect(boundedNumber("wallCount", 40)).toBe(10);
    expect(boundedNumber("wallCount", 2.6)).toBe(3);
    expect(boundedNumber("layerHeight", 0.01)).toBe(0.08);
    expect(boundedNumber("layerHeight", 0.237)).toBe(0.24);
    expect(boundedNumber("nozzleTemperature", 20)).toBe(150);
    expect(boundedNumber("retractionSpeed", 5)).toBe(10);
    expect(boundedNumber("outerWallSpeed", 0)).toBe(1);
    expect(boundedNumber("fanSpeed", Number.NaN)).toBeNull();
    expect(isAllowedValue("adhesion", "raft")).toBe(false);
    expect(isAllowedValue("infillPattern", "lightning")).toBe(true);
  });

  it("values written and removed; another material removes the temperatures, the fan and the retraction (Q11 A)", () => {
    let values = withUserValue({}, "nozzleTemperature", 215);
    values = withUserValue(values, "fanSpeed", 50);
    values = withUserValue(values, "wallCount", 4);
    values = withUserValue(values, "retractionDistance", 1);

    expect(changedFields(values)).toEqual([
      "wallCount",
      "nozzleTemperature",
      "fanSpeed",
      "retractionDistance",
    ]);
    expect(withoutMaterialValues(values)).toEqual({ quality: { wallCount: 4 } });
    expect(withUserValue(values, "wallCount", undefined).quality).toBeUndefined();
  });

  it("PrintSettingsSchema: strict, never custom, values in their bounds", () => {
    expect(PrintSettingsSchema.safeParse(defaultPrintSettings()).success).toBe(true);
    expect(
      PrintSettingsSchema.safeParse({ preset: "custom", values: {} }).success,
    ).toBe(false);
    expect(
      PrintSettingsSchema.safeParse({ preset: null, values: { infillDensity: 120 } })
        .success,
    ).toBe(false);
    expect(
      PrintSettingsSchema.safeParse({ preset: null, values: { other: 1 } }).success,
    ).toBe(false);
    expect(
      PrintSettingsSchema.safeParse({
        preset: "draft",
        values: { quality: { wallCount: 2 }, adhesion: "brim" },
      }).success,
    ).toBe(true);
  });
});

describe("Optimization of time and material (Q16 to Q19 A)", () => {
  const calculator = new CostCalculator();
  const materialEstimator = new MaterialEstimator();
  const faceAreas = { up: 400, down: 400, side: 1600 };

  function optimizerInput(
    printSettings: PrintSettings,
    change: Partial<RecommendationInput> = {},
  ): OptimizerInput {
    const base = input(change);
    const recommendation = engine.generateRecommendation({
      ...base,
      printSettings,
    });

    return {
      printSettings,
      recommendation,
      basePreset:
        printSettings.preset ??
        (recommendation.preset.category === "custom"
          ? "balanced"
          : (recommendation.preset.category as OptimizerInput["basePreset"])),
      category: base.analysis?.classification?.category ?? "unknown",
      family: base.material?.category ?? "PLA",
      presets: PRESETS.map((preset) => preset.category),
      layerLimit: userValueLimits(base.printer as Printer, base.material?.category ?? "PLA")
        .layerHeight,
      generate: (settings) => {
        try {
          return engine.generateRecommendation({ ...base, printSettings: settings });
        } catch {
          return null;
        }
      },
      estimate: (candidate) => {
        const profile = candidate.recommendedProfile;
        const estimation = calculator.estimateObject({
          objectId: "object-1",
          recommendationId: candidate.recommendationId,
          profile,
          volume: 8000,
          height: 20,
          faceAreas,
          nozzle: 0.4,
          filament: base.filament ?? null,
          pricePerKg: 25,
          powerW: null,
          pricePerKwh: null,
          digits: 2,
        });
        const volumes = materialEstimator.estimateVolumes({
          volume: 8000,
          faceAreas,
          nozzle: 0.4,
          layerHeight: profile.quality.layerHeight,
          wallCount: profile.quality.wallCount,
          topLayers: profile.quality.topLayers,
          bottomLayers: profile.quality.bottomLayers,
          infillDensity: profile.infillDensity,
        });

        return {
          printTime: estimation.estimation.printTime,
          plasticVolume: volumes.total,
          filamentWeight: estimation.cost.filamentWeight,
          totalCost: estimation.cost.totalCost,
        };
      },
    };
  }

  it("cube of 20 mm, Balanced: Draft first (about −47 % time, −31 % material), each gain at least 5 %", () => {
    const result = proposePrintSettings(optimizerInput(defaultPrintSettings()));

    expect(result).not.toBeNull();
    const proposals = result?.proposals ?? [];

    expect(result?.current.kind).toEqual({ type: "current" });
    expect(proposals.length).toBeGreaterThan(0);
    expect(proposals.length).toBeLessThanOrEqual(8);
    expect(proposals[0].kind).toEqual({ type: "preset", preset: "draft" });
    expect(proposals[0].timeReduction).toBeGreaterThanOrEqual(45);
    expect(proposals[0].timeReduction).toBeLessThanOrEqual(49);
    expect(proposals[0].materialReduction).toBeGreaterThanOrEqual(29);
    expect(proposals[0].materialReduction).toBeLessThanOrEqual(33);
    expect(proposals[0].surface).toBe("coarser");
    expect(proposals[0].strength).toBe("lower");

    for (const proposal of proposals) {
      expect(
        proposal.timeReduction >= 5 || proposal.materialReduction >= 5,
      ).toBe(true);
    }

    // Sorted by gain of time
    const times = proposals.map((proposal) => proposal.timeReduction);
    expect([...times].sort((a, b) => b - a)).toEqual(times);

    // Never Vase (not a vase) nor Flexible (not TPU)
    const presets = proposals.flatMap((proposal) =>
      proposal.kind.type === "preset" ? [proposal.kind.preset] : [],
    );
    expect(presets).not.toContain("vase");
    expect(presets).not.toContain("flexible");
    expect(presets).not.toContain("balanced");

    // The lightenings keep the current preset (Automatic)
    const wallLess = proposals.find((proposal) => proposal.kind.type === "wallLess");
    expect(wallLess?.printSettings).toEqual({
      preset: null,
      values: { quality: { wallCount: 2 } },
    });
  });

  it("a preset of strength (Functional): never fewer walls or less infill", () => {
    const result = proposePrintSettings(
      optimizerInput({ preset: "functional", values: {} }),
    );
    const current = result?.current.recommendation.recommendedProfile;

    for (const proposal of result?.proposals ?? []) {
      const profile = proposal.recommendation.recommendedProfile;
      expect(profile.quality.wallCount).toBeGreaterThanOrEqual(
        current?.quality.wallCount ?? 0,
      );
      expect(profile.infillDensity).toBeGreaterThanOrEqual(
        current?.infillDensity ?? 0,
      );
    }
  });

  it("Custom settings: the preset they start from is proposed again (values removed)", () => {
    const result = proposePrintSettings(
      optimizerInput({ preset: null, values: { infillDensity: 60 } }),
    );
    const balanced = result?.proposals.find(
      (proposal) =>
        proposal.kind.type === "preset" && proposal.kind.preset === "balanced",
    );

    expect(balanced?.printSettings).toEqual({ preset: "balanced", values: {} });
    expect(balanced?.materialReduction).toBeGreaterThanOrEqual(5);
  });

  it("no estimation: no result", () => {
    const optimizer = optimizerInput(defaultPrintSettings());

    expect(
      proposePrintSettings({ ...optimizer, estimate: () => null }),
    ).toBeNull();
  });
});
