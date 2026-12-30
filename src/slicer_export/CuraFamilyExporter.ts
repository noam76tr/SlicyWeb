/**
 * SlicyWeb
 * Cura Family Exporter
 *
 * The files of Cura (SLICER_EXPORT_SPEC.md 2.2.0, Export Files, Cura
 * Family; read in ThreeMFReader.py, CuraProfileReader.py and
 * CuraContainerRegistry.py of Cura 5.13.0 and in libSavitar):
 * - <name>.3mf: the objects at their place (Placement Of The Objects) and
 *   the settings of each object, as metadata of the object in the
 *   namespace of Cura (<metadatagroup>, name "cura:<setting>"); Cura reads
 *   them from any 3MF, with File > Open File(s);
 * - <profile>.curaprofile: the settings of the whole plate, a custom
 *   profile of Cura (a zip with one quality_changes container) imported
 *   with Preferences > Configure Cura > Profiles > Import. Cura names it
 *   after the file. Lot 181 (decision 187, Q22 A): a stable profile, one
 *   per printer, filament and layer height ("SlicyWeb BIQU B1 PLA 0.20",
 *   CuraSettingsMapper.curaProfileName), imported once; "<name> -
 *   SlicyWeb" until lot 180. Not written when the printer has no
 *   definition in Cura (EXP_016).
 *
 * The profile names the quality definition and the quality type of the
 * printer in Cura (decision 47: names only, never the values of a profile
 * of Cura).
 *
 * The zip is written with fflate. Without Electron (KI-024 B).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.2.0
 * - DATA_SCHEMA.md 3.20.0 (Slicer Mapping Schema)
 */

import { strToU8, zipSync } from "fflate";

import { placedTriangles } from "../scene/MeshCut";
import { toThreeMfTransform } from "../scene/ObjectTransform";
import type { CuraPrinter, CuraTarget } from "../schemas/SlicerMappingSchema";
import type {
  ExportFile,
  ExportObject,
  ExportRequest,
  MappedPlate,
} from "../types/SlicerExport";

import {
  CONTENT_TYPES,
  RELATIONSHIPS,
  meshXml,
  modelNumber,
  partIdsOf,
  partPositions,
  xmlText,
} from "./BambuFamilyExporter";
import { supportsOf } from "./SettingsMapper";

/** Lot 190: the extruder of a mesh in Cura, from 0 (ThreeMFReader.py) */
export const CURA_EXTRUDER_KEY = "extruder_nr";

/** Namespace of the settings of Cura in a 3MF (libSavitar, Cura 5.13.0) */
export const CURA_NAMESPACE =
  "http://software.ultimaker.com/xml/cura/3mf/2015/10";

/**
 * Blockers of Cura (lot 182, decision 187, Q8 A): a box over each zone
 * left without support of an object with supports, a part that is not
 * printed and where Cura places no support ("anti_overhang_mesh", settable
 * per object; read from a 3MF by ThreeMFReader.py of Cura 5.13.0). Not
 * dropped on the plate ("drop_to_buildplate", read by ThreeMFReader.py).
 * Margin around the zone (mm) and largest number of blockers of a plate.
 */
export const CURA_BLOCKER_SETTINGS: Readonly<Record<string, string>> = {
  anti_overhang_mesh: "True",
  drop_to_buildplate: "False",
};
export const BLOCKER_MARGIN_MM = 1;
export const MAX_BLOCKERS = 500;

/** Name of a blocker in Cura (a file stays language-neutral) */
export const BLOCKER_NAME = "SlicyWeb support blocker";

interface Box {
  min: [number, number, number];
  max: [number, number, number];
}

/** Box on the plate of these triangles of the object, with the margin */
function zoneBox(placed: Float64Array, triangles: Uint32Array): Box {
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];

  for (const t of triangles) {
    for (let corner = 0; corner < 9; corner += 3) {
      for (let axis = 0; axis < 3; axis += 1) {
        const value = placed[t * 9 + corner + axis];

        min[axis] = Math.min(min[axis], value);
        max[axis] = Math.max(max[axis], value);
      }
    }
  }

  for (let axis = 0; axis < 3; axis += 1) {
    min[axis] -= BLOCKER_MARGIN_MM;
    max[axis] += BLOCKER_MARGIN_MM;
  }

  return { min, max };
}

function overlaps(a: Box, b: Box): boolean {
  return [0, 1, 2].every(
    (axis) => a.min[axis] < b.max[axis] && b.min[axis] < a.max[axis],
  );
}

/**
 * Boxes of the blockers of an object: one per zone left without support,
 * except a box that would cover a zone supported (the support stays)
 */
export function blockerBoxes(object: ExportObject): Box[] {
  const supports = supportsOf(object);

  if (!supports.zones || !object.supports || object.supports.blocked.length === 0) {
    return [];
  }

  const placed = placedTriangles(object.transform, object.positions);
  const kept = supports.zones.map((zone) => zoneBox(placed, zone));

  return object.supports.blocked
    .map((zone) => zoneBox(placed, zone))
    .filter((box) => !kept.some((other) => overlaps(box, other)));
}

/** The 12 triangles of a box, faces outwards */
function boxPositions({ min, max }: Box): Float32Array {
  const [x0, y0, z0] = min;
  const [x1, y1, z1] = max;
  const quads = [
    [[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]],
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
    [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]],
    [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]],
    [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]],
    [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]],
  ];
  const triangles: number[] = [];

  for (const [a, b, c, d] of quads) {
    triangles.push(...a, ...b, ...c, ...a, ...c, ...d);
  }

  return Float32Array.from(triangles);
}

/** Version of the profile format of Cura 5.13.0 ([general] version) */
const PROFILE_FORMAT_VERSION = 4;

/** Names of the files of an export of base name <name> */
export function curaFileNames(
  name: string,
  profileName: string,
): {
  model: string;
  profile: string;
} {
  return {
    model: `${name}.3mf`,
    // Lot 181 (Q22 A): the stable profile; Cura names it after the file
    profile: `${profileName}.curaprofile`,
  };
}

/** A value of the profile on one line */
function iniValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export class CuraFamilyExporter {
  public constructor(private readonly target: CuraTarget) {}

  /** The printer of Cura of the request, or null (EXP_016) */
  public printerOf(request: ExportRequest): CuraPrinter | null {
    return this.target.printers[request.printer.id] ?? null;
  }

  /** The files of the export, for the base name <name> */
  public build(
    request: ExportRequest,
    plate: MappedPlate,
    name: string,
  ): ExportFile[] {
    const profileName = plate.profileName ?? "";
    const fileNames = curaFileNames(name, profileName);
    const printer = this.printerOf(request);
    const files: ExportFile[] = [
      { name: fileNames.model, bytes: this.model(request, plate, name) },
    ];

    if (printer && plate.process && profileName) {
      files.push({
        name: fileNames.profile,
        bytes: this.profile(printer, plate.process, profileName),
      });
    }

    return files;
  }

  /** The profile: a zip with one quality_changes container */
  private profile(
    printer: CuraPrinter,
    values: Record<string, string>,
    name: string,
  ): Uint8Array {
    const lines = [
      "[general]",
      `version = ${PROFILE_FORMAT_VERSION}`,
      `name = ${iniValue(name)}`,
      `definition = ${printer.definition}`,
      "",
      "[metadata]",
      "type = quality_changes",
      `quality_type = ${printer.qualityType}`,
      `setting_version = ${this.target.settingVersion}`,
      "",
      "[values]",
      ...Object.entries(values).map(
        ([key, value]) => `${key} = ${iniValue(value)}`,
      ),
      "",
    ];

    return zipSync(
      { [`${printer.definition}_slicyweb`]: strToU8(lines.join("\n")) },
      { level: 6 },
    );
  }

  /** The 3MF: geometry, build items, settings of each object */
  private model(
    request: ExportRequest,
    plate: MappedPlate,
    title: string,
  ): Uint8Array {
    // The center of the plate of SlicyWeb, from the front left corner of
    // the build volume of SlicyWeb (Q10 A). Cura takes away half of its
    // own plate size (ThreeMFReader.py): when it differs, the objects are
    // shifted, EXP_017 (decision 130)
    const offset = {
      x: request.printer.buildVolume.x / 2,
      y: request.printer.buildVolume.y / 2,
      z: 0,
    };
    const metadata: [string, string][] = [
      ["Application", "SlicyWeb"],
      ["Designer", "SlicyWeb"],
      ["Title", title],
    ];

    let objects = "";
    let items = "";
    // Lot 190 (Q36 A): with the extruders, each part is a mesh of the
    // group of its object, with the settings of the object and its
    // extruder (the settings of a group are not those of its meshes)
    const partIds: (number[] | null)[] = plate.extruders
      ? partIdsOf(request.objects)
      : request.objects.map(() => null);
    const metadataGroup = (settings: Record<string, string>): string =>
      "   <metadatagroup>\n" +
      Object.entries(settings)
        .map(
          ([key, value]) =>
            `    <metadata name="cura:${xmlText(key)}" preserve="true" type="xs:string">${xmlText(value)}</metadata>\n`,
        )
        .join("") +
      "   </metadatagroup>\n";
    const extruderOf = (slot: number | undefined): Record<string, string> =>
      plate.extruders ? { [CURA_EXTRUDER_KEY]: String((slot ?? 1) - 1) } : {};

    request.objects.forEach((object, index) => {
      const id = index + 1;
      const transform = toThreeMfTransform(object.transform, offset)
        .map(modelNumber)
        .join(" ");
      const settings = plate.objects[index]?.settings ?? {};
      const ids = partIds[index];

      if (object.parts && ids) {
        object.parts.forEach((part, partIndex) => {
          objects += `  <object id="${ids[partIndex]}" name="${xmlText(part.name ?? object.name)}" type="model">\n`;
          objects += metadataGroup({ ...settings, ...extruderOf(part.filamentSlot) });
          objects += meshXml(partPositions(object.positions, part));
          objects += "  </object>\n";
        });
        objects += `  <object id="${id}" name="${xmlText(object.name)}" type="model">\n`;
        objects += "   <components>\n";
        objects += ids.map((partId) => `    <component objectid="${partId}"/>\n`).join("");
        objects += "   </components>\n";
        objects += "  </object>\n";
      } else {
        objects += `  <object id="${id}" name="${xmlText(object.name)}" type="model">\n`;
        objects += metadataGroup({ ...settings, ...extruderOf(object.filamentSlot) });
        objects += meshXml(object.positions);
        objects += "  </object>\n";
      }

      items += `  <item objectid="${id}" transform="${transform}" printable="1"/>\n`;
    });
    const firstBlockerId =
      Math.max(request.objects.length, ...partIds.flatMap((ids) => ids ?? [])) + 1;

    // Lot 182 (Q8 A): blockers on the zones left without support, placed
    // on the plate (the box is drawn where it stands)
    const place = toThreeMfTransform(
      {
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
      },
      offset,
    )
      .map(modelNumber)
      .join(" ");
    const boxes = request.objects
      .flatMap((object) => blockerBoxes(object))
      .slice(0, MAX_BLOCKERS);

    boxes.forEach((box, index) => {
      const id = firstBlockerId + index;

      objects += `  <object id="${id}" name="${xmlText(BLOCKER_NAME)}" type="model">\n`;
      objects += "   <metadatagroup>\n";

      for (const [key, value] of Object.entries(CURA_BLOCKER_SETTINGS)) {
        objects += `    <metadata name="cura:${key}" preserve="true" type="xs:string">${value}</metadata>\n`;
      }

      objects += "   </metadatagroup>\n";
      objects += meshXml(boxPositions(box));
      objects += "  </object>\n";
      items += `  <item objectid="${id}" transform="${place}" printable="1"/>\n`;
    });

    const model =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      `<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:cura="${CURA_NAMESPACE}">\n` +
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

    return zipSync(
      {
        "[Content_Types].xml": strToU8(CONTENT_TYPES),
        "_rels/.rels": strToU8(RELATIONSHIPS),
        "3D/3dmodel.model": strToU8(model),
      },
      { level: 6 },
    );
  }
}

export default CuraFamilyExporter;
