/**
 * SlicyWeb
 * Slicer Export Test Data
 *
 * Requests of an export for the tests of lots 117 and 118: boxes placed on the
 * plate, with the analysis and the recommendation of the real engines,
 * and the printer, material and filament shipped in data/. Test data only.
 *
 * Based on:
 * - TEST_PLAN.md (Slicer Export, lot 117)
 */

import fs from "node:fs";
import path from "node:path";

import type {
  BambuMapping,
  CuraMapping,
  PrusaMapping,
} from "../../../src/schemas/SlicerMappingSchema";
import type { Transform } from "../../../src/types/Object3D";
import type { Recommendation } from "../../../src/types/Recommendation";
import type {
  ExportObject,
  ExportRequest,
  TargetSlicer,
} from "../../../src/types/SlicerExport";
import {
  analysisOf,
  box,
  filament,
  material,
  printer,
  recommendationOf,
} from "../project/projectTestData";

export const TEMPLATES = path.resolve(__dirname, "../../../data/templates");

export function mapping(): BambuMapping {
  return JSON.parse(
    fs.readFileSync(path.join(TEMPLATES, "bambu_family", "mapping.json"), "utf8"),
  ) as BambuMapping;
}

/** Transform of a box of height h, on the plate at (x, y) */
export function placed(x: number, y: number, h: number): Transform {
  return {
    position: { x, y, z: h / 2 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  };
}

export interface RequestOptions {
  slicer?: TargetSlicer;
  printerId?: string;
  materialId?: string;
  filamentId?: string | null;
  /** Boxes: name, size (mm), position of the center on the plate */
  boxes?: { name: string; size: number; x: number; y: number }[];
}

/** A request of export, the recommendations made by the real engines */
export function request(options: RequestOptions = {}): ExportRequest {
  const selected = {
    printer: printer(options.printerId ?? "creality_k1"),
    material: material(options.materialId ?? "pla"),
    filament:
      options.filamentId === null
        ? null
        : filament(options.filamentId ?? "bambu_pla_basic"),
  };
  const boxes = options.boxes ?? [{ name: "Cube", size: 20, x: 0, y: 0 }];
  const objects: ExportObject[] = boxes.map((item, index) => {
    const objectId = `object-${index + 1}`;
    const positions = box(item.size, item.size, item.size);
    const recommendation: Recommendation = recommendationOf(
      analysisOf(objectId, positions),
      selected,
    );

    return {
      objectId,
      name: item.name,
      transform: placed(item.x, item.y, item.size),
      positions,
      recommendation,
    };
  });

  return {
    slicer: options.slicer ?? "orcaslicer",
    name: "Plate",
    objects,
    hiddenCount: 0,
    ...selected,
  };
}

/** The same request, the profile of one object changed */
export function withProfile(
  value: ExportRequest,
  index: number,
  change: (profile: Recommendation["recommendedProfile"]) => void,
): ExportRequest {
  const copy = structuredClone(value);

  change(copy.objects[index].recommendation!.recommendedProfile);

  return copy;
}

/** The mapping file of the Cura family (lot 118) */
export function curaMapping(): CuraMapping {
  return JSON.parse(
    fs.readFileSync(path.join(TEMPLATES, "cura_family", "mapping.json"), "utf8"),
  ) as CuraMapping;
}

/** The mapping file of the Prusa family (lot 119) */
export function prusaMapping(): PrusaMapping {
  return JSON.parse(
    fs.readFileSync(path.join(TEMPLATES, "prusa_family", "mapping.json"), "utf8"),
  ) as PrusaMapping;
}
