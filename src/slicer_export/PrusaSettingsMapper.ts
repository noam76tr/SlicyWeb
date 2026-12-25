/**
 * SlicyWeb
 * Prusa Settings Mapper
 *
 * Gives the settings of each object the names and the values of
 * PrusaSlicer, from prusa_family/mapping.json (SLICER_EXPORT_SPEC.md 2.3.0,
 * Prusa Family; read in PrintConfig.hpp and PrintConfig.cpp of PrusaSlicer
 * 2.9.2): layer height, perimeters, top and bottom layers, infill,
 * supports, brim, speeds of the walls and of the infill. Every one of them
 * is a setting PrusaSlicer accepts for one object (PrintObjectConfig,
 * PrintRegionConfig).
 *
 * The settings of the whole plate (temperatures, fan, minimum layer time,
 * retraction, travel, skirt, vase mode) are not written in a file:
 * PrusaSlicer fills every setting missing from an imported profile with
 * its factory value, never with the value of the printer
 * (PresetBundle.cpp). Lot 181 (decision 187, Q23 A): they are those of
 * the printer and filament profiles of PrusaSlicer chosen (made by Prusa
 * or the maker), no longer given to set by hand (decision 131 until lot
 * 180). The report names the printer and the filament family to choose;
 * only the vase mode, on when every object is a vase, stays to set by
 * hand (a switch of the whole plate, no value).
 *
 * Values never guessed, as SettingsMapper: EXP_007 (print speed, raft),
 * EXP_008. No profile name: EXP_016 is never given.
 *
 * Without Electron (KI-024 B).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.3.0
 * - ERROR_CODES_SPEC.md 2.12.0
 * - DATA_SCHEMA.md 3.21.0 (Prusa Mapping File)
 */

import type { PrusaMapping } from "../schemas/SlicerMappingSchema";
import type {
  ExportIssue,
  ExportObject,
  ExportRequest,
  ManualSetting,
  MappedObject,
  MappedPlate,
} from "../types/SlicerExport";

import {
  names,
  profileOf,
  slicerNumber,
  slicerPercent,
  supportsOf,
  warning,
} from "./SettingsMapper";

/**
 * Lot 182 (Q7 A, Q10 A): supports in the painted zones only
 * ("support_material_auto" off: "supports will be generated inside the
 * Support Enforcer volumes only", PrusaSlicer 2.9.2 PrintConfig.cpp) and
 * on the plate only. Names of PrusaSlicer, not in mapping.json.
 */
export const PRUSA_SUPPORT_AUTO_KEY = "support_material_auto";
export const PRUSA_BUILD_PLATE_ONLY_KEY = "support_material_buildplate_only";

export class PrusaSettingsMapper {
  public constructor(private readonly mapping: PrusaMapping) {}

  /** The settings of the plate for PrusaSlicer */
  public map(request: ExportRequest): MappedPlate {
    if (request.slicer !== "prusaslicer") {
      throw new Error(`${request.slicer} is not of the Prusa family.`);
    }

    const warnings: ExportIssue[] = [];
    const objects = request.objects.map((object) =>
      this.mapObject(object, warnings),
    );

    // speed.print has no single equivalent (SLICER_EXPORT_SPEC.md)
    warnings.push(warning("EXP_007", "export.issue.printSpeed"));

    // Lot 181 (decision 187, Q23 A): the settings of the whole plate are
    // those of the profiles of PrusaSlicer; only the vase mode is set by
    // hand, when every object is a vase
    const vase = request.objects.every((object) => profileOf(object).vaseMode);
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

    const manual: ManualSetting[] = vase
      ? [{ setting: "vaseMode", value: true }]
      : [];

    return {
      objects,
      process: null,
      filament: null,
      printerProfile: null,
      processProfile: null,
      filamentProfile: null,
      manual,
      warnings,
    };
  }

  private boolean(value: boolean): string {
    return value
      ? this.mapping.values.boolean.true
      : this.mapping.values.boolean.false;
  }

  /** The settings of one object */
  private mapObject(object: ExportObject, warnings: ExportIssue[]): MappedObject {
    const profile = profileOf(object);
    const keys = this.mapping.settings.object;
    const values = this.mapping.values;
    const settings: Record<string, string> = {
      [keys.layerHeight]: slicerNumber(profile.quality.layerHeight),
      [keys.wallCount]: slicerNumber(profile.quality.wallCount),
      [keys.topLayers]: slicerNumber(profile.quality.topLayers),
      [keys.bottomLayers]: slicerNumber(profile.quality.bottomLayers),
      [keys.infillDensity]: slicerPercent(profile.infillDensity),
    };

    const pattern = values.infillPattern[profile.infillPattern];

    if (pattern) {
      settings[keys.infillPattern] = pattern;
    } else {
      warnings.push(
        warning("EXP_008", "export.issue.infillPattern", {
          object: object.name,
          value: profile.infillPattern,
        }),
      );
    }

    const supports = supportsOf(object);

    settings[keys.supportEnabled] = this.boolean(supports.enabled);

    if (supports.enabled) {
      settings[keys.supportType] = values.supportType[supports.type];
    }

    if (supports.zones) {
      // Lot 182 (Q7 A, Q10 A): supports in the painted zones only
      settings[PRUSA_SUPPORT_AUTO_KEY] = this.boolean(false);
      settings[PRUSA_BUILD_PLATE_ONLY_KEY] = this.boolean(!supports.onPart);
    }

    if (profile.adhesion === "raft") {
      warnings.push(
        warning("EXP_007", "export.issue.raft", { object: object.name }),
      );
    } else {
      settings[keys.brim] = values.brim[profile.adhesion];
    }

    settings[keys.outerWallSpeed] = slicerNumber(profile.speed.outerWall);
    settings[keys.innerWallSpeed] = slicerNumber(profile.speed.innerWall);
    settings[keys.infillSpeed] = slicerNumber(profile.speed.infill);

    return { objectId: object.objectId, name: object.name, settings };
  }
}

export default PrusaSettingsMapper;
