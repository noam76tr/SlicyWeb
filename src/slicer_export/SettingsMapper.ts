/**
 * SlicyWeb
 * Settings Mapper
 *
 * Gives the settings of the plate the names and the values of the target
 * slicer, from the mapping file of its family (SLICER_EXPORT_SPEC.md 2.1.0,
 * Settings Mapping, Settings Of Several Objects, Slicer Profile Names):
 * - the settings of each object (layer height, walls, top and bottom
 *   layers, infill, supports, brim, speeds of the walls and of the infill);
 * - the common settings of the filament profile (temperatures of every
 *   plate type, fan, minimum layer time, retraction);
 * - the vase mode of the whole plate, written in the 3MF (lot 181);
 * - the names of the profiles of the slicer they inherit from, and of the
 *   process of the slicer to choose.
 *
 * Lot 181 (decision 187, Q21 A): no process profile. The travel speed and
 * the skirt are those of the process of the slicer; every other setting
 * of the process goes with each object.
 *
 * Values never guessed: a value of a list without translation is not
 * exported (EXP_008), a setting without equivalent is not exported
 * (EXP_007), the retraction of an extruder of unknown type is not
 * exported (EXP_009, lot 115 Q16 A). A printer or a filament family
 * without a profile name in the slicer: the common settings are not
 * exported (EXP_016). A value common to the plate that differs between
 * the objects: EXP_015 (lot 115 Q11 A).
 *
 * No recommendation logic: the values are those of the recommendations,
 * only converted (Rule: exporters never change a value except through a
 * documented conversion).
 *
 * Without Electron (KI-024 B).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.1.0
 * - ERROR_CODES_SPEC.md 2.10.0
 * - DATA_SCHEMA.md 3.19.0 (Recommended Profile Schema)
 */

import { SLICER_NAMES } from "../constants/SlicerExportConstants";
import type { BambuMapping } from "../schemas/SlicerMappingSchema";
import type { FilamentValues, RecommendedProfile } from "../types/Recommendation";
import type {
  ExportIssue,
  ExportObject,
  ExportRequest,
  MappedFilament,
  MappedObject,
  MappedPlate,
} from "../types/SlicerExport";

import {
  EXTRA_WALLS,
  VARIABLE_LAYERS_TREE_STYLE,
  VARIABLE_LAYERS_TREE_STYLE_KEY,
  expertPlanOf,
  type ExpertPlan,
} from "./ExpertSettings";

/** Number written in a slicer file: at most 4 decimals, no exponent */
export function slicerNumber(value: number): string {
  const rounded = Math.round(value * 10_000) / 10_000;

  return Object.is(rounded, -0) ? "0" : String(rounded);
}

/** Percentage of OrcaSlicer and Bambu Studio: "15%" */
export function slicerPercent(value: number): string {
  return `${slicerNumber(value)}%`;
}

export function warning(
  code: ExportIssue["code"],
  key: string,
  params: Record<string, string> = {},
): ExportIssue {
  return { code, severity: "warning", key, params };
}

/** Text of a list of names, for a message: "Cube A, Cube B" */
export function names(objects: ExportObject[]): string {
  return objects.map((object) => object.name).join(", ");
}

/**
 * Supports of an object in the slicer (lot 182, decision 187, Q7 A):
 * enabled from its zones of support when the window sent them (the zones
 * decide, the "No" of the user wins), from its recommendation otherwise;
 * never with the vase mode or the type "none". zones: the zones supported
 * (painted), null when the window sent none (the slicer places them).
 */
export function supportsOf(object: ExportObject): {
  enabled: boolean;
  type: "tree" | "standard";
  zones: Uint32Array[] | null;
  onPart: boolean;
} {
  const profile = profileOf(object);
  const type = profile.supports.type;
  const wanted = object.supports
    ? object.supports.enabled
    : profile.supports.enabled;
  const enabled = wanted && type !== "none" && !profile.vaseMode;

  return {
    enabled,
    type: type === "standard" ? "standard" : "tree",
    zones: enabled && object.supports ? object.supports.zones : null,
    onPart: object.supports?.onPart ?? true,
  };
}

/**
 * Supports of one object for OrcaSlicer and Bambu Studio (lot 182, Q7 A,
 * Q10 A): with zones, "only the painted zones" (support_type manual: only
 * the enforcers are generated, OrcaSlicer 2.5.2 PrintConfig.cpp) and on
 * the plate only when no zone is above the object. Names of the slicer,
 * not in mapping.json (its signature stays the same, as PLATE_VASE_KEY).
 */
export const BAMBU_MANUAL_SUPPORT_TYPES = {
  tree: "tree(manual)",
  standard: "normal(manual)",
} as const;

export const BAMBU_BUILD_PLATE_ONLY_KEY = "support_on_build_plate_only";

/**
 * Expert settings of OrcaSlicer and Bambu Studio (lot 183, Q14, Q16, Q19
 * A), read in PrintConfig.cpp of OrcaSlicer 2.5.2 and of Bambu Studio
 */
export const BAMBU_SEAM_KEY = "seam_position";
export const BAMBU_SEAM_VALUES = { corner: "aligned", back: "back" } as const;
export const ORCA_SCARF_KEY = "seam_slope_type";
export const ORCA_SCARF_EXTERNAL = "external";
export const BAMBU_IRONING_KEY = "ironing_type";
export const BAMBU_IRONING_TOPMOST = "topmost";
export const ORCA_PRECISE_WALL_KEY = "precise_outer_wall";

export function profileOf(object: ExportObject): RecommendedProfile {
  if (!object.recommendation) {
    // Checked before (ExportValidator, EXP_003)
    throw new Error(`The object ${object.objectId} has no recommendation.`);
  }

  return object.recommendation.recommendedProfile;
}

/** Material family of the generic filament: the category of the material */
export function materialFamily(category: string): string {
  return category.trim().toUpperCase();
}

/** The common values of a recommendation (the same for every object) */
export function commonValues(
  profile: RecommendedProfile,
  travel = true,
): string {
  return JSON.stringify([
    profile.temperature.nozzle,
    profile.temperature.bed,
    profile.cooling.fanSpeed,
    profile.cooling.minimumLayerTime,
    profile.retraction.distance,
    profile.retraction.speed,
    // Lot 181: the travel speed is exported to Cura only
    ...(travel ? [profile.speed.travel] : []),
  ]);
}

export class SettingsMapper {
  public constructor(private readonly mapping: BambuMapping) {}

  /** The settings of the plate for OrcaSlicer or Bambu Studio */
  public map(request: ExportRequest): MappedPlate {
    if (request.slicer !== "orcaslicer" && request.slicer !== "bambustudio") {
      throw new Error(`${request.slicer} is not of the Bambu family.`);
    }

    const target = this.mapping.slicers[request.slicer];
    const slicerName = SLICER_NAMES[request.slicer];
    const warnings: ExportIssue[] = [];
    const objects = request.objects.map((object) =>
      this.mapObject(object, warnings, request),
    );

    // speed.print has no single equivalent (SLICER_EXPORT_SPEC.md 2.1.0)
    warnings.push(warning("EXP_007", "export.issue.printSpeed"));

    const profiles = request.objects.map(profileOf);
    const first = profiles[0];

    // Values of the whole plate (Settings Of Several Objects). Lot 181
    // (decision 187, Q21 A): no process profile; the skirt and the travel
    // speed are those of the process of the slicer; the vase mode goes in
    // the plate of the 3MF
    const vase = profiles.every((profile) => profile.vaseMode);
    const vaseObjects = request.objects.filter(
      (object) => profileOf(object).vaseMode,
    );

    if (!vase && vaseObjects.length > 0) {
      warnings.push(
        warning("EXP_015", "export.issue.plateVase", {
          objects: names(vaseObjects),
        }),
      );
    }

    const different = request.objects.filter(
      (object) =>
        commonValues(profileOf(object), false) !== commonValues(first, false),
    );

    if (different.length > 0) {
      warnings.push(
        warning("EXP_015", "export.issue.plateCommon", {
          object: request.objects[0].name,
          objects: names(different),
        }),
      );
    }

    // Profile names of the slicer (Slicer Profile Names)
    const printerNames = target.printers[request.printer.id] ?? null;
    const family = materialFamily(request.material.category);
    const filamentProfile =
      printerNames?.filaments[family as keyof typeof printerNames.filaments] ??
      null;

    if (!printerNames) {
      warnings.push(
        warning("EXP_016", "export.issue.noPrinter", {
          printer: `${request.printer.brand} ${request.printer.model}`,
          slicer: slicerName,
        }),
      );
    } else if (!filamentProfile) {
      warnings.push(
        warning("EXP_016", "export.issue.noFilament", {
          material: family,
          printer: printerNames.printer,
          slicer: slicerName,
        }),
      );
    }

    const settings = this.mapping.settings;

    const unknownExtruder = request.printer.extruder.type === "unknown";
    // The values of a filament profile, by the names of the mapping
    const filamentOf = (values: FilamentValues): Record<string, string[]> => {
      const result: Record<string, string[]> = {};
      const put = (keys: string[], value: number): void => {
        for (const key of keys) {
          result[key] = [slicerNumber(value)];
        }
      };

      put(settings.filament.nozzleTemperature, values.temperature.nozzle);
      put(target.bedTemperature, values.temperature.bed);
      put(settings.filament.fanSpeed, values.cooling.fanSpeed);
      put(settings.filament.minimumLayerTime, values.cooling.minimumLayerTime);

      if (!unknownExtruder) {
        put(settings.filament.retractionDistance, values.retraction.distance);
        put(settings.filament.retractionSpeed, values.retraction.speed);
      }

      return result;
    };

    const filament =
      printerNames && filamentProfile ? filamentOf(first) : null;

    if (filament && unknownExtruder) {
      warnings.push(warning("EXP_009", "export.issue.retraction"));
    }

    // Lot 190 (Q27 A): one filament profile per slot, with its color
    const slots = request.filamentSlots ?? [];
    const filaments: MappedFilament[] = slots.map((slot, index) => {
      const slotFamily = slot.material ? materialFamily(slot.material.category) : "";
      const profile =
        index === 0
          ? filamentProfile
          : (printerNames?.filaments[slotFamily as keyof typeof printerNames.filaments] ??
            null);
      const values = index === 0 ? null : slot.values;

      if (index > 0 && printerNames && !profile) {
        warnings.push(
          warning("EXP_016", "export.issue.noSlotFilament", {
            number: String(index + 1),
            material: slotFamily,
            printer: printerNames.printer,
            slicer: slicerName,
          }),
        );
      }

      return {
        slot: index + 1,
        profile,
        settings: !profile ? null : index === 0 ? filament : values ? filamentOf(values) : {},
        color: slot.color,
        colorName: slot.colorName,
      };
    });

    return {
      objects,
      process: null,
      filament,
      ...(filaments.length > 1 ? { filaments } : {}),
      printerProfile: printerNames?.printer ?? null,
      processProfile: printerNames?.process ?? null,
      filamentProfile,
      vaseMode: vase,
      warnings,
    };
  }

  private boolean(value: boolean): string {
    return value
      ? this.mapping.values.boolean.true
      : this.mapping.values.boolean.false;
  }

  /** The settings of one object (Settings Of Each Object) */
  private mapObject(
    object: ExportObject,
    warnings: ExportIssue[],
    request: ExportRequest,
  ): MappedObject {
    const profile = profileOf(object);
    const names = this.mapping.settings.object;
    const values = this.mapping.values;
    const settings: Record<string, string> = {
      [names.layerHeight]: slicerNumber(profile.quality.layerHeight),
      [names.wallCount]: slicerNumber(profile.quality.wallCount),
      [names.topLayers]: slicerNumber(profile.quality.topLayers),
      [names.bottomLayers]: slicerNumber(profile.quality.bottomLayers),
      [names.infillDensity]: slicerPercent(profile.infillDensity),
    };

    const pattern = values.infillPattern[profile.infillPattern];

    if (pattern) {
      settings[names.infillPattern] = pattern;
    } else {
      warnings.push(
        warning("EXP_008", "export.issue.infillPattern", {
          object: object.name,
          value: profile.infillPattern,
        }),
      );
    }

    const supports = supportsOf(object);

    settings[names.supportEnabled] = this.boolean(supports.enabled);

    if (supports.zones) {
      // Lot 182 (Q7 A, Q10 A): only the zones painted
      settings[names.supportType] = BAMBU_MANUAL_SUPPORT_TYPES[supports.type];
      settings[BAMBU_BUILD_PLATE_ONLY_KEY] = this.boolean(!supports.onPart);
    } else if (supports.enabled) {
      settings[names.supportType] = values.supportType[supports.type];
    }

    if (profile.adhesion === "raft") {
      // No raft is recommended; never guessed (SLICER_EXPORT_SPEC.md 2.1.0)
      warnings.push(
        warning("EXP_007", "export.issue.raft", { object: object.name }),
      );
    } else {
      settings[names.brim] = values.brim[profile.adhesion];
    }

    // Lot 183 (Q18 A): the outer wall of a small part at half speed
    const plan = expertPlanOf(object, request.printer.defaultNozzle);

    settings[names.outerWallSpeed] = slicerNumber(
      plan.smallPart ? profile.speed.outerWall / 2 : profile.speed.outerWall,
    );
    settings[names.innerWallSpeed] = slicerNumber(profile.speed.innerWall);
    settings[names.infillSpeed] = slicerNumber(profile.speed.infill);

    return {
      objectId: object.objectId,
      name: object.name,
      ...this.expert(object, plan, request, profile, settings),
    };
  }

  /**
   * Lot 183 (ADR-049, Q14 to Q19 A; Expert Settings): seam, scarf joint,
   * ironing, precise outer wall, stronger walls and variable layer height.
   * Names of the slicer, not in mapping.json (its signature stays the
   * same, as PLATE_VASE_KEY); Bambu Studio has no scarf joint and no
   * precise outer wall (its PrintConfig.cpp)
   */
  private expert(
    object: ExportObject,
    plan: ExpertPlan,
    request: ExportRequest,
    profile: RecommendedProfile,
    settings: Record<string, string>,
  ): Pick<MappedObject, "settings" | "layerProfile" | "ranges"> {
    const names = this.mapping.settings.object;
    const orca = request.slicer === "orcaslicer";

    if (plan.seam) {
      settings[BAMBU_SEAM_KEY] = BAMBU_SEAM_VALUES[plan.seam];
    }

    if (plan.scarf && orca) {
      settings[ORCA_SCARF_KEY] = ORCA_SCARF_EXTERNAL;
    }

    if (plan.ironing) {
      settings[BAMBU_IRONING_KEY] = BAMBU_IRONING_TOPMOST;
    }

    if (plan.preciseWall && orca) {
      settings[ORCA_PRECISE_WALL_KEY] = this.boolean(true);
    }

    const walls = profile.quality.wallCount + EXTRA_WALLS;

    if (plan.strongerObject) {
      settings[names.wallCount] = slicerNumber(walls);
    }

    // Lot 183 v2: variable layers are refused with organic supports (the
    // default of OrcaSlicer for tree supports): a tree that is not organic
    const supports = supportsOf(object);

    if (plan.layerProfile && supports.enabled && supports.type === "tree") {
      settings[VARIABLE_LAYERS_TREE_STYLE_KEY] = VARIABLE_LAYERS_TREE_STYLE;
    }

    return {
      settings,
      ...(plan.layerProfile ? { layerProfile: plan.layerProfile } : {}),
      ...(plan.fragileRanges.length > 0
        ? {
            ranges: plan.fragileRanges.map((range) => ({
              ...range,
              settings: {
                // Read by the slicer in each range (Slicing.cpp)
                [names.layerHeight]: slicerNumber(profile.quality.layerHeight),
                [names.wallCount]: slicerNumber(walls),
              },
            })),
          }
        : {}),
    };
  }
}

export default SettingsMapper;
