/**
 * SlicyWeb
 * Recommendation Engine Definition
 *
 * Generates the recommendation of one object, in the order of
 * RECOMMENDATION_RULES.md 1.1.2 (Inputs And Order):
 * 1. preset from the classification (Default Preset);
 * 2. profile initialized from the preset and the engine defaults;
 * 3. limits; 4. temperature and cooling; 5. retraction;
 * 6. supports and adhesion; 7. warnings; 8. confidence.
 *
 * Rules only, computed at once (no Web Worker, ADR-035 D11). The
 * result is checked with RecommendationSchema.
 *
 * Errors (ERROR_CODES_SPEC.md, Recommendation Errors), thrown as an
 * Error whose message starts with the code:
 * - REC_002 Insufficient Data: no printer or no material, no analysis or
 *   classification null, no Balanced preset, no fan value for the family,
 *   no temperature range known;
 * - REC_001 Recommendation Failed: recommendation refused by
 *   RecommendationSchema.
 *
 * Based on:
 * - AI_ENGINE_SPEC.md
 * - RECOMMENDATION_RULES.md 1.1.2
 * - PRINT_PRESETS_SPEC.md 1.3.0
 * - DATA_SCHEMA.md (Recommendation Schema 3.10.0)
 * - DECISIONS.md (ADR-035 D5 to D11)
 */

import { RecommendationSchema } from "../schemas/RecommendationSchema";
import type { Analysis } from "../types/Analysis";
import type { Filament } from "../types/Filament";
import type { Material } from "../types/Material";
import type { PrintPreset } from "../types/PrintPreset";
import type { Printer } from "../types/Printer";
import type { PrintSettings } from "../types/PrintSettings";
import type { FilamentValues, Recommendation } from "../types/Recommendation";

import { DecisionEngine, isWarpFamily } from "./DecisionEngine";
import { ValidationEngine } from "./ValidationEngine";
import {
  WarningEngine,
  recommendationWarning,
  type RecommendationWarning
} from "./WarningEngine";
import { RecommendationBuilder } from "./RecommendationBuilder";
import {
  applyUserValues,
  hasUserValues,
  userValueLimits,
} from "./UserValues";

/**
 * Inputs of a recommendation (RECOMMENDATION_RULES.md, Inputs And
 * Order).
 */
export interface RecommendationInput {
  /** The analysis of the object, up to date */
  analysis: Analysis | null;

  /** false when the mesh is not closed (ANA_002): incomplete analysis */
  meshClosed: boolean;

  /** Selected printer (required) */
  printer: Printer | null;

  /** true for a printer of the user (Local Custom) */
  printerIsUser: boolean;

  /** Selected material (required) */
  material: Material | null;

  /** Selected filament, null when none is selected */
  filament: Filament | null;

  /** true for a filament of the user (Local Custom) */
  filamentIsUser: boolean;

  /** Loaded presets (preset:getAll) */
  presets: PrintPreset[];

  /**
   * Print settings chosen by the user for the object (Phase 15, lot 123,
   * ADR-041): the preset chosen and the values changed; missing or null:
   * Automatic, no value changed.
   */
  printSettings?: PrintSettings | null;

  /**
   * Name of the preset of the user the object uses (Phase 15, lot 126,
   * ADR-042; decision 138, Q19 A): the preset of the recommendation is
   * then custom with this name, even without a value changed. The print
   * settings are already those of the preset (resolvePrintSettings).
   */
  userPresetName?: string | null;
}

/**
 * The Custom preset of a recommendation whose values were changed by the
 * user (DATA_SCHEMA.md 3.22.0, Print Settings Rules): category custom,
 * with the settings of the preset it starts from. Named "Custom", or the
 * name of the preset of the user the object uses (lot 126, ADR-042).
 */
export function customPresetOf(
  base: PrintPreset,
  name = "Custom",
): PrintPreset {
  return {
    name,
    category: "custom",
    description: base.description,
    settings: base.settings,
    confidenceScore: base.confidenceScore,
  };
}

function insufficientData(reason: string): Error {
  return new Error(`REC_002 Insufficient Data: ${reason}`);
}

export class RecommendationEngine {
  private readonly decisionEngine =
    new DecisionEngine();

  private readonly validationEngine =
    new ValidationEngine();

  private readonly warningEngine =
    new WarningEngine();

  private readonly recommendationBuilder =
    new RecommendationBuilder();

  /**
   * Values of the filament profile of one slot of the filaments (Phase 20,
   * lot 190, Q27 A, Q33 A): temperatures (at most those of the printer), cooling
   * and retraction of its material and filament, by the same rules as a
   * recommendation (steps 4 and 5). Null when a value is not known.
   */
  public filamentValues(
    printer: Printer,
    material: Material,
    filament: Filament | null,
  ): FilamentValues | null {
    const nozzle = this.decisionEngine.temperature("nozzle", material, filament);
    const bed = this.decisionEngine.temperature("bed", material, filament);
    const cooling = this.decisionEngine.cooling(material.category, filament);

    if (nozzle === null || bed === null || cooling === null) {
      return null;
    }

    const capped = (value: number, max: number | null): number =>
      max === null ? value : Math.min(value, max);

    return {
      temperature: {
        nozzle: capped(nozzle.value, printer.thermal.maxNozzleTemp),
        bed: capped(bed.value, printer.thermal.maxBedTemp),
      },
      cooling,
      retraction: this.decisionEngine.retraction(
        printer,
        material.category,
        filament,
      ).retraction,
    };
  }

  /**
   * Generates the recommendation of one object.
   * No preset is invented when none is available.
   */
  public generateRecommendation(
    input: RecommendationInput
  ): Recommendation {
    const { analysis, printer, material, filament } = input;

    if (printer === null || material === null) {
      throw insufficientData("select a printer and a material.");
    }

    if (analysis === null || analysis.classification === null) {
      throw insufficientData("the object is not analyzed or classified yet.");
    }

    const classification = analysis.classification;
    const family = material.category;
    const warpFamily = isWarpFamily(family);

    // 1. Preset: the one chosen by the user (Phase 15, ADR-041), or the
    // one of the type of the object
    const chosen = input.printSettings?.preset ?? null;
    const values = input.printSettings?.values ?? {};
    const presetSelection =
      chosen === null
        ? this.decisionEngine.selectPreset(classification, input.presets)
        : this.decisionEngine.selectChosenPreset(
            chosen,
            classification,
            input.presets,
          );

    if (!presetSelection) {
      throw insufficientData("no Balanced print preset available.");
    }

    const preset = presetSelection.preset;

    // 4. Temperature and cooling (computed before the limits of 3)
    const nozzle = this.decisionEngine.temperature("nozzle", material, filament);
    const bed = this.decisionEngine.temperature("bed", material, filament);

    if (nozzle === null || bed === null) {
      throw insufficientData("no temperature range is known.");
    }

    const cooling = this.decisionEngine.cooling(family, filament);

    if (cooling === null) {
      throw insufficientData(`no fan value for the family ${family}.`);
    }

    // 5. Retraction
    const retraction = this.decisionEngine.retraction(printer, family, filament);

    // 6. Supports and adhesion
    const supports = this.decisionEngine.supports(analysis, preset);

    // 8. Confidence
    const confidenceScore = this.decisionEngine.confidence({
      classification,
      analysis,
      meshClosed: input.meshClosed,
      filament,
      printerIsUser: input.printerIsUser,
      filamentIsUser: input.filamentIsUser,
    });

    // 2. Profile from the preset, then 3. limits
    const profile = this.validationEngine.validate(
      this.decisionEngine.generate(preset, {
        temperature: { nozzle: nozzle.value, bed: bed.value },
        cooling,
        retraction: retraction.retraction,
        supports: supports.supports,
        adhesion: this.decisionEngine.adhesion(
          analysis,
          classification,
          family,
          preset
        ),
        confidenceScore,
      })
    );

    const limits = this.validationEngine.applyLimits(
      profile,
      printer,
      family,
      { nozzle, bed }
    );

    // 7. Warnings
    const warnings: RecommendationWarning[] = [
      ...presetSelection.warnings,
      ...this.warningEngine.generate(analysis, printer, family, warpFamily),
      ...limits.warnings,
    ];

    if (supports.vaseSupportsIgnored) {
      warnings.push(recommendationWarning("VASE_SUPPORTS_IGNORED", "medium"));
    }

    if (retraction.extruderUnknown) {
      warnings.push(recommendationWarning("EXTRUDER_UNKNOWN", "info"));
    }

    // Vase chosen for an object that is not a vase (Q5 A)
    if (
      chosen !== null &&
      preset.category === "vase" &&
      classification.category !== "vase"
    ) {
      warnings.push(recommendationWarning("VASE_MODE_MANUAL", "medium"));
    }

    // Values of the user (RECOMMENDATION_RULES.md 1.3.0, Values Of The
    // User): used at most at the limits of the printer and the material;
    // the preset becomes Custom
    let finalProfile = limits.profile;
    const userPresetName = input.userPresetName ?? null;

    if (hasUserValues(values) || userPresetName !== null) {
      finalProfile = {
        ...applyUserValues(finalProfile, values, userValueLimits(printer, family)),
        preset: customPresetOf(preset, userPresetName ?? undefined),
      };

      // A temperature typed outside the range of the filament (or of the
      // material) is kept, with a warning (addition of Noam to Q9)
      for (const part of ["nozzle", "bed"] as const) {
        if (values.temperature?.[part] === undefined) {
          continue;
        }

        const range = this.decisionEngine.temperatureRange(
          part,
          material,
          filament,
        );
        const used = finalProfile.temperature[part];

        if (range && (used < range.min || used > range.max)) {
          warnings.push(
            recommendationWarning(
              part === "nozzle" ? "NOZZLE_OUT_OF_RANGE" : "BED_OUT_OF_RANGE",
              "medium",
            ),
          );
        }
      }
    }

    const recommendation = this.recommendationBuilder.build(
      analysis,
      classification,
      {
        printerId: printer.id,
        materialId: material.id,
        filamentId: filament?.id ?? null,
      },
      finalProfile,
      this.warningEngine.finalize(warnings)
    );

    const checked = RecommendationSchema.safeParse(recommendation);

    if (!checked.success) {
      const issue = checked.error.issues[0];

      throw new Error(
        `REC_001 Recommendation Failed: ${issue?.path.join(".") || "recommendation"}: ${issue?.message ?? "invalid"}`
      );
    }

    return recommendation;
  }
}
