/**
 * SlicyWeb
 * A 3MF File With Painted Colors For The Tests (Phase 20, lot 191)
 *
 * A cube of OrcaSlicer painted as this slicer writes it (read in its code,
 * lot 191): paint_color on each painted triangle (TriangleSelector.cpp,
 * "8" filament 2, "0C" filament 3), and the filaments of the project in
 * Metadata/project_settings.config (filament_colour, filament_type).
 */

import { strToU8, zipSync } from "fflate";

/** The triangles of the cube: bottom 0-1, top 2-3, front 4-5, right 6-7, back 8-9, left 10-11 */
const TRIANGLES = [
  [0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4],
  [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7],
];

export interface PaintedCubeSpec {
  name: string;
  size: number;
  /** Text of each painted triangle, by its index (see TRIANGLES) */
  paint: Record<number, string>;
  /** Colors of the filaments of the file, filament 1 first */
  colors: string[];
}

/** A painted cube on the plate at (100, 100) */
export function paintedThreeMf(spec: PaintedCubeSpec): Uint8Array {
  const vertices: string[] = [];

  for (const z of [0, spec.size]) {
    for (const [x, y] of [
      [0, 0],
      [spec.size, 0],
      [spec.size, spec.size],
      [0, spec.size],
    ]) {
      vertices.push(`<vertex x="${x}" y="${y}" z="${z}"/>`);
    }
  }

  const triangles = TRIANGLES.map(([v1, v2, v3], index) => {
    const paint = spec.paint[index] ? ` paint_color="${spec.paint[index]}"` : "";

    return `<triangle v1="${v1}" v2="${v2}" v3="${v3}"${paint}/>`;
  });
  const settings = JSON.stringify(
    {
      filament_colour: spec.colors,
      filament_type: spec.colors.map(() => "PLA"),
    },
    null,
    4,
  );

  return zipSync({
    "[Content_Types].xml": strToU8(
      '<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n <Default Extension="config" ContentType="text/xml"/>\n</Types>\n',
    ),
    "_rels/.rels": strToU8(
      '<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n <Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n</Relationships>\n',
    ),
    "3D/3dmodel.model": strToU8(
      `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n <metadata name="Application">OrcaSlicer-2.5.2</metadata>\n <resources>\n<object id="1" name="${spec.name}" type="model"><mesh><vertices>${vertices.join("")}</vertices><triangles>${triangles.join("")}</triangles></mesh></object>\n </resources>\n <build>\n<item objectid="1" transform="1 0 0 0 1 0 0 0 1 100 100 0" printable="1"/>\n </build>\n</model>\n`,
    ),
    "Metadata/project_settings.config": strToU8(settings),
  });
}
