/**
 * SlicyWeb
 * Bambu Family Exporter
 *
 * The files of OrcaSlicer and Bambu Studio (SLICER_EXPORT_SPEC.md 2.1.0,
 * Export Files, Bambu Family; structure read in bbs_3mf.cpp of OrcaSlicer
 * 2.5.2 and Bambu Studio):
 * - <name>.3mf: the objects at their place (Placement Of The Objects) and
 *   the settings of each object (Metadata/model_settings.config), with the
 *   Application mark of the slicer (lot 115, Q8 A; KI-023); for
 *   OrcaSlicer, also the metadata "OrcaSlicer" with its version (lot 142,
 *   KI-035): OrcaSlicer knows its own files by it (Plater::load_files of
 *   OrcaSlicer 2.5.2); without it, a file of a version above 2.3.2 is
 *   loaded as a file of Bambu Studio, geometry only;
 * - <name> - filament.json: a filament profile of the user, imported with
 *   File > Import > Import Configs; it inherits from a profile of the
 *   slicer named by its name (decision 47: names only, never the values
 *   of a slicer profile). Not written when the printer (or the filament
 *   family) has no profile name in the slicer (EXP_016).
 * - Lot 181 (decision 187, Q21 A): no process profile any more (<name> -
 *   process.json until lot 180). Every setting of the process goes with
 *   each object; the travel speed and the skirt are those of the process
 *   of the slicer chosen; the vase mode of the whole plate is written in
 *   a plate of Metadata/model_settings.config (metadata "spiral_mode",
 *   read by OrcaSlicer 2.5.2 and Bambu Studio in bbs_3mf.cpp, applied as
 *   the plate setting of Open Project), only when it is on.
 *
 * No Metadata/project_settings.config: a partial one would give the
 * settings it does not hold the factory values of the slicer.
 *
 * The zip is written with fflate. Without Electron (KI-024 B).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.1.0
 * - DECISIONS.md (ADR-040)
 */

import { strToU8, zipSync } from "fflate";

import { toThreeMfTransform } from "../scene/ObjectTransform";
import type { SlicerTarget } from "../schemas/SlicerMappingSchema";
import type {
  ExportFile,
  ExportObject,
  ExportPart,
  ExportRequest,
  MappedObject,
  MappedPlate,
} from "../types/SlicerExport";

import { heightNumber } from "./ExpertSettings";
import { materialFamily, supportsOf } from "./SettingsMapper";

/**
 * Key of the vase mode of a plate (lot 181; SPIRAL_VASE_MODE of bbs_3mf.cpp,
 * read with std::boolalpha: "true")
 */
export const PLATE_VASE_KEY = "spiral_mode";

/** Prefix of the Application mark of OrcaSlicer */
const ORCA_APPLICATION_PREFIX = "OrcaSlicer-";

/**
 * Version of the metadata "OrcaSlicer" (lot 142, KI-035): the version of
 * the Application mark of OrcaSlicer, null for Bambu Studio
 */
export function orcaSlicerVersion(application: string): string | null {
  return application.startsWith(ORCA_APPLICATION_PREFIX)
    ? application.slice(ORCA_APPLICATION_PREFIX.length)
    : null;
}

/** Names of the files of an export of base name <name> */
export function bambuFileNames(name: string): {
  model: string;
  filament: string;
} {
  return {
    model: `${name}.3mf`,
    filament: `${name} - filament.json`,
  };
}

/** Name of the profiles of the user in the slicer */
export function presetName(name: string): string {
  return `${name} - SlicyWeb`;
}

/**
 * Lot 190 (Q27 A): file of the filament profile of slot <slot>, with two
 * slots or more
 */
export function slotFilamentFileName(name: string, slot: number): string {
  return `${name} - filament ${slot}.json`;
}

/** Lot 190: the name of the filament profile of a slot in the slicer */
export function slotPresetName(
  name: string,
  slot: number,
  family: string,
  colorName: string,
): string {
  return `${name} - SlicyWeb ${slot} ${family} ${colorName}`.trim();
}

/** Lot 190: the extruder of an object or a part in the slicer (from 1) */
export const BAMBU_EXTRUDER_KEY = "extruder";

/** Lot 190: color of the slot in the filament profile (PresetComboBoxes) */
export const BAMBU_FILAMENT_COLOUR_KEY = "default_filament_colour";

/** Text for an XML attribute or element */
export function xmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Number of a 3MF file: at most 6 decimals */
export function modelNumber(value: number): string {
  const rounded = Math.round(value * 1e6) / 1e6;

  return Object.is(rounded, -0) ? "0" : String(rounded);
}

export const CONTENT_TYPES =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
  ' <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
  ' <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n' +
  ' <Default Extension="config" ContentType="text/xml"/>\n' +
  "</Types>\n";

export const RELATIONSHIPS =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
  ' <Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n' +
  "</Relationships>\n";

/** Mesh of an object: shared vertices, then the triangles */
/**
 * Painting of the zones of support on whole triangles (lot 182, decision
 * 187, Q7 A): the attribute of the triangle, "paint_supports" for
 * OrcaSlicer and Bambu Studio (bbs_3mf.cpp), "slic3rpe:custom_supports"
 * for PrusaSlicer (3mf.cpp). "4": a whole triangle (no split) in the state
 * "enforcer" (TriangleSelector::serialize, then
 * FacetsAnnotation::get_triangle_as_string of OrcaSlicer 2.5.2).
 */
export const PAINT_SUPPORTS_ATTRIBUTE = "paint_supports";
export const PAINT_ENFORCER = "4";

/**
 * Lot 191 (Q22 A, Q24 A): the painted colors of a triangle, its text kept
 * as it is (PaintCodec.ts): "paint_color" for OrcaSlicer and Bambu Studio
 * (bbs_3mf.cpp), "slic3rpe:mmu_segmentation" for PrusaSlicer (3mf.cpp)
 */
export const PAINT_COLOR_ATTRIBUTE = "paint_color";

/** The painted texts of an object, by triangle; null: none */
export function paintCodes(object: ExportObject): Map<number, string> | null {
  if (!object.paint || object.paint.triangles.length === 0) return null;

  const codes = new Map<number, string>();

  object.paint.triangles.forEach((triangle, index) => {
    codes.set(triangle, object.paint!.codes[index]);
  });

  return codes;
}

/** The painted texts of one part, by triangle from the first of the part */
export function partCodes(
  codes: Map<number, string> | null,
  part: ExportPart,
): Map<number, string> | null {
  if (!codes) {
    return null;
  }

  const local = new Map<number, string>();

  for (const [triangle, code] of codes) {
    if (triangle >= part.triangleStart && triangle < part.triangleStart + part.triangleCount) {
      local.set(triangle - part.triangleStart, code);
    }
  }

  return local.size > 0 ? local : null;
}

/** The triangles of the zones of support of an object, as a set */
export function paintedTriangles(object: ExportObject): Set<number> | null {
  const { zones } = supportsOf(object);

  if (!zones || zones.length === 0) return null;

  const painted = new Set<number>();

  for (const zone of zones) {
    for (const triangle of zone) painted.add(triangle);
  }

  return painted;
}

/**
 * Lot 190: the triangles meshXml writes in each part (a triangle with two
 * equal corners is left out), for the volumes of PrusaSlicer
 */
export function keptTriangleCounts(
  positions: Float32Array,
  parts: readonly ExportPart[],
): number[] {
  const corner = (offset: number): string =>
    `${modelNumber(positions[offset])} ${modelNumber(positions[offset + 1])} ${modelNumber(positions[offset + 2])}`;

  return parts.map((part) => {
    let kept = 0;

    for (let triangle = part.triangleStart; triangle < part.triangleStart + part.triangleCount; triangle += 1) {
      const offset = triangle * 9;
      const a = corner(offset);
      const b = corner(offset + 3);
      const c = corner(offset + 6);

      if (a !== b && b !== c && a !== c) {
        kept += 1;
      }
    }

    return kept;
  });
}

export function meshXml(
  positions: Float32Array,
  paint?: { attribute: string; triangles: Set<number> | null },
  colors?: { attribute: string; codes: Map<number, string> | null },
): string {
  const index = new Map<string, number>();
  const vertices: string[] = [];
  const triangles: string[] = [];

  const vertex = (offset: number): number => {
    const x = modelNumber(positions[offset]);
    const y = modelNumber(positions[offset + 1]);
    const z = modelNumber(positions[offset + 2]);
    const key = `${x} ${y} ${z}`;
    let found = index.get(key);

    if (found === undefined) {
      found = vertices.length;
      index.set(key, found);
      vertices.push(`     <vertex x="${x}" y="${y}" z="${z}"/>`);
    }

    return found;
  };

  for (let offset = 0; offset + 8 < positions.length; offset += 9) {
    const a = vertex(offset);
    const b = vertex(offset + 3);
    const c = vertex(offset + 6);

    // A triangle with two equal corners is not a triangle
    if (a !== b && b !== c && a !== c) {
      const color = colors?.codes?.get(offset / 9);
      const painted =
        (paint?.triangles?.has(offset / 9)
          ? ` ${paint.attribute}="${PAINT_ENFORCER}"`
          : "") + (color ? ` ${colors!.attribute}="${color}"` : "");

      triangles.push(
        `     <triangle v1="${a}" v2="${b}" v3="${c}"${painted}/>`,
      );
    }
  }

  return (
    "    <mesh>\n     <vertices>\n" +
    vertices.join("\n") +
    "\n     </vertices>\n     <triangles>\n" +
    triangles.join("\n") +
    "\n     </triangles>\n    </mesh>\n"
  );
}

/**
 * Lot 183 (Q15 A): the variable layer height of each object, one line
 * "object_id=<n>|z;h;z;h…" (n: the object, from 1), as OrcaSlicer 2.5.2
 * and PrusaSlicer 2.9.2 write and read it (bbs_3mf.cpp, 3mf.cpp:
 * _extract_layer_heights_profile_config_from_archive). null when no
 * object has one.
 */
export function layerHeightsProfile(objects: readonly MappedObject[]): string | null {
  const lines = objects.flatMap((object, index) =>
    object.layerProfile && object.layerProfile.length > 4
      ? [`object_id=${index + 1}|${object.layerProfile.map(heightNumber).join(";")}`]
      : [],
  );

  return lines.length > 0 ? `${lines.join("\n")}\n` : null;
}

/**
 * Lot 183 (Q17 A): the height ranges of each object with their settings,
 * as the slicers write and read them (bbs_3mf.cpp, 3mf.cpp:
 * _extract_layer_config_ranges_from_archive): <objects><object id>
 * <range min_z max_z><option opt_key>value</option>. Each range carries
 * layer_height (read by the slicer in every range). null when no object
 * has a range.
 */
export function layerConfigRanges(objects: readonly MappedObject[]): string | null {
  let xml = "";

  objects.forEach((object, index) => {
    if (!object.ranges || object.ranges.length === 0) {
      return;
    }

    xml += ` <object id="${index + 1}">\n`;

    for (const range of object.ranges) {
      xml += `  <range min_z="${heightNumber(range.minZ)}" max_z="${heightNumber(range.maxZ)}">\n`;

      for (const [key, value] of Object.entries(range.settings)) {
        xml += `   <option opt_key="${xmlText(key)}">${xmlText(value)}</option>\n`;
      }

      xml += "  </range>\n";
    }

    xml += " </object>\n";
  });

  return xml
    ? `<?xml version="1.0" encoding="utf-8"?>\n<objects>\n${xml}</objects>\n`
    : null;
}

/** File of the variable layer heights of OrcaSlicer and Bambu Studio */
export const BAMBU_LAYER_HEIGHTS_FILE = "Metadata/layer_heights_profile.txt";

/** File of the height ranges of OrcaSlicer and Bambu Studio */
export const BAMBU_LAYER_RANGES_FILE = "Metadata/layer_config_ranges.xml";

export class BambuFamilyExporter {
  public constructor(private readonly target: SlicerTarget) {}

  /** The files of the export, for the base name <name> */
  public build(
    request: ExportRequest,
    plate: MappedPlate,
    name: string,
  ): ExportFile[] {
    const fileNames = bambuFileNames(name);
    const files: ExportFile[] = [
      { name: fileNames.model, bytes: this.model(request, plate, name) },
    ];
    const preset = presetName(name);

    // Lot 190 (Q27 A): one filament profile per slot, in its color
    if (plate.filaments && plate.filaments.length > 1) {
      for (const slot of plate.filaments) {
        if (!slot.profile || !slot.settings) {
          continue;
        }

        const slotPreset = slotPresetName(
          name,
          slot.slot,
          materialFamily(request.filamentSlots?.[slot.slot - 1]?.material?.category ?? ""),
          slot.colorName,
        );

        files.push({
          name: slotFilamentFileName(name, slot.slot),
          bytes: json({
            type: "filament",
            name: slotPreset,
            inherits: slot.profile,
            from: "User",
            version: this.target.presetVersion,
            filament_settings_id: [slotPreset],
            [BAMBU_FILAMENT_COLOUR_KEY]: [slot.color],
            ...slot.settings,
          }),
        });
      }

      return files;
    }

    if (plate.filament && plate.filamentProfile) {
      files.push({
        name: fileNames.filament,
        bytes: json({
          type: "filament",
          name: preset,
          inherits: plate.filamentProfile,
          from: "User",
          version: this.target.presetVersion,
          filament_settings_id: [preset],
          ...plate.filament,
        }),
      });
    }

    return files;
  }

  /** The 3MF: geometry, build items, settings of each object */
  private model(
    request: ExportRequest,
    plate: MappedPlate,
    title: string,
  ): Uint8Array {
    // The center of the plate of SlicyWeb becomes the center of the plate
    // of the slicer, whose origin is its front left corner (Q10 A)
    const offset = {
      x: request.printer.buildVolume.x / 2,
      y: request.printer.buildVolume.y / 2,
      z: 0,
    };
    const orcaVersion = orcaSlicerVersion(this.target.application);
    const metadata: [string, string][] = [
      ["Application", this.target.application],
      // Lot 142 (KI-035): the mark of a file of OrcaSlicer
      ...(orcaVersion ? [["OrcaSlicer", orcaVersion] as [string, string]] : []),
      ["BambuStudio:3mfVersion", "1"],
      ["Designer", "SlicyWeb"],
      ["Title", title],
    ];

    let objects = "";
    let items = "";
    // Lot 190 (Q20 A): the parts of an object are objects of their own
    // (ids after the objects of the plate), joined by its components
    const partIds = partIdsOf(request.objects);

    request.objects.forEach((object, index) => {
      const id = index + 1;
      const transform = toThreeMfTransform(object.transform, offset)
        .map(modelNumber)
        .join(" ");
      const painted = paintedTriangles(object);
      // Lot 191 (Q22 A): the painted colors
      const codes = paintCodes(object);
      const ids = partIds[index];

      if (object.parts && ids) {
        object.parts.forEach((part, partIndex) => {
          objects +=
            `  <object id="${ids[partIndex]}" name="${xmlText(part.name ?? object.name)}" type="model">\n` +
            meshXml(
              partPositions(object.positions, part),
              {
                attribute: PAINT_SUPPORTS_ATTRIBUTE,
                triangles: partTriangles(painted, part),
              },
              { attribute: PAINT_COLOR_ATTRIBUTE, codes: partCodes(codes, part) },
            ) +
            "  </object>\n";
        });

        objects +=
          `  <object id="${id}" name="${xmlText(object.name)}" type="model">\n` +
          "    <components>\n" +
          ids.map((partId) => `     <component objectid="${partId}"/>\n`).join("") +
          "    </components>\n" +
          "  </object>\n";
      } else {
        objects +=
          `  <object id="${id}" name="${xmlText(object.name)}" type="model">\n` +
          meshXml(
            object.positions,
            {
              attribute: PAINT_SUPPORTS_ATTRIBUTE,
              triangles: painted,
            },
            { attribute: PAINT_COLOR_ATTRIBUTE, codes },
          ) +
          "  </object>\n";
      }

      items += `  <item objectid="${id}" transform="${transform}" printable="1"/>\n`;
    });

    const model =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n' +
      metadata
        .map(
          ([key, value]) =>
            ` <metadata name="${xmlText(key)}">${xmlText(value)}</metadata>\n`,
        )
        .join("") +
      " <resources>\n" +
      objects +
      " </resources>\n <build>\n" +
      items +
      " </build>\n</model>\n";

    let config = '<?xml version="1.0" encoding="UTF-8"?>\n<config>\n';

    const multiple = (request.filamentSlots?.length ?? 1) > 1;

    plate.objects.forEach((object, index) => {
      const id = index + 1;
      const source = request.objects[index];
      const ids = partIds[index];

      config += `  <object id="${id}">\n`;
      config += `    <metadata key="name" value="${xmlText(object.name)}"/>\n`;

      // Lot 190 (Q27 A): the slot of the object (of its first part)
      if (multiple) {
        const slot = source.parts?.[0]?.filamentSlot ?? source.filamentSlot ?? 1;

        config += `    <metadata key="${BAMBU_EXTRUDER_KEY}" value="${slot}"/>\n`;
      }

      for (const [key, value] of Object.entries(object.settings)) {
        config += `    <metadata key="${xmlText(key)}" value="${xmlText(value)}"/>\n`;
      }

      if (source.parts && ids) {
        source.parts.forEach((part, partIndex) => {
          config += `    <part id="${ids[partIndex]}" subtype="normal_part">\n`;
          config += `      <metadata key="name" value="${xmlText(part.name ?? object.name)}"/>\n`;
          config += `      <metadata key="${BAMBU_EXTRUDER_KEY}" value="${multiple ? part.filamentSlot : 1}"/>\n`;
          config += "    </part>\n";
        });
        config += "  </object>\n";
      } else {
        config += `    <part id="${id}" subtype="normal_part">\n`;
        config += `      <metadata key="name" value="${xmlText(object.name)}"/>\n`;
        config += "    </part>\n  </object>\n";
      }
    });

    // Lot 181 (Q21 A): the vase mode of the whole plate, as the slicer
    // writes it in its own projects (plate 1, its objects)
    if (plate.vaseMode) {
      config += "  <plate>\n";
      config += '    <metadata key="plater_id" value="1"/>\n';
      config += '    <metadata key="plater_name" value=""/>\n';
      config += '    <metadata key="locked" value="false"/>\n';
      config += `    <metadata key="${PLATE_VASE_KEY}" value="true"/>\n`;

      plate.objects.forEach((_object, index) => {
        const id = index + 1;

        config += "    <model_instance>\n";
        config += `      <metadata key="object_id" value="${id}"/>\n`;
        config += '      <metadata key="instance_id" value="0"/>\n';
        config += `      <metadata key="identify_id" value="${id}"/>\n`;
        config += "    </model_instance>\n";
      });

      config += "  </plate>\n";
    }

    config += "</config>\n";

    // Lot 183 (Q15, Q17 A): variable layers and height ranges
    const heights = layerHeightsProfile(plate.objects);
    const ranges = layerConfigRanges(plate.objects);

    return zipSync(
      {
        "[Content_Types].xml": strToU8(CONTENT_TYPES),
        "_rels/.rels": strToU8(RELATIONSHIPS),
        "3D/3dmodel.model": strToU8(model),
        "Metadata/model_settings.config": strToU8(config),
        ...(heights ? { [BAMBU_LAYER_HEIGHTS_FILE]: strToU8(heights) } : {}),
        ...(ranges ? { [BAMBU_LAYER_RANGES_FILE]: strToU8(ranges) } : {}),
      },
      { level: 6 },
    );
  }
}

/**
 * Lot 190: the ids of the parts of each object, after the ids of the
 * objects of the plate (1 to N); null for an object without parts
 */
export function partIdsOf(objects: readonly ExportObject[]): (number[] | null)[] {
  let next = objects.length + 1;

  return objects.map((object) =>
    object.parts ? object.parts.map(() => next++) : null,
  );
}

/** The positions of the triangles of one part */
export function partPositions(positions: Float32Array, part: ExportPart): Float32Array {
  return positions.subarray(
    part.triangleStart * 9,
    (part.triangleStart + part.triangleCount) * 9,
  );
}

/** The triangles of a set in one part, from the first one of the part */
export function partTriangles(
  triangles: Set<number> | null,
  part: ExportPart,
): Set<number> | null {
  if (!triangles) {
    return null;
  }

  const local = new Set<number>();

  for (const triangle of triangles) {
    if (
      triangle >= part.triangleStart &&
      triangle < part.triangleStart + part.triangleCount
    ) {
      local.add(triangle - part.triangleStart);
    }
  }

  return local;
}

function json(value: Record<string, unknown>): Uint8Array {
  return strToU8(`${JSON.stringify(value, null, 4)}\n`);
}

export default BambuFamilyExporter;
