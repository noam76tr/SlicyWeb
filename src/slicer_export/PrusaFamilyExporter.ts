/**
 * SlicyWeb
 * Prusa Family Exporter
 *
 * The file of PrusaSlicer (SLICER_EXPORT_SPEC.md 2.3.0, Export Files,
 * Prusa Family; read in 3mf.cpp and Plater.cpp of PrusaSlicer 2.9.2):
 * <name>.3mf only (lot 115, Q28 A), opened with File > Import > Import
 * STL/3MF/STEP/OBJ/AMF (Ctrl+I):
 * - 3D/3dmodel.model: the geometry, the build items, the metadata
 *   slic3rpe:Version3mf (the transforms stay those of the items);
 * - Metadata/Slic3r_PE_model.config: the settings of each object
 *   (metadata type "object") and its one volume (all its triangles).
 *
 * No Metadata/Slic3r_PE.config: PrusaSlicer would load it over its factory
 * values. Without it, the file is not a project: PrusaSlicer keeps the
 * profiles chosen by the user and centers the group of objects on its
 * plate, each object keeping its place in the group (Plater.cpp,
 * center_instances_around_point).
 *
 * The zip is written with fflate. Without Electron (KI-024 B).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.3.0
 * - DATA_SCHEMA.md 3.21.0 (Prusa Mapping File)
 */

import { strToU8, zipSync } from "fflate";

import { toThreeMfTransform } from "../scene/ObjectTransform";
import {
  MAX_PRUSA_PAINT_STATE,
  highestPaintState,
  mapPaintStates,
} from "../scene/PaintCodec";
import type { PrusaTarget } from "../schemas/SlicerMappingSchema";
import type {
  ExportFile,
  ExportRequest,
  MappedPlate,
} from "../types/SlicerExport";

import {
  CONTENT_TYPES,
  RELATIONSHIPS,
  keptTriangleCounts,
  layerConfigRanges,
  layerHeightsProfile,
  meshXml,
  paintCodes,
  paintedTriangles,
  modelNumber,
  xmlText,
} from "./BambuFamilyExporter";

/** Painting of the zones of support for PrusaSlicer (3mf.cpp, lot 182) */
export const PRUSA_PAINT_SUPPORTS_ATTRIBUTE = "slic3rpe:custom_supports";

/**
 * Lot 191 (Q22 A): the painted colors for PrusaSlicer (3mf.cpp,
 * "slic3rpe:mmu_segmentation", same text as OrcaSlicer)
 */
export const PRUSA_PAINT_COLOR_ATTRIBUTE = "slic3rpe:mmu_segmentation";

/**
 * Lot 191: PrusaSlicer reads 15 extruders at most (TriangleSelector.hpp,
 * EnforcerBlockerType::Extruder15); a state above is the slot 1
 */
export function prusaPaintCodes(
  codes: Map<number, string> | null,
): Map<number, string> | null {
  if (!codes) {
    return null;
  }

  const kept = new Map<number, string>();

  for (const [triangle, code] of codes) {
    const text =
      highestPaintState(code) <= MAX_PRUSA_PAINT_STATE
        ? code
        : mapPaintStates(code, (state) => (state > MAX_PRUSA_PAINT_STATE ? 1 : state));

    if (text) {
      kept.set(triangle, text);
    }
  }

  return kept.size > 0 ? kept : null;
}

/** Lot 190: the extruder of an object or a volume (from 1) */
export const PRUSA_EXTRUDER_KEY = "extruder";

/** Namespace of the metadata of PrusaSlicer in a 3MF */
export const SLIC3RPE_NAMESPACE = "http://schemas.slic3r.org/3mf/2017/06";

/** Names of the files of an export of base name <name> */
export function prusaFileNames(name: string): { model: string } {
  return { model: `${name}.3mf` };
}

/** File of the variable layer heights of PrusaSlicer (lot 183) */
export const PRUSA_LAYER_HEIGHTS_FILE = "Metadata/Slic3r_PE_layer_heights_profile.txt";

/** File of the height ranges of PrusaSlicer (lot 183) */
export const PRUSA_LAYER_RANGES_FILE = "Metadata/Prusa_Slicer_layer_config_ranges.xml";

export class PrusaFamilyExporter {
  public constructor(private readonly target: PrusaTarget) {}

  /** The files of the export, for the base name <name> */
  public build(
    request: ExportRequest,
    plate: MappedPlate,
    name: string,
  ): ExportFile[] {
    return [
      {
        name: prusaFileNames(name).model,
        bytes: this.model(request, plate, name),
      },
    ];
  }

  /** The 3MF: geometry, build items, settings of each object */
  private model(
    request: ExportRequest,
    plate: MappedPlate,
    title: string,
  ): Uint8Array {
    // The place of each object on the plate of SlicyWeb (Q10 A);
    // PrusaSlicer then centers the group on its own plate
    const offset = {
      x: request.printer.buildVolume.x / 2,
      y: request.printer.buildVolume.y / 2,
      z: 0,
    };
    const metadata: [string, string][] = [
      ["slic3rpe:Version3mf", String(this.target.version3mf)],
      ["Application", "SlicyWeb"],
      ["Designer", "SlicyWeb"],
      ["Title", title],
    ];

    let objects = "";
    let items = "";
    let config = '<?xml version="1.0" encoding="UTF-8"?>\n<config>\n';

    request.objects.forEach((object, index) => {
      const id = index + 1;
      const transform = toThreeMfTransform(object.transform, offset)
        .map(modelNumber)
        .join(" ");
      // Lot 182 (Q7 A): the zones of support painted
      // and lot 191 (Q22 A) the painted colors
      const mesh = meshXml(
        object.positions,
        {
          attribute: PRUSA_PAINT_SUPPORTS_ATTRIBUTE,
          triangles: paintedTriangles(object),
        },
        { attribute: PRUSA_PAINT_COLOR_ATTRIBUTE, codes: prusaPaintCodes(paintCodes(object)) },
      );
      const triangles = mesh.split("<triangle ").length - 1;
      const settings = plate.objects[index]?.settings ?? {};

      objects +=
        `  <object id="${id}" name="${xmlText(object.name)}" type="model">\n` +
        mesh +
        "  </object>\n";
      items += `  <item objectid="${id}" transform="${transform}" printable="1"/>\n`;

      config += ` <object id="${id}" instances_count="1">\n`;
      config += `  <metadata type="object" key="name" value="${xmlText(object.name)}"/>\n`;

      for (const [key, value] of Object.entries(settings)) {
        config += `  <metadata type="object" key="${xmlText(key)}" value="${xmlText(value)}"/>\n`;
      }

      // Lot 190 (Q35 A): the extruder of each part (3mf.cpp, volume
      // metadata read in the config of the volume)
      const multiple = (request.filamentSlots?.length ?? 1) > 1;
      const slot = object.parts?.[0]?.filamentSlot ?? object.filamentSlot ?? 1;

      if (multiple) {
        config += `  <metadata type="object" key="${PRUSA_EXTRUDER_KEY}" value="${slot}"/>\n`;
      }

      if (object.parts) {
        const counts = keptTriangleCounts(object.positions, object.parts);
        let first = 0;

        object.parts.forEach((part, partIndex) => {
          const count = counts[partIndex];

          if (count === 0) {
            return;
          }

          config += `  <volume firstid="${first}" lastid="${first + count - 1}">\n`;
          config += `   <metadata type="volume" key="name" value="${xmlText(part.name ?? object.name)}"/>\n`;
          config += `   <metadata type="volume" key="${PRUSA_EXTRUDER_KEY}" value="${multiple ? part.filamentSlot : 1}"/>\n`;
          config += "  </volume>\n";
          first += count;
        });
        config += " </object>\n";
      } else {
        config += `  <volume firstid="0" lastid="${Math.max(triangles - 1, 0)}">\n`;
        config += `   <metadata type="volume" key="name" value="${xmlText(object.name)}"/>\n`;

        if (multiple) {
          config += `   <metadata type="volume" key="${PRUSA_EXTRUDER_KEY}" value="${slot}"/>\n`;
        }

        config += "  </volume>\n </object>\n";
      }
    });

    config += "</config>\n";

    const model =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      `<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:slic3rpe="${SLIC3RPE_NAMESPACE}">\n` +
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

    const heights = layerHeightsProfile(plate.objects);
    const ranges = layerConfigRanges(plate.objects);

    return zipSync(
      {
        "[Content_Types].xml": strToU8(CONTENT_TYPES),
        "_rels/.rels": strToU8(RELATIONSHIPS),
        "3D/3dmodel.model": strToU8(model),
        "Metadata/Slic3r_PE_model.config": strToU8(config),
        // Lot 183 (Q15, Q17 A): variable layers and height ranges, read at
        // the import (3mf.cpp, before and without Slic3r_PE.config)
        ...(heights ? { [PRUSA_LAYER_HEIGHTS_FILE]: strToU8(heights) } : {}),
        ...(ranges ? { [PRUSA_LAYER_RANGES_FILE]: strToU8(ranges) } : {}),
      },
      { level: 6 },
    );
  }
}

export default PrusaFamilyExporter;
