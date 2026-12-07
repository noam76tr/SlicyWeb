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
 * - <name> - filament.json and <name> - process.json: two profiles of the
 *   user, imported with File > Import > Import Configs; each inherits from
 *   a profile of the slicer named by its name (decision 47: names only,
 *   never the values of a slicer profile). Not written when the printer
 *   (or the filament family) has no profile name in the slicer (EXP_016).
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
  ExportRequest,
  MappedPlate,
} from "../types/SlicerExport";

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
  process: string;
} {
  return {
    model: `${name}.3mf`,
    filament: `${name} - filament.json`,
    process: `${name} - process.json`,
  };
}

/** Name of the two profiles in the slicer */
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
export function meshXml(positions: Float32Array): string {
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
      triangles.push(`     <triangle v1="${a}" v2="${b}" v3="${c}"/>`);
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

    if (plate.process && plate.processProfile) {
      files.push({
        name: fileNames.process,
        bytes: json({
          type: "process",
          name: preset,
          inherits: plate.processProfile,
          from: "User",
          version: this.target.presetVersion,
          print_settings_id: preset,
          ...plate.process,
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
        meshXml(object.positions) +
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

    config += "</config>\n";

    return zipSync(
      {
        "[Content_Types].xml": strToU8(CONTENT_TYPES),
        "_rels/.rels": strToU8(RELATIONSHIPS),
        "3D/3dmodel.model": strToU8(model),
        "Metadata/model_settings.config": strToU8(config),
      },
      { level: 6 },
    );
  }
}

function json(value: Record<string, unknown>): Uint8Array {
  return strToU8(`${JSON.stringify(value, null, 4)}\n`);
}

export default BambuFamilyExporter;
