/**
 * SlicyWeb
 * Sphere STL Of The Performance Tests (lot 160)
 *
 * Writes a binary STL of a sphere made of rings and segments: about
 * 2 x segments x (rings - 1) triangles, 50 bytes each. A sphere is the
 * hardest case of the analysis (every vertex lies on the hull,
 * PERFORMANCE_SPEC.md, Analysis Performance). The file is written in
 * pieces: the sphere of 10 million triangles (500 MB) never sits whole in
 * memory.
 */

import fs from "node:fs";

/** Rings and segments for about this number of triangles */
export function sphereSize(triangles: number): {
  rings: number;
  segments: number;
} {
  const segments = Math.round(Math.sqrt(triangles));

  return { segments, rings: Math.round(triangles / (2 * segments)) + 1 };
}

/** Writes the sphere (radius in mm) and returns its number of triangles */
export async function writeSphereStl(
  file: string,
  triangles: number,
  radius = 40,
): Promise<number> {
  const { rings, segments } = sphereSize(triangles);
  const count = 2 * segments * (rings - 2) + 2 * segments;
  const stream = fs.createWriteStream(file);
  const header = Buffer.alloc(84);

  header.write("SlicyWeb performance sphere", 0, "ascii");
  header.writeUInt32LE(count, 80);
  stream.write(header);

  // The same corner for each meeting of triangles: closed mesh, no hole
  const point = (ring: number, segment: number): number[] => {
    if (ring === 0 || ring === rings) {
      return [0, 0, ring === 0 ? radius : -radius];
    }

    const theta = (Math.PI * ring) / rings;
    const phi = (2 * Math.PI * (segment % segments)) / segments;

    return [
      radius * Math.sin(theta) * Math.cos(phi),
      radius * Math.sin(theta) * Math.sin(phi),
      radius * Math.cos(theta),
    ];
  };

  for (let ring = 0; ring < rings; ring++) {
    const triangles: number[][][] = [];

    for (let segment = 0; segment < segments; segment++) {
      const a = point(ring, segment);
      const b = point(ring, segment + 1);
      const c = point(ring + 1, segment + 1);
      const d = point(ring + 1, segment);

      // Outward order (counterclockwise seen from outside); the pole
      // rings have one triangle per segment
      if (ring !== 0) {
        triangles.push([a, d, b]);
      }

      if (ring !== rings - 1) {
        triangles.push([b, d, c]);
      }
    }

    const chunk = Buffer.alloc(triangles.length * 50);

    triangles.forEach((corners, index) => {
      let offset = index * 50 + 12; // the normal stays 0 (computed again)

      for (const corner of corners) {
        for (const value of corner) {
          chunk.writeFloatLE(value, offset);
          offset += 4;
        }
      }
    });

    if (!stream.write(chunk)) {
      await new Promise<void>((resolve) =>
        stream.once("drain", () => resolve()),
      );
    }
  }

  await new Promise<void>((resolve, reject) => {
    stream.end(() => resolve());
    stream.on("error", reject);
  });

  return count;
}
