/**
 * SlicyWeb
 * Print Settings Optimizer
 *
 * Optimization of time and material of one object (Phase 15, lot 123;
 * ADR-041; decision 135 of Noam, answers to lot 122, Q16 to Q19 and Q24
 * A; AI_ENGINE_SPEC.md 1.2.0, Rules Of Version 1.2.0):
 * - proposals tried (Q17 A): each other shipped preset, and three
 *   lightenings of the current settings: layer + 0.04 mm (within the
 *   limit), one wall less (at least 2), infill − 5 points (at least 5 %);
 *   the speeds, the infill pattern, the supports and the adhesion are
 *   never proposed (not measured by the estimation, no data of flow);
 * - each proposal goes through all the rules of the recommendation and
 *   the estimation (given by the caller: generate and estimate);
 * - reliability (Q18 A): never shown when it adds a warning high or
 *   critical that the current settings do not have, when the preset of
 *   the object is a preset of strength (Functional, Structural,
 *   Engineering) and it lowers the walls or the infill, or when it is
 *   Vase for an object that is not a vase, or Flexible without a TPU;
 * - list (Q19 A): the proposals that gain at least 5 % of time or of
 *   material, sorted by gain of time (equal: the finer layer first), 8 at
 *   most.
 *
 * Pure: no state, no Electron (KI-024), no dependency on the
 * Recommendation Domain (DOMAINS_DEPENDENCY_MATRIX.md, Optimization
 * Domain): the recommendation and the estimation are given as functions.
 *
 * Domain: Optimization.
 *
 * Based on:
 * - AI_ENGINE_SPEC.md 1.2.0 (Rules Of Version 1.2.0)
 * - DATA_SCHEMA.md 3.22.0 (Optimization Result Rules)
 * - DECISIONS.md (ADR-041)
 */

import type { ClassificationCategory } from "../types/Classification";
import type { PresetCategory } from "../types/PrintPreset";
import type {
  ChosenPresetCategory,
  PrintSettingValues,
  PrintSettings,
} from "../types/PrintSettings";
import type { Recommendation } from "../types/Recommendation";
import type { WarningSeverity } from "../types/Warning";

/** What a proposal changes (the name shown) */
export type ProposalKind =
  | { type: "current" }
  | { type: "preset"; preset: ChosenPresetCategory }
  | { type: "layerUp" }
  | { type: "wallLess" }
  | { type: "infillLess" };

/** Estimated figures of a set of settings */
export interface ProposalFigures {
  /** Seconds */
  printTime: number;

  /** Volume of plastic, mm³ (the gain of material; known without a filament) */
  plasticVolume: number;

  /** Grams, null without a filament */
  filamentWeight: number | null;

  /** Total cost, null when no price is known */
  totalCost: number | null;
}

export type SurfaceChange = "same" | "finer" | "coarser";

export type StrengthChange = "same" | "higher" | "lower";

export interface Proposal {
  kind: ProposalKind;

  /** Print settings of the object when the proposal is applied */
  printSettings: PrintSettings;

  recommendation: Recommendation;

  figures: ProposalFigures;

  /** Gains against the current settings, %, rounded (0 for the current) */
  timeReduction: number;
  materialReduction: number;

  /** null when a cost is not known */
  costReduction: number | null;

  /** By the layer height */
  surface: SurfaceChange;

  /** By the walls and the infill */
  strength: StrengthChange;
}

export interface OptimizerInput {
  /** Settings of the object now, and its recommendation (up to date) */
  printSettings: PrintSettings;
  recommendation: Recommendation;

  /** Preset the current settings start from (also for Custom) */
  basePreset: ChosenPresetCategory;

  /** Category of the object (Vase allowed only for a vase) */
  category: ClassificationCategory;

  /** Family of the material (Flexible allowed only for TPU) */
  family: string;

  /** Presets that can be proposed (loaded) */
  presets: readonly PresetCategory[];

  /** Highest layer height for the printer (0.28 mm and 75 % of the nozzle) */
  layerLimit: number;

  /** Recommendation with these settings, null when it fails */
  generate: (printSettings: PrintSettings) => Recommendation | null;

  /** Estimation of a recommendation, null when it cannot be made */
  estimate: (recommendation: Recommendation) => ProposalFigures | null;
}

export interface OptimizerResult {
  current: Proposal;

  /** At most MAX_PROPOSALS, best first */
  proposals: Proposal[];
}

/** Lowest gain shown, % (Q19 A) */
export const MIN_GAIN = 5;

/** Proposals shown at most (Q19 A) */
export const MAX_PROPOSALS = 8;

/** Lightenings (Q17 A) */
export const LIGHTENING = {
  LAYER_STEP: 0.04,
  MIN_WALLS: 2,
  INFILL_STEP: 5,
  MIN_INFILL: 5,
} as const;

/** Presets of strength (Q18 A) */
export const STRENGTH_PRESETS: readonly PresetCategory[] = [
  "functional",
  "structural",
  "engineering",
];

const SEVERITY_RANK: Readonly<Record<WarningSeverity, number>> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
  info: 4,
};

function hundredths(value: number): number {
  return Math.round(value * 100) / 100;
}

function gain(before: number, after: number): number {
  return before > 0 ? ((before - after) / before) * 100 : 0;
}

/** A warning high or critical that the current recommendation has not */
function addsSevereWarning(
  current: Recommendation,
  next: Recommendation,
): boolean {
  return next.warnings.some((warning) => {
    if (SEVERITY_RANK[warning.severity] > SEVERITY_RANK.high) {
      return false;
    }

    const before = current.warnings.find((item) => item.code === warning.code);

    return (
      !before ||
      SEVERITY_RANK[warning.severity] < SEVERITY_RANK[before.severity]
    );
  });
}

function withQuality(
  values: PrintSettingValues,
  quality: NonNullable<PrintSettingValues["quality"]>,
): PrintSettingValues {
  return { ...values, quality: { ...values.quality, ...quality } };
}

/** Settings tried (Q17 A), in a fixed order */
function candidates(input: OptimizerInput): {
  kind: ProposalKind;
  printSettings: PrintSettings;
}[] {
  const { printSettings, recommendation } = input;
  const profile = recommendation.recommendedProfile;
  const custom = Object.keys(printSettings.values).length > 0;
  const result: { kind: ProposalKind; printSettings: PrintSettings }[] = [];

  for (const preset of input.presets) {
    if (preset === "custom" || (preset === input.basePreset && !custom)) {
      continue;
    }

    if (preset === "vase" && input.category !== "vase") {
      continue;
    }

    if (preset === "flexible" && input.family !== "TPU") {
      continue;
    }

    result.push({
      kind: { type: "preset", preset },
      printSettings: { preset, values: {} },
    });
  }

  const layer = hundredths(profile.quality.layerHeight + LIGHTENING.LAYER_STEP);

  if (layer <= input.layerLimit + 1e-9) {
    result.push({
      kind: { type: "layerUp" },
      printSettings: {
        preset: printSettings.preset,
        values: withQuality(printSettings.values, { layerHeight: layer }),
      },
    });
  }

  const walls = profile.quality.wallCount - 1;

  if (walls >= LIGHTENING.MIN_WALLS) {
    result.push({
      kind: { type: "wallLess" },
      printSettings: {
        preset: printSettings.preset,
        values: withQuality(printSettings.values, { wallCount: walls }),
      },
    });
  }

  const infill = Math.round(profile.infillDensity) - LIGHTENING.INFILL_STEP;

  if (infill >= LIGHTENING.MIN_INFILL) {
    result.push({
      kind: { type: "infillLess" },
      printSettings: {
        preset: printSettings.preset,
        values: { ...printSettings.values, infillDensity: infill },
      },
    });
  }

  return result;
}

function compare(a: number, b: number): -1 | 0 | 1 {
  return a < b - 1e-9 ? -1 : a > b + 1e-9 ? 1 : 0;
}

/**
 * Proposals of time and material for one object; null when the current
 * settings cannot be estimated.
 */
export function proposePrintSettings(
  input: OptimizerInput,
): OptimizerResult | null {
  const currentFigures = input.estimate(input.recommendation);

  if (!currentFigures) {
    return null;
  }

  const currentProfile = input.recommendation.recommendedProfile;

  const proposal = (
    kind: ProposalKind,
    printSettings: PrintSettings,
    recommendation: Recommendation,
    figures: ProposalFigures,
  ): Proposal => {
    const profile = recommendation.recommendedProfile;
    const wallChange = compare(
      profile.quality.wallCount,
      currentProfile.quality.wallCount,
    );
    const infillChange = compare(
      profile.infillDensity,
      currentProfile.infillDensity,
    );
    const layerChange = compare(
      profile.quality.layerHeight,
      currentProfile.quality.layerHeight,
    );

    return {
      kind,
      printSettings,
      recommendation,
      figures,
      timeReduction: Math.round(
        gain(currentFigures.printTime, figures.printTime),
      ),
      materialReduction: Math.round(
        gain(currentFigures.plasticVolume, figures.plasticVolume),
      ),
      costReduction:
        currentFigures.totalCost !== null &&
        figures.totalCost !== null &&
        currentFigures.totalCost > 0
          ? Math.round(gain(currentFigures.totalCost, figures.totalCost))
          : null,
      surface:
        layerChange < 0 ? "finer" : layerChange > 0 ? "coarser" : "same",
      strength:
        wallChange < 0 || infillChange < 0
          ? "lower"
          : wallChange > 0 || infillChange > 0
            ? "higher"
            : "same",
    };
  };

  const current = proposal(
    { type: "current" },
    input.printSettings,
    input.recommendation,
    currentFigures,
  );

  const kept: { proposal: Proposal; order: number; time: number }[] = [];

  candidates(input).forEach((candidate, order) => {
    const recommendation = input.generate(candidate.printSettings);

    if (!recommendation) {
      return;
    }

    const profile = recommendation.recommendedProfile;

    // Reliability Rules (Q18 A)
    if (addsSevereWarning(input.recommendation, recommendation)) {
      return;
    }

    if (
      STRENGTH_PRESETS.includes(input.basePreset) &&
      (profile.quality.wallCount < currentProfile.quality.wallCount ||
        profile.infillDensity < currentProfile.infillDensity - 1e-9)
    ) {
      return;
    }

    const figures = input.estimate(recommendation);

    if (!figures) {
      return;
    }

    const time = gain(currentFigures.printTime, figures.printTime);
    const material = gain(currentFigures.plasticVolume, figures.plasticVolume);

    if (time < MIN_GAIN - 1e-9 && material < MIN_GAIN - 1e-9) {
      return;
    }

    kept.push({
      proposal: proposal(
        candidate.kind,
        candidate.printSettings,
        recommendation,
        figures,
      ),
      order,
      time,
    });
  });

  kept.sort(
    (a, b) =>
      b.time - a.time ||
      a.proposal.recommendation.recommendedProfile.quality.layerHeight -
        b.proposal.recommendation.recommendedProfile.quality.layerHeight ||
      a.order - b.order,
  );

  return {
    current,
    proposals: kept.slice(0, MAX_PROPOSALS).map((item) => item.proposal),
  };
}
