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

import { toThreeMfTransform } from "../scene/ObjectTransform";
import type { CuraPrinter, CuraTarget } from "../schemas/SlicerMappingSchema";
import type {
  ExportFile,
  ExportRequest,
  MappedPlate,
} from "../types/SlicerExport";

import {
  CONTENT_TYPES,
  RELATIONSHIPS,
  meshXml,
  modelNumber,
  xmlText,
} from "./BambuFamilyExporter";

/** Namespace of the settings of Cura in a 3MF (libSavitar, Cura 5.13.0) */
export const CURA_NAMESPACE =
  "http://software.ultimaker.com/xml/cura/3mf/2015/10";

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

    request.objects.forEach((object, index) => {
      const id = index + 1;
      const transform = toThreeMfTransform(object.transform, offset)
        .map(modelNumber)
        .join(" ");
      const settings = plate.objects[index]?.settings ?? {};

      objects += `  <object id="${id}" name="${xmlText(object.name)}" type="model">\n`;
      objects += "   <metadatagroup>\n";

      for (const [key, value] of Object.entries(settings)) {
        objects += `    <metadata name="cura:${xmlText(key)}" preserve="true" type="xs:string">${xmlText(value)}</metadata>\n`;
      }

      objects += "   </metadatagroup>\n";
      objects += meshXml(object.positions);
      objects += "  </object>\n";
      items += `  <item objectid="${id}" transform="${transform}" printable="1"/>\n`;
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
