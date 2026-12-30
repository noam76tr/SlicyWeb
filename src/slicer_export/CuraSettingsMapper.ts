/**
 * SlicyWeb
 * Cura Settings Mapper
 *
 * Gives the settings of the plate the names and the values of Cura, from
 * cura_family/mapping.json (SLICER_EXPORT_SPEC.md 2.2.0, Settings Mapping,
 * Settings Of Several Objects, Slicer Profile Names; read in
 * fdmprinter.def.json of Cura 5.13.0):
 * - the settings of each object (walls, top and bottom layers, infill,
 *   supports on or off, print speed, speeds of the walls and of the
 *   infill): the settings Cura accepts for one model (settable_per_mesh);
 * - the settings of the whole plate, in the profile of Cura: layer height
 *   (the smallest), support type (tree when an object with supports uses
 *   tree), adhesion (the strongest), skirt, vase mode (on only when every
 *   object is a vase), travel, temperatures, fan, minimum layer time,
 *   retraction (lot 115 Q11 A); EXP_015 names the objects that do not get
 *   their own value.
 *
 * Values never guessed, as SettingsMapper: EXP_007 (raft), EXP_008
 * (infill pattern without name), EXP_009 (retraction of an extruder of
 * unknown type), EXP_016 (printer without a definition in Cura: the
 * profile is not written). EXP_017: the plate of the printer in Cura has
 * another size, the objects are shifted in Cura (decision 130). Cura has no filament profile: the material is
 * chosen in Cura, the temperatures of SlicyWeb are in the profile.
 *
 * Lot 181 (decision 187, Q22 A): the profile is stable, one per printer,
 * filament and layer height (curaProfileName), imported once; its
 * fingerprint (values, definition, quality type, setting version) lets
 * the window say when the values changed and the profile must be
 * imported again.
 *
 * Without Electron (KI-024 B).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.2.0
 * - ERROR_CODES_SPEC.md 2.11.0
 * - DATA_SCHEMA.md 3.20.0 (Slicer Mapping Schema)
 */

import { SUPPORT_THRESHOLDS } from "../constants/RecommendationConstants";
import { SLICER_NAMES } from "../constants/SlicerExportConstants";
import type { CuraMapping } from "../schemas/SlicerMappingSchema";
import type { AdhesionType } from "../types/Recommendation";
import type {
  ExportIssue,
  ExportObject,
  ExportRequest,
  MappedObject,
  MappedPlate,
} from "../types/SlicerExport";

import {
  EXTRA_WALLS,
  SCARF_LENGTH_NOZZLES,
  allVariableLayers,
  expertPlanOf,
  type ExpertPlan,
} from "./ExpertSettings";
import {
  commonValues,
  names,
  profileOf,
  supportsOf,
  slicerNumber,
  warning,
} from "./SettingsMapper";

/** Strength of the adhesion: the strongest one is kept for the plate */
const ADHESION_STRENGTH: Record<Exclude<AdhesionType, "raft">, number> = {
  none: 0,
  skirt: 1,
  brim: 2,
};

function supported(object: ExportObject): boolean {
  return supportsOf(object).enabled;
}

/**
 * Lot 182 (decision 187, Q8 A): Cura places its supports itself beyond
 * the angle of SlicyWeb (support_angle, settable per object in Cura
 * 5.13.0), and blockers (anti_overhang_mesh) stand on the zones left
 * without support (CuraFamilyExporter). Names of Cura, not in mapping.json.
 */
export const CURA_SUPPORT_ANGLE_KEY = "support_angle";

/**
 * Expert settings of Cura (lot 183, Q14 to Q16 A), read in
 * fdmprinter.def.json of Cura 5.13.0: settable for one model, except the
 * adaptive layers (the whole plate)
 */
export const CURA_SEAM_TYPE_KEY = "z_seam_type";
export const CURA_SEAM_CORNER = "sharpest_corner";
export const CURA_SEAM_USER = "back";
export const CURA_SEAM_POSITION_KEY = "z_seam_position";
export const CURA_SEAM_BACK = "back";
export const CURA_SCARF_LENGTH_KEY = "scarf_joint_seam_length";
export const CURA_IRONING_KEY = "ironing_enabled";
export const CURA_IRONING_HIGHEST_KEY = "ironing_only_highest_layer";
export const CURA_ADAPTIVE_LAYERS_KEY = "adaptive_layer_height_enabled";

/**
 * End of the name of the stable profile with the adaptive layers (lot
 * 183): "SlicyWeb BIQU B1 PLA 0.20 adaptive". Language-neutral, as the
 * rest of the name.
 */
export const CURA_ADAPTIVE_SUFFIX = "adaptive";


/** Characters a file name of Windows cannot hold (and control characters) */
const FILE_NAME_FORBIDDEN = /[<>:"/\\|?*]/g;

/** Longest name of the stable profile (a file name of Windows) */
const PROFILE_NAME_MAX = 120;

/**
 * Name of the stable profile of Cura (lot 181, decision 187, Q22 A):
 * "SlicyWeb <printer> <filament> <layer height>", for example "SlicyWeb
 * BIQU B1 PLA 0.20". The filament is the one chosen (brand and name), or
 * else the material. Cura names an imported profile after its file name
 * (CuraContainerRegistry.importProfile): the name is also a file name.
 * Language-neutral: names of the profiles and a number with a point.
 */
export function curaProfileName(
  request: ExportRequest,
  layerHeight: number,
  adaptive = false,
): string {
  const filament = request.filament
    ? `${request.filament.brand} ${request.filament.name}`
    : request.material.name;
  const name = [
    "SlicyWeb",
    request.printer.brand,
    request.printer.model,
    filament,
    layerHeight.toFixed(2),
    // Lot 183 (Q15 A): the adaptive layers, a profile of its own so that
    // the profile without them stays imported once
    ...(adaptive ? [CURA_ADAPTIVE_SUFFIX] : []),
  ]
    .join(" ")
    .replace(FILE_NAME_FORBIDDEN, "-")
    // Control characters: a space
    .split("")
    .map((char) => (char.charCodeAt(0) < 32 ? " " : char))
    .join("")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, PROFILE_NAME_MAX)
    .replace(/[. ]+$/, "");

  return name;
}

/** Fingerprint of a list of texts: FNV-1a, 32 bits, 8 hexadecimal digits */
export function fingerprint(parts: string[]): string {
  let hash = 0x811c9dc5;

  for (const char of parts.join("\n")) {
    const code = char.codePointAt(0) ?? 0;

    hash ^= code;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }

  return hash.toString(16).padStart(8, "0");
}

/** Lot 190: the slots used by the objects and parts of the plate */
export function usedSlots(request: ExportRequest): Set<number> {
  const used = new Set<number>();

  for (const object of request.objects) {
    if (object.parts) {
      for (const part of object.parts) used.add(part.filamentSlot);
    } else {
      used.add(object.filamentSlot ?? 1);
    }
  }

  return used;
}

/**
 * Lot 190 (Q36 A): Cura gives a mesh to an extruder (cura:extruder_nr,
 * ThreeMFReader.py) only on a machine with as many extruders as the
 * slots (two heads, such as the UltiMaker S5 to S8 or the Factor 4 Plus);
 * otherwise the plate is printed with filament 1 (EXP_019)
 */
export function curaExtruders(
  request: ExportRequest,
  hasPrinter: boolean,
  warnings: ExportIssue[],
): boolean {
  const slots = request.filamentSlots?.length ?? 1;

  if (slots < 2) {
    return false;
  }

  if (hasPrinter && request.printer.extruder.count >= slots) {
    return true;
  }

  const used = usedSlots(request);

  if ([...used].some((slot) => slot > 1)) {
    warnings.push(
      warning("EXP_019", "export.issue.curaOneFilament", {
        count: String(slots),
        heads: String(request.printer.extruder.count),
      }),
    );
  }

  return false;
}

export class CuraSettingsMapper {
  public constructor(private readonly mapping: CuraMapping) {}

  /** The settings of the plate for Cura */
  public map(request: ExportRequest): MappedPlate {
    if (request.slicer !== "cura") {
      throw new Error(`${request.slicer} is not of the Cura family.`);
    }

    const target = this.mapping.slicers.cura;
    const warnings: ExportIssue[] = [];
    // Lot 183 (Q14 to Q18 A): the expert settings of each object
    const plans = request.objects.map((object) =>
      expertPlanOf(object, request.printer.defaultNozzle),
    );
    const objects = request.objects.map((object, index) =>
      this.mapObject(object, warnings, plans[index], request.printer.defaultNozzle),
    );
    const printer = target.printers[request.printer.id] ?? null;
    // Lot 190 (Q36 A): the extruder of each object, or one filament
    const extruders = curaExtruders(request, printer !== null, warnings);

    // Lot 191 (Q36 A): Cura 5.13 does not read the painted colors of a 3MF
    // (ThreeMFReader.py reads no paint_color); the object keeps its own
    const painted = request.objects.filter((object) => object.paint).length;

    if (painted > 0) {
      warnings.push(warning("EXP_021", "export.issue.curaNoPaint", { count: String(painted) }));
    }

    if (!printer) {
      warnings.push(
        warning("EXP_016", "export.issue.noPrinter", {
          printer: `${request.printer.brand} ${request.printer.model}`,
          slicer: SLICER_NAMES.cura,
        }),
      );

      return {
        objects,
        process: null,
        filament: null,
        printerProfile: null,
        processProfile: null,
        filamentProfile: null,
        extruders,
        warnings,
      };
    }

    if (printer.plateShifted) {
      warnings.push(
        warning("EXP_017", "export.issue.plateShift", {
          printer: printer.printer,
        }),
      );
    }

    const settings = this.mapping.settings.plate;
    const values = this.mapping.values;
    const process: Record<string, string> = {};
    const put = (keys: string[], value: number): void => {
      for (const key of keys) {
        process[key] = slicerNumber(value);
      }
    };

    // Layer height: the smallest one
    const layer = Math.min(
      ...request.objects.map((object) => profileOf(object).quality.layerHeight),
    );
    const thicker = request.objects.filter(
      (object) => profileOf(object).quality.layerHeight > layer,
    );

    process[settings.layerHeight] = slicerNumber(layer);

    // Lot 183 (Q15 A): the adaptive layers of Cura, a setting of the whole
    // plate, only when every object has variable layers
    if (allVariableLayers(plans)) {
      process[CURA_ADAPTIVE_LAYERS_KEY] = values.boolean.true;
    }

    if (thicker.length > 0) {
      warnings.push(
        warning("EXP_015", "export.issue.plateLayer", {
          height: slicerNumber(layer),
          objects: names(thicker),
        }),
      );
    }

    // Support type: tree when an object with supports uses tree
    const withSupports = request.objects.filter(supported);

    if (withSupports.length > 0) {
      const tree = withSupports.some(
        (object) => supportsOf(object).type === "tree",
      );

      process[settings.supportType] = tree
        ? values.supportType.tree
        : values.supportType.standard;

      const standard = withSupports.filter(
        (object) => supportsOf(object).type === "standard",
      );

      if (tree && standard.length > 0) {
        warnings.push(
          warning("EXP_015", "export.issue.plateSupport", {
            objects: names(standard),
          }),
        );
      }
    }

    // Adhesion: the strongest one (the raft is not exported, EXP_007)
    const withAdhesion = request.objects.filter(
      (object) => profileOf(object).adhesion !== "raft",
    );

    if (withAdhesion.length > 0) {
      const strength = (object: ExportObject): number =>
        ADHESION_STRENGTH[
          profileOf(object).adhesion as Exclude<AdhesionType, "raft">
        ];
      const strongest = withAdhesion.reduce((best, object) =>
        strength(object) > strength(best) ? object : best,
      );
      const adhesion = profileOf(strongest).adhesion as Exclude<
        AdhesionType,
        "raft"
      >;
      const weaker = withAdhesion.filter(
        (object) => strength(object) < strength(strongest),
      );

      process[settings.adhesion] = values.adhesion[adhesion];

      if (adhesion === "skirt") {
        process[settings.skirtLines] = "1";
      }

      if (weaker.length > 0) {
        warnings.push(
          warning("EXP_015", "export.issue.plateAdhesion", {
            object: strongest.name,
            objects: names(weaker),
          }),
        );
      }
    }

    // Vase mode: on only when every object is a vase
    const vase = request.objects.every((object) => profileOf(object).vaseMode);
    const vaseObjects = request.objects.filter(
      (object) => profileOf(object).vaseMode,
    );

    process[settings.vaseMode] = vase
      ? values.boolean.true
      : values.boolean.false;

    if (!vase && vaseObjects.length > 0) {
      warnings.push(
        warning("EXP_015", "export.issue.plateVase", {
          objects: names(vaseObjects),
        }),
      );
    }

    // Common values: those of the first object
    const first = profileOf(request.objects[0]);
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

    process[settings.travelSpeed] = slicerNumber(first.speed.travel);
    put(settings.nozzleTemperature, first.temperature.nozzle);
    put(settings.bedTemperature, first.temperature.bed);
    put(settings.fanSpeed, first.cooling.fanSpeed);
    put(settings.minimumLayerTime, first.cooling.minimumLayerTime);

    if (request.printer.extruder.type === "unknown") {
      warnings.push(warning("EXP_009", "export.issue.retraction"));
    } else {
      put(settings.retractionDistance, first.retraction.distance);
      put(settings.retractionSpeed, first.retraction.speed);
    }

    return {
      objects,
      process,
      filament: null,
      printerProfile: printer.printer,
      processProfile: null,
      filamentProfile: null,
      // Lot 181 (decision 187, Q22 A): one profile per printer, filament
      // and layer height, imported once; its fingerprint tells the window
      // when its values changed
      profileName: curaProfileName(request, layer, allVariableLayers(plans)),
      profileFingerprint: fingerprint([
        printer.definition,
        printer.qualityType,
        String(target.settingVersion),
        ...Object.entries(process)
          .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
          .map(([key, value]) => `${key}=${value}`),
      ]),
      extruders,
      warnings,
    };
  }

  /** The settings of one object (settable for one model in Cura) */
  private mapObject(
    object: ExportObject,
    warnings: ExportIssue[],
    plan: ExpertPlan,
    nozzle: number,
  ): MappedObject {
    const profile = profileOf(object);
    const keys = this.mapping.settings.object;
    const values = this.mapping.values;
    const settings: Record<string, string> = {
      [keys.wallCount]: slicerNumber(profile.quality.wallCount),
      [keys.topLayers]: slicerNumber(profile.quality.topLayers),
      [keys.bottomLayers]: slicerNumber(profile.quality.bottomLayers),
      // Cura: a number, "15" (not "15%")
      [keys.infillDensity]: slicerNumber(profile.infillDensity),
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

    settings[keys.supportEnabled] = supports.enabled
      ? values.boolean.true
      : values.boolean.false;

    if (supports.zones) {
      // Lot 182 (Q8 A): the angle of the zones of SlicyWeb (Q6 A)
      settings[CURA_SUPPORT_ANGLE_KEY] = slicerNumber(SUPPORT_THRESHOLDS.OVERHANG_ANGLE);
    }

    if (profile.adhesion === "raft") {
      warnings.push(
        warning("EXP_007", "export.issue.raft", { object: object.name }),
      );
    }

    settings[keys.printSpeed] = slicerNumber(profile.speed.print);
    // Lot 183 (Q18 A): the outer wall of a small part at half speed
    settings[keys.outerWallSpeed] = slicerNumber(
      plan.smallPart ? profile.speed.outerWall / 2 : profile.speed.outerWall,
    );
    settings[keys.innerWallSpeed] = slicerNumber(profile.speed.innerWall);
    settings[keys.infillSpeed] = slicerNumber(profile.speed.infill);

    // Lot 183 (Q14, Q16, Q17 A; Expert Settings). Cura has no height
    // range: 2 walls more on the whole object when a part is fragile
    if (plan.seam === "corner") {
      settings[CURA_SEAM_TYPE_KEY] = CURA_SEAM_CORNER;
    } else if (plan.seam === "back") {
      settings[CURA_SEAM_TYPE_KEY] = CURA_SEAM_USER;
      settings[CURA_SEAM_POSITION_KEY] = CURA_SEAM_BACK;
    }

    if (plan.scarf) {
      settings[CURA_SCARF_LENGTH_KEY] = slicerNumber(nozzle * SCARF_LENGTH_NOZZLES);
    }

    if (plan.ironing) {
      settings[CURA_IRONING_KEY] = values.boolean.true;
      settings[CURA_IRONING_HIGHEST_KEY] = values.boolean.true;
    }

    if (plan.strongerObject || plan.fragileRanges.length > 0) {
      settings[keys.wallCount] = slicerNumber(profile.quality.wallCount + EXTRA_WALLS);
    }

    return { objectId: object.objectId, name: object.name, settings };
  }
}

export default CuraSettingsMapper;
