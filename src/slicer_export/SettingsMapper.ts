/**
 * SlicyWeb
 * Settings Mapper
 *
 * Gives the settings of the plate the names and the values of the target
 * slicer, from the mapping file of its family (SLICER_EXPORT_SPEC.md 2.1.0,
 * Settings Mapping, Settings Of Several Objects, Slicer Profile Names):
 * - the settings of each object (layer height, walls, top and bottom
 *   layers, infill, supports, brim, speeds of the walls and of the infill);
 * - the common settings of the process profile (travel, skirt, vase mode)
 *   and of the filament profile (temperatures of every plate type, fan,
 *   minimum layer time, retraction);
 * - the names of the profiles of the slicer they inherit from.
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
import type { RecommendedProfile } from "../types/Recommendation";
import type {
  ExportIssue,
  ExportObject,
  ExportRequest,
  MappedObject,
  MappedPlate,
} from "../types/SlicerExport";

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
export function commonValues(profile: RecommendedProfile): string {
  return JSON.stringify([
    profile.temperature.nozzle,
    profile.temperature.bed,
    profile.cooling.fanSpeed,
    profile.cooling.minimumLayerTime,
    profile.retraction.distance,
    profile.retraction.speed,
    profile.speed.travel,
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
      this.mapObject(object, warnings),
    );

    // speed.print has no single equivalent (SLICER_EXPORT_SPEC.md 2.1.0)
    warnings.push(warning("EXP_007", "export.issue.printSpeed"));

    const profiles = request.objects.map(profileOf);
    const first = profiles[0];

    // Values of the whole plate (Settings Of Several Objects)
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
    const process: Record<string, string> | null = printerNames
      ? {
          [settings.process.travelSpeed]: slicerNumber(first.speed.travel),
          [settings.process.skirtLoops]: skirt ? "1" : "0",
          [settings.process.vaseMode]: this.boolean(vase),
        }
      : null;

    let filament: Record<string, string[]> | null = null;

    if (printerNames && filamentProfile) {
      filament = {};

      const put = (keys: string[], value: number): void => {
        for (const key of keys) {
          (filament as Record<string, string[]>)[key] = [slicerNumber(value)];
        }
      };

      put(settings.filament.nozzleTemperature, first.temperature.nozzle);
      put(target.bedTemperature, first.temperature.bed);
      put(settings.filament.fanSpeed, first.cooling.fanSpeed);
      put(settings.filament.minimumLayerTime, first.cooling.minimumLayerTime);

      if (request.printer.extruder.type === "unknown") {
        warnings.push(warning("EXP_009", "export.issue.retraction"));
      } else {
        put(settings.filament.retractionDistance, first.retraction.distance);
        put(settings.filament.retractionSpeed, first.retraction.speed);
      }
    }

    return {
      objects,
      process,
      filament,
      printerProfile: printerNames?.printer ?? null,
      processProfile: printerNames?.process ?? null,
      filamentProfile,
      warnings,
    };
  }

  private boolean(value: boolean): string {
    return value
      ? this.mapping.values.boolean.true
      : this.mapping.values.boolean.false;
  }

  /** The settings of one object (Settings Of Each Object) */
  private mapObject(object: ExportObject, warnings: ExportIssue[]): MappedObject {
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

    const supported =
      profile.supports.enabled && profile.supports.type !== "none";

    settings[names.supportEnabled] = this.boolean(supported);

    if (supported) {
      const type = profile.supports.type as "tree" | "standard";

      settings[names.supportType] = values.supportType[type];
    }

    if (profile.adhesion === "raft") {
      // No raft is recommended; never guessed (SLICER_EXPORT_SPEC.md 2.1.0)
      warnings.push(
        warning("EXP_007", "export.issue.raft", { object: object.name }),
      );
    } else {
      settings[names.brim] = values.brim[profile.adhesion];
    }

    settings[names.outerWallSpeed] = slicerNumber(profile.speed.outerWall);
    settings[names.innerWallSpeed] = slicerNumber(profile.speed.innerWall);
    settings[names.infillSpeed] = slicerNumber(profile.speed.infill);

    return { objectId: object.objectId, name: object.name, settings };
  }
}

export default SettingsMapper;
