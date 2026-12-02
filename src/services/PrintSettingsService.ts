/**
 * SlicyWeb
 * Print Settings Service Definition
 *
 * The print settings chosen by the user for each object (Phase 15, lot
 * 123; ADR-041; decision 135 of Noam, answers to lot 122, Q4 to Q25 A):
 * - choosePreset(): the preset of the Print Preset section (one object)
 *   or of the context menu (the selected objects): a preset, or null for
 *   Automatic; the values changed are removed (Q11 A);
 * - setValue(), resetValue(), resetValues(): the values of "Details"
 *   (the Custom preset; Q7 to Q9 A), each typed value kept in the simple
 *   bounds of its field;
 * - basePresetOf(): the preset the settings start from (the chosen one,
 *   or the one of the type of the object), "Custom (from …)";
 * - propose() and apply(): the optimization of time and material of one
 *   object (Q16 to Q25 A).
 *
 * Each change is one step of Undo / Redo (action PRINT_SETTINGS,
 * UNDO_REDO_SPEC.md 2.8.0; Q14 A) and makes the project modified (Q15 A).
 * The recommendation is generated again at once by RecommendationService
 * (it follows the print settings of the object).
 *
 * Domain: Service. Depends on the Recommendation Domain, the Optimization
 * Domain, the Cost Estimation service and State Management
 * (DOMAINS_DEPENDENCY_MATRIX.md 2.5.0).
 *
 * Based on:
 * - DATA_SCHEMA.md (3.22.0: Object Schema, Print Settings Rules,
 *   Optimization Result Rules)
 * - PRINT_PRESETS_SPEC.md 1.4.0, RECOMMENDATION_RULES.md 1.3.0,
 *   AI_ENGINE_SPEC.md 1.2.0
 * - UNDO_REDO_SPEC.md 2.8.0 (Print Settings)
 * - DECISIONS.md (ADR-041)
 */

import { DecisionEngine } from "../recommendation_engine/DecisionEngine";
import { RecommendationEngine } from "../recommendation_engine/RecommendationEngine";
import {
  boundedNumber,
  isAllowedValue,
  profileValueOf,
  userValueLimits,
  userValueOf,
  withUserValue,
  USER_VALUE_KINDS,
  type UserValue,
  type UserValueField,
} from "../recommendation_engine/UserValues";
import {
  LIGHTENING,
  proposePrintSettings,
  type OptimizerResult,
  type Proposal,
} from "../optimization_engine/PrintSettingsOptimizer";
import { useAnalysisStore } from "../state/analysisStore";
import {
  useHistoryStore,
  type ObjectState,
} from "../state/historyStore";
import { useObjectStore } from "../state/objectStore";
import { findUserPreset, usePresetStore } from "../state/presetStore";
import { usePrintSettingsMessageStore } from "../state/printSettingsMessageStore";
import { useRecommendationStore } from "../state/recommendationStore";
import type { Object3D } from "../types/Object3D";
import type { PresetCategory } from "../types/PrintPreset";
import type {
  ChosenPresetCategory,
  PrintSettings,
} from "../types/PrintSettings";

import { estimateWith } from "./CostEstimationService";
import {
  effectivePrintSettingsOf,
  recommendationInputOf,
} from "./RecommendationService";
import { TransformService } from "./TransformService";

const decisionEngine = new DecisionEngine();

/** What the Preset line shows (lot 126) */
export type PresetDescription =
  | { kind: "preset"; category: PresetCategory }
  | { kind: "user"; name: string }
  | { kind: "customFromUser"; name: string }
  | { kind: "customFrom"; category: ChosenPresetCategory | null };
const engine = new RecommendationEngine();

function objectsOf(objectIds: readonly string[]): Object3D[] {
  const wanted = new Set(objectIds);

  return useObjectStore
    .getState()
    .objects.filter((object) => wanted.has(object.objectId));
}

function same(a: PrintSettings, b: PrintSettings): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Writes new print settings, one history action; false when nothing changes */
function change(next: Record<string, PrintSettings>): boolean {
  if (TransformService.isGestureActive()) {
    return false;
  }

  const before: Record<string, ObjectState> = {};
  const after: Record<string, ObjectState> = {};

  for (const object of objectsOf(Object.keys(next))) {
    const settings = next[object.objectId];

    if (!same(object.printSettings, settings)) {
      before[object.objectId] = { printSettings: object.printSettings };
      after[object.objectId] = { printSettings: settings };
    }
  }

  if (Object.keys(after).length === 0) {
    return false;
  }

  useObjectStore.getState().updateObjectStates(after);
  useHistoryStore.getState().record({
    actionId: crypto.randomUUID(),
    type: "PRINT_SETTINGS",
    timestamp: new Date().toISOString(),
    before,
    after,
  });

  return true;
}

export const PrintSettingsService = {
  /**
   * Preset of these objects (Q4 to Q6 A): a preset, or null for
   * Automatic; the values changed are removed (Q11 A). One action.
   */
  choosePreset(
    objectIds: readonly string[],
    preset: ChosenPresetCategory | null,
  ): boolean {
    return change(
      Object.fromEntries(
        objectsOf(objectIds).map((object) => [
          object.objectId,
          { preset, values: {} },
        ]),
      ),
    );
  },

  /**
   * A preset of the user for these objects (lot 126, ADR-042; decision
   * 138, Q10 and Q11 A): a link to the preset (its id), its shipped
   * preset, the values changed on the objects removed. One action. When
   * the preset was made for another family of material, its temperatures,
   * fan and retraction are not used and a message says so (Q5 A).
   */
  chooseUserPreset(objectIds: readonly string[], presetId: string): boolean {
    const userPreset = findUserPreset(presetId);

    if (!userPreset) {
      return false;
    }

    const done = change(
      Object.fromEntries(
        objectsOf(objectIds).map((object) => [
          object.objectId,
          {
            preset: userPreset.basePreset,
            userPresetId: userPreset.id,
            values: {},
          },
        ]),
      ),
    );

    if (done) {
      const resolved = effectivePrintSettingsOf({
        preset: userPreset.basePreset,
        userPresetId: userPreset.id,
        values: {},
      });

      if (resolved.materialSkipped) {
        usePrintSettingsMessageStore.getState().show({
          kind: "presetMaterialSkipped",
          family: userPreset.family,
        });
      }
    }

    return done;
  },

  /**
   * What the Preset line shows for an object (lot 126, Q10 and Q19 A):
   * a shipped preset, a preset of the user, or Custom from one of them;
   * null without a recommendation.
   */
  describePreset(objectId: string): PresetDescription | null {
    const [object] = objectsOf([objectId]);
    const recommendation =
      useRecommendationStore.getState().recommendations[objectId];

    if (!object || !recommendation) {
      return null;
    }

    if (recommendation.preset.category !== "custom") {
      return { kind: "preset", category: recommendation.preset.category };
    }

    const { userPreset } = effectivePrintSettingsOf(object.printSettings);
    const ownValues = Object.keys(object.printSettings.values).length > 0;

    if (userPreset) {
      return ownValues
        ? { kind: "customFromUser", name: userPreset.name }
        : { kind: "user", name: userPreset.name };
    }

    return { kind: "customFrom", category: this.basePresetOf(objectId) };
  },

  /**
   * A value of "Details" (Q8 A): a number is kept in the simple bounds of
   * its field (Q9 A); a list value must be one of its choices. Nothing is
   * stored when the value is the one shown and was not changed before.
   */
  setValue(objectId: string, field: UserValueField, value: UserValue): boolean {
    const [object] = objectsOf([objectId]);

    if (!object) {
      return false;
    }

    let next: UserValue | null = value;

    if (typeof value === "number") {
      next = boundedNumber(field, value);
    }

    if (next === null || !isAllowedValue(field, next)) {
      return false;
    }

    const recommendation =
      useRecommendationStore.getState().recommendations[objectId];
    const changed = userValueOf(object.printSettings.values, field);

    if (
      changed === undefined &&
      recommendation &&
      profileValueOf(recommendation.recommendedProfile, field) === next
    ) {
      return false;
    }

    return change({
      [objectId]: {
        ...object.printSettings,
        values: withUserValue(object.printSettings.values, field, next),
      },
    });
  },

  /** ↺ of a value: the value of the recommendation again */
  resetValue(objectId: string, field: UserValueField): boolean {
    const [object] = objectsOf([objectId]);

    return object
      ? change({
          [objectId]: {
            ...object.printSettings,
            values: withUserValue(object.printSettings.values, field, undefined),
          },
        })
      : false;
  },

  /** "Back to the recommendation": every value of the object removed */
  resetValues(objectId: string): boolean {
    const [object] = objectsOf([objectId]);

    return object
      ? change({ [objectId]: { ...object.printSettings, values: {} } })
      : false;
  },

  /**
   * Preset the settings of the object start from: the one chosen, or the
   * one of the type of the object (Automatic); null without an analysis.
   */
  basePresetOf(objectId: string): ChosenPresetCategory | null {
    const [object] = objectsOf([objectId]);

    if (object?.printSettings.preset) {
      return object.printSettings.preset;
    }

    return automaticPresetOf(objectId);
  },

  /** Kind of a field (the interface: number field, list, yes or no) */
  kindOf(field: UserValueField) {
    return USER_VALUE_KINDS[field];
  },

  /**
   * The optimization can run for this object: its analysis and its
   * recommendation are up to date (Q21 A)
   */
  canOptimize(objectId: string | null): boolean {
    if (objectId === null) {
      return false;
    }

    const recommendation =
      useRecommendationStore.getState().recommendations[objectId];

    return (
      recommendation?.status === "generated" &&
      recommendationInputOf(objectId) !== null
    );
  },

  /** Proposals of time and material for one object (Q16 to Q19 A) */
  propose(objectId: string): OptimizerResult | null {
    const [object] = objectsOf([objectId]);
    const recommendation =
      useRecommendationStore.getState().recommendations[objectId];
    const input = recommendationInputOf(objectId);
    const base = this.basePresetOf(objectId);

    if (
      !object ||
      !recommendation ||
      recommendation.status !== "generated" ||
      !input ||
      !input.printer ||
      !input.material ||
      !input.analysis?.classification ||
      base === null
    ) {
      return null;
    }

    const limits = userValueLimits(input.printer, input.material.category);

    return proposePrintSettings({
      // Lot 126 (Q20 A): with the values of the preset of the user; a
      // proposal applied replaces the preset of the user
      printSettings: effectivePrintSettingsOf(object.printSettings)
        .printSettings,
      recommendation,
      basePreset: base,
      category: input.analysis.classification.category,
      family: input.material.category,
      presets: input.presets.map((preset) => preset.category),
      layerLimit: limits.layerHeight,
      generate: (printSettings) => {
        try {
          return engine.generateRecommendation({ ...input, printSettings });
        } catch {
          return null;
        }
      },
      estimate: (candidate) => {
        const result = estimateWith(objectId, candidate);

        return result
          ? {
              printTime: result.estimation.estimation.printTime,
              plasticVolume: result.plasticVolume,
              filamentWeight: result.estimation.cost.filamentWeight,
              totalCost: result.estimation.cost.totalCost,
            }
          : null;
      },
    });
  },

  /**
   * Applies a proposal (Q22 A): its print settings become those of the
   * object, one action; a message gives its gains (Q25 A).
   */
  apply(objectId: string, proposal: Proposal): boolean {
    if (proposal.kind.type === "current") {
      return false;
    }

    const done = change({ [objectId]: proposal.printSettings });

    if (done) {
      usePrintSettingsMessageStore.getState().show({
        kind: "applied",
        objectId,
        proposal: proposal.kind,
        timeReduction: proposal.timeReduction,
        materialReduction: proposal.materialReduction,
      });
    }

    return done;
  },
};

/** Step of the proposal "Thicker layer" (mm), for its name in the window */
export const LAYER_STEP = LIGHTENING.LAYER_STEP;

/** Preset of the type of the object (Automatic), from its classification */
export function automaticPresetOf(
  objectId: string,
): ChosenPresetCategory | null {
  const classification =
    useAnalysisStore.getState().analysis[objectId]?.classification;

  if (!classification) {
    return null;
  }

  const selection = decisionEngine.selectPreset(
    classification,
    usePresetStore.getState().presets,
  );
  const category = selection?.preset.category;

  return category && category !== "custom" ? category : null;
}

export default PrintSettingsService;
