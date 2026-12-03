/**
 * SlicyWeb
 * 3MF Files With Plates (tests)
 *
 * Builds a 3MF file as Bambu Studio and OrcaSlicer write it, with its
 * plates in Metadata/model_settings.config (lot 135, ADR-044; decision
 * 145 of Noam, Q17 A). Each object is a cube; one build item per object,
 * moved by its transform. Used by the unit tests and the e2e tests.
 *
 * Based on:
 * - IMPORT_EXPORT_SPEC.md 3.10.0 (3MF Reading, Plates Of Bambu Studio And
 *   OrcaSlicer)
 */

import { strToU8, zipSync } from "fflate";

export interface PlateObject {
  name: string;
  /** Side of the cube, in mm */
  size: number;
  /** Place of the corner of the cube, in mm */
  x: number;
  y: number;
}

export interface PlateSpec {
  /** Name of the plate in the slicer; "" when none */
  name: string;
  objects: PlateObject[];
}

export interface PlatesOptions {
  /** Objects on no plate (Q4 A) */
  unplaced?: PlateObject[];
  /** model_settings.config written as is (unreadable plates…) */
  config?: string;
}

function escape(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cube(id: number, object: PlateObject): string {
  const s = object.size;
  const vertices: string[] = [];

  for (const z of [0, s]) {
    for (const [x, y] of [
      [0, 0],
      [s, 0],
      [s, s],
      [0, s],
    ]) {
      vertices.push(`<vertex x="${x}" y="${y}" z="${z}"/>`);
    }
  }

  const triangles = [
    [0, 2, 1],
    [0, 3, 2],
    [4, 5, 6],
    [4, 6, 7],
    [0, 1, 5],
    [0, 5, 4],
    [1, 2, 6],
    [1, 6, 5],
    [2, 3, 7],
    [2, 7, 6],
    [3, 0, 4],
    [3, 4, 7],
  ].map(([v1, v2, v3]) => `<triangle v1="${v1}" v2="${v2}" v3="${v3}"/>`);

  return `<object id="${id}" name="${escape(object.name)}" type="model"><mesh><vertices>${vertices.join("")}</vertices><triangles>${triangles.join("")}</triangles></mesh></object>`;
}

/** model_settings.config of these plates; objects numbered from 1 */
export function platesConfig(plates: PlateSpec[], unplaced: PlateObject[] = []): string {
  const all = [...plates.flatMap((plate) => plate.objects), ...unplaced];
  const objects = all.map(
    (object, index) =>
      `  <object id="${index + 1}">\n    <metadata key="name" value="${escape(object.name)}"/>\n    <metadata key="extruder" value="1"/>\n    <part id="1" subtype="normal_part">\n      <metadata key="name" value="${escape(object.name)}"/>\n    </part>\n  </object>\n`,
  );
  let next = 0;
  const plateTags = plates.map((plate, index) => {
    const instances = plate.objects.map(() => {
      next += 1;
      return `    <model_instance>\n      <metadata key="object_id" value="${next}"/>\n      <metadata key="instance_id" value="0"/>\n      <metadata key="identify_id" value="${100 + next}"/>\n    </model_instance>\n`;
    });

    return `  <plate>\n    <metadata key="plater_id" value="${index + 1}"/>\n    <metadata key="plater_name" value="${escape(plate.name)}"/>\n    <metadata key="locked" value="false"/>\n    <metadata key="thumbnail_file" value="Metadata/plate_${index + 1}.png"/>\n${instances.join("")}  </plate>\n`;
  });
  const assemble = all.map(
    (object, index) =>
      `   <assemble_item object_id="${index + 1}" instance_id="0" transform="1 0 0 0 1 0 0 0 1 ${object.x} ${object.y} 0" offset="0 0 0" />\n`,
  );

  return `<?xml version="1.0" encoding="UTF-8"?>\n<config>\n${objects.join("")}${plateTags.join("")}  <assemble>\n${assemble.join("")}  </assemble>\n</config>\n`;
}

/** A 3MF file of Bambu Studio or OrcaSlicer with these plates */
export function platesThreeMf(
  plates: PlateSpec[],
  options: PlatesOptions = {},
): Uint8Array {
  const all = [
    ...plates.flatMap((plate) => plate.objects),
    ...(options.unplaced ?? []),
  ];
  const resources = all.map((object, index) => cube(index + 1, object));
  const items = all.map(
    (object, index) =>
      `<item objectid="${index + 1}" transform="1 0 0 0 1 0 0 0 1 ${object.x} ${object.y} 0" printable="1"/>`,
  );

  return zipSync({
    "[Content_Types].xml": strToU8(
      '<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n <Default Extension="png" ContentType="image/png"/>\n</Types>\n',
    ),
    "_rels/.rels": strToU8(
      '<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n <Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n</Relationships>\n',
    ),
    "3D/3dmodel.model": strToU8(
      `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n <metadata name="Application">BambuStudio-01.10.02.76</metadata>\n <resources>\n${resources.join("\n")}\n </resources>\n <build>\n${items.join("\n")}\n </build>\n</model>\n`,
    ),
    "Metadata/model_settings.config": strToU8(
      options.config ?? platesConfig(plates, options.unplaced),
    ),
  });
}
