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
 * (PresetBundle.cpp). They are given to the report, to be set by hand
 * (decision 131), with the rules of the plate (EXP_015).
 *
 * Values never guessed, as SettingsMapper: EXP_007 (print speed, raft),
 * EXP_008, EXP_009. No profile name: EXP_016 is never given.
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
  commonValues,
  names,
  profileOf,
  slicerNumber,
  slicerPercent,
  warning,
} from "./SettingsMapper";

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
    // The settings of the whole plate are set by hand (decision 131)
    warnings.push(warning("EXP_007", "export.issue.manualSettings"));

    const first = profileOf(request.objects[0]);

    // Skirt: on when one object has it (Settings Of Several Objects)
    const skirt = request.objects.some(
      (object) => profileOf(object).adhesion === "skirt",
    );
    const withoutSkirt = request.objects.filter(
      (object) => profileOf(object).adhesion === "none",
    );

    if (skirt && withoutSkirt.length > 0) {
      warnings.push(
        warning("EXP_015", "export.issue.plateSkirt", {
          objects: names(withoutSkirt),
        }),
      );
    }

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

    const different = request.objects.filter(
      (object) => commonValues(profileOf(object)) !== commonValues(first),
    );

    if (different.length > 0) {
      warnings.push(
        warning("EXP_015", "export.issue.plateCommon", {
          object: request.objects[0].name,
          objects: names(different),
        }),
      );
    }

    const manual: ManualSetting[] = [
      { setting: "nozzleTemperature", value: first.temperature.nozzle },
      { setting: "bedTemperature", value: first.temperature.bed },
      { setting: "fanSpeed", value: first.cooling.fanSpeed },
      { setting: "minimumLayerTime", value: first.cooling.minimumLayerTime },
    ];

    if (request.printer.extruder.type === "unknown") {
      warnings.push(warning("EXP_009", "export.issue.retraction"));
    } else {
      manual.push(
        { setting: "retractionDistance", value: first.retraction.distance },
        { setting: "retractionSpeed", value: first.retraction.speed },
      );
    }

    manual.push(
      { setting: "travelSpeed", value: first.speed.travel },
      { setting: "skirt", value: skirt },
      { setting: "vaseMode", value: vase },
    );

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

    const supported =
      profile.supports.enabled && profile.supports.type !== "none";

    settings[keys.supportEnabled] = this.boolean(supported);

    if (supported) {
      settings[keys.supportType] =
        values.supportType[profile.supports.type as "tree" | "standard"];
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
