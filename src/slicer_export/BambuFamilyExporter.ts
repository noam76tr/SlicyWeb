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
  ExportRequest,
  MappedObject,
  MappedPlate,
} from "../types/SlicerExport";

import { heightNumber } from "./ExpertSettings";
import { supportsOf } from "./SettingsMapper";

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

export function meshXml(
  positions: Float32Array,
  paint?: { attribute: string; triangles: Set<number> | null },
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
      const painted = paint?.triangles?.has(offset / 9)
        ? ` ${paint.attribute}="${PAINT_ENFORCER}"`
        : "";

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

    request.objects.forEach((object, index) => {
      const id = index + 1;
      const transform = toThreeMfTransform(object.transform, offset)
        .map(modelNumber)
        .join(" ");

      objects +=
        `  <object id="${id}" name="${xmlText(object.name)}" type="model">\n` +
        meshXml(object.positions, {
          attribute: PAINT_SUPPORTS_ATTRIBUTE,
          triangles: paintedTriangles(object),
        }) +
        "  </object>\n";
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

    plate.objects.forEach((object, index) => {
      const id = index + 1;

      config += `  <object id="${id}">\n`;
      config += `    <metadata key="name" value="${xmlText(object.name)}"/>\n`;

      for (const [key, value] of Object.entries(object.settings)) {
        config += `    <metadata key="${xmlText(key)}" value="${xmlText(value)}"/>\n`;
      }

      config += `    <part id="${id}" subtype="normal_part">\n`;
      config += `      <metadata key="name" value="${xmlText(object.name)}"/>\n`;
      config += "    </part>\n  </object>\n";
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

function json(value: Record<string, unknown>): Uint8Array {
  return strToU8(`${JSON.stringify(value, null, 4)}\n`);
}

export default BambuFamilyExporter;
