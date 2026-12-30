/**
 * SlicyWeb
 * 3MF Files With Parts For The Tests (Phase 20, lot 190)
 *
 * A file of OrcaSlicer or Bambu Studio with one object made of parts (its
 * components, each part an object of its own) and the extruder of each
 * part in Metadata/model_settings.config, as these slicers write it (read
 * in their code, lot 190).
 */

import { strToU8, zipSync } from "fflate";

export interface PartSpec {
  name: string;
  /** Side of the cube of the part (mm), its corner raised by z (mm) */
  size: number;
  z: number;
  extruder: number;
}

function cubeMesh(size: number): string {
  const vertices: string[] = [];

  for (const z of [0, size]) {
    for (const [x, y] of [
      [0, 0],
      [size, 0],
      [size, size],
      [0, size],
    ]) {
      vertices.push(`<vertex x="${x}" y="${y}" z="${z}"/>`);
    }
  }

  const triangles = [
    [0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4],
    [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7],
  ].map(([v1, v2, v3]) => `<triangle v1="${v1}" v2="${v2}" v3="${v3}"/>`);

  return `<mesh><vertices>${vertices.join("")}</vertices><triangles>${triangles.join("")}</triangles></mesh>`;
}

/** One object "name" of these parts, on the plate at (100, 100) */
export function partsThreeMf(name: string, parts: PartSpec[]): Uint8Array {
  const resources = parts.map(
    (part, index) =>
      `<object id="${index + 2}" name="${part.name}" type="model">${cubeMesh(part.size)}</object>`,
  );
  const components = parts
    .map(
      (part, index) =>
        `<component objectid="${index + 2}" transform="1 0 0 0 1 0 0 0 1 0 0 ${part.z}"/>`,
    )
    .join("");
  const config =
    '<?xml version="1.0" encoding="UTF-8"?>\n<config>\n  <object id="1">\n' +
    `    <metadata key="name" value="${name}"/>\n    <metadata key="extruder" value="${parts[0].extruder}"/>\n` +
    parts
      .map(
        (part, index) =>
          `    <part id="${index + 2}" subtype="normal_part">\n      <metadata key="name" value="${part.name}"/>\n      <metadata key="extruder" value="${part.extruder}"/>\n    </part>\n`,
      )
      .join("") +
    "  </object>\n</config>\n";

  return zipSync({
    "[Content_Types].xml": strToU8(
      '<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n</Types>\n',
    ),
    "_rels/.rels": strToU8(
      '<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n <Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n</Relationships>\n',
    ),
    "3D/3dmodel.model": strToU8(
      `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n <metadata name="Application">OrcaSlicer-2.5.2</metadata>\n <resources>\n${resources.join("\n")}\n<object id="1" name="${name}" type="model"><components>${components}</components></object>\n </resources>\n <build>\n<item objectid="1" transform="1 0 0 0 1 0 0 0 1 100 100 0" printable="1"/>\n </build>\n</model>\n`,
    ),
    "Metadata/model_settings.config": strToU8(config),
  });
}
