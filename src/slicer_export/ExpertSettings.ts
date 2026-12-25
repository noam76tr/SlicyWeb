/**
 * SlicyWeb
 * Expert Settings
 *
 * Phase 19, subject 4 (lot 183, ADR-049; decision 187 of Noam, Q14 to Q20
 * A): the expert settings of one object, computed at the export from the
 * object as it is printed (rotation and scale applied, its bottom at
 * Z = 0, the part of a sunk object above the plate only):
 * - seam (Q14): in a corner for a mechanical part, at the back for a
 *   figurine, a miniature, a vase or a decorative object; scarf joint for
 *   the last ones
 * - variable layer height (Q15): thinner layers on the gentle slopes and
 *   the curves, between the thinnest layer of the nozzle and the layer
 *   height of the object
 * - ironing of the highest top only (Q16), when a flat top at the top of
 *   the object covers at least 15 % of its footprint; never for a figurine
 *   or a miniature
 * - stronger walls (Q17): 2 walls more in the height ranges where the
 *   object is thin (thickness of its section under 2 mm) or narrow (a
 *   section under a quarter of the largest one above it)
 * - small part (Q18): footprint under 15 x 15 mm, or each layer shorter
 *   than the minimum layer time: the speed of the outer wall halved
 * - precise outer wall (Q19): mechanical parts (OrcaSlicer)
 *
 * Only choices and computations of SlicyWeb (Q20 A, decision 47): never a
 * value of a slicer profile. Nothing for an object in vase mode (one
 * continuous wall, constant layers).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.8.0 (Expert Settings)
 * - DECISIONS.md (ADR-049)
 */

import { RECOMMENDATION_LIMITS } from "../constants/RecommendationConstants";
import type { ExpertCode } from "../constants/SlicerExportConstants";
import { placedTriangles } from "../scene/MeshCut";
import type { ClassificationCategory } from "../types/Classification";
import type { ExportObject } from "../types/SlicerExport";

/** Seam in a corner (aligned) for these categories (Q14 A) */
export const CORNER_SEAM_CATEGORIES: readonly ClassificationCategory[] = [
  "mechanical_part",
  "gear",
  "bracket",
  "tool",
  "structural_part",
  "functional_part",
  "enclosure",
  "container",
];

/** Seam at the back and scarf joint for these categories (Q14 A) */
export const BACK_SEAM_CATEGORIES: readonly ClassificationCategory[] = [
  "figurine",
  "miniature",
  "vase",
  "decorative_object",
  "articulated_model",
];

/** Never ironed (Q16 A: never for a figurine) */
export const NO_IRONING_CATEGORIES: readonly ClassificationCategory[] = [
  "figurine",
  "miniature",
];

/** A flat top covering this share of the footprint is ironed (Q16 A) */
export const IRONING_TOP_SHARE = 0.15;

/** A face whose normal is this close to vertical is flat (cos 5 degrees) */
export const FLAT_NORMAL_Z = 0.996;

/** Faces within this distance of the top belong to the highest top (mm) */
export const TOP_TOLERANCE_MM = 0.05;

/** Footprint of a small part, under this width and this depth (Q18 A) */
export const SMALL_PART_MM = 15;

/**
 * A thin or narrow section is fragile only where the walls go up: a
 * section this far below or above differs by this share of its area at
 * most (a stem, a thin wall; not the cap of a rounded object)
 */
export const STEADY_DISTANCE_MM = 1;
export const STEADY_SHARE = 0.3;

/** Thickness of a section under which the object is thin (mm, Q17 A) */
export const FRAGILE_THICKNESS_MM = 2;

/**
 * A section narrower than this share of the largest section above it is
 * narrow (Q17 A)
 */
export const NARROW_SHARE = 0.25;

/** Walls added in a fragile range (Q17 A) */
export const EXTRA_WALLS = 2;

/** A fragile range is widened by this margin, below and above (mm) */
export const FRAGILE_MARGIN_MM = 1;

/** Fragile over this share of the height: the whole object (Q17 A) */
export const WHOLE_OBJECT_SHARE = 0.9;

/** Thinnest variable layer: a quarter of the nozzle, 0.08 mm at least */
export const THINNEST_LAYER_NOZZLE_RATIO = 0.25;

/**
 * Highest step of the stair on a slope, as a share of the layer height of
 * the object: a slope where a layer would make a higher step gets
 * thinner layers (Q15 A)
 */
export const CUSP_SHARE = 0.5;

/** Height of a band of the variable layer computation (mm) */
export const LAYER_BAND_MM = 0.05;

/** Sections of the object, at most (thickness and narrow parts) */
export const MAX_SECTIONS = 400;

/** Smallest distance between two sections (mm) */
export const SECTION_STEP_MM = 0.5;

/** Length of the scarf joint for Cura: 10 nozzle widths (Q14 A) */
export const SCARF_LENGTH_NOZZLES = 10;

/** A height range of the object (mm, from its bottom) */
export interface HeightRange {
  minZ: number;
  maxZ: number;
}

/** The expert settings of one object */
export interface ExpertPlan {
  /** Seam: in a corner, at the back, or the one of the slicer (null) */
  seam: "corner" | "back" | null;
  /** Scarf joint (smooth surfaces) */
  scarf: boolean;
  /**
   * Variable layer height: [z, height, z, height, …] from the bottom of
   * the object (mm), as the slicers store it; null for constant layers
   */
  layerProfile: number[] | null;
  /** Ironing of the highest top only */
  ironing: boolean;
  /** Height ranges with 2 walls more (empty: none) */
  fragileRanges: HeightRange[];
  /** 2 walls more on the whole object (fragile almost everywhere) */
  strongerObject: boolean;
  /** Small part: speed of the outer wall halved */
  smallPart: boolean;
  /** Precise outer wall (mechanical part) */
  preciseWall: boolean;
  /** Height of the object as printed (mm) */
  height: number;
}

/** Nothing expert: the object in vase mode, or an empty mesh */
const NONE: ExpertPlan = {
  seam: null,
  scarf: false,
  layerProfile: null,
  ironing: false,
  fragileRanges: [],
  strongerObject: false,
  smallPart: false,
  preciseWall: false,
  height: 0,
};

/** Codes of the expert settings shown by the report (Expert Settings) */
export type { ExpertCode };

/** The codes of a plan, in the order of the report */
export function expertCodes(plan: ExpertPlan): ExpertCode[] {
  const codes: ExpertCode[] = [];

  if (plan.seam === "corner") codes.push("seamCorner");
  if (plan.seam === "back") codes.push("seamBack");
  if (plan.scarf) codes.push("scarf");
  if (plan.layerProfile) codes.push("variableLayers");
  if (plan.ironing) codes.push("ironing");
  if (plan.strongerObject || plan.fragileRanges.length > 0) {
    codes.push("strongerWalls");
  }
  if (plan.smallPart) codes.push("smallPart");
  if (plan.preciseWall) codes.push("preciseWall");

  return codes;
}

/**
 * Number with at most 6 decimals, as the vertices of the 3MF: the last
 * height of a layer profile must be the height of the object within
 * 0.001 mm, or the slicer drops the profile (PrintObject::
 * update_layer_height_profile of OrcaSlicer and PrusaSlicer)
 */
export function heightNumber(value: number): string {
  const rounded = Math.round(value * 1e6) / 1e6;

  return Object.is(rounded, -0) ? "0" : String(rounded);
}

/** The thinnest variable layer for a nozzle (mm) */
export function thinnestLayer(nozzle: number): number {
  return Math.max(
    RECOMMENDATION_LIMITS.LAYER_HEIGHT_MIN,
    Math.round(nozzle * THINNEST_LAYER_NOZZLE_RATIO * 100) / 100,
  );
}

/** Corners of the object as printed: its bottom at Z = 0 */
function printedTriangles(object: ExportObject): {
  placed: Float64Array;
  min: [number, number, number];
  max: [number, number, number];
} {
  const placed = placedTriangles(object.transform, object.positions);
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];

  for (let i = 0; i < placed.length; i += 3) {
    for (let axis = 0; axis < 3; axis += 1) {
      const value = placed[i + axis];

      if (value < min[axis]) min[axis] = value;
      if (value > max[axis]) max[axis] = value;
    }
  }

  for (let i = 2; i < placed.length; i += 3) {
    placed[i] -= min[2];
  }

  max[2] -= min[2];
  min[2] = 0;

  return { placed, min, max };
}

/** Unit normal of triangle t (zero for a degenerate triangle) and area */
function normalOf(
  placed: Float64Array,
  t: number,
): { nx: number; ny: number; nz: number; area: number } {
  const o = t * 9;
  const ux = placed[o + 3] - placed[o];
  const uy = placed[o + 4] - placed[o + 1];
  const uz = placed[o + 5] - placed[o + 2];
  const vx = placed[o + 6] - placed[o];
  const vy = placed[o + 7] - placed[o + 1];
  const vz = placed[o + 8] - placed[o + 2];
  const cx = uy * vz - uz * vy;
  const cy = uz * vx - ux * vz;
  const cz = ux * vy - uy * vx;
  const length = Math.hypot(cx, cy, cz);

  if (length === 0) {
    return { nx: 0, ny: 0, nz: 0, area: 0 };
  }

  return { nx: cx / length, ny: cy / length, nz: cz / length, area: length / 2 };
}

/** Area and outline length of the section of the object at height z */
export interface Section {
  z: number;
  area: number;
  perimeter: number;
}

/**
 * Sections of the object at regular heights. Each triangle crossed by the
 * plane gives a segment, turned so that the inside of the object is on
 * its left (from the normal of the triangle): the sum of the shoelace
 * terms is the area of the section, holes removed.
 */
export function sections(placed: Float64Array, height: number): Section[] {
  if (height <= 0) {
    return [];
  }

  const step = Math.max(SECTION_STEP_MM, height / MAX_SECTIONS);
  const count = Math.max(1, Math.floor(height / step));
  const result: Section[] = [];

  for (let k = 0; k < count; k += 1) {
    result.push({ z: (k + 0.5) * (height / count), area: 0, perimeter: 0 });
  }

  const triangles = placed.length / 9;
  const points: number[] = [];

  for (let t = 0; t < triangles; t += 1) {
    const o = t * 9;
    const z0 = placed[o + 2];
    const z1 = placed[o + 5];
    const z2 = placed[o + 8];
    const low = Math.min(z0, z1, z2);
    const high = Math.max(z0, z1, z2);
    const first = Math.max(0, Math.ceil(low / (height / count) - 0.5));
    const last = Math.min(count - 1, Math.floor(high / (height / count) - 0.5));

    if (first > last) {
      continue;
    }

    const { nx, ny } = normalOf(placed, t);

    for (let k = first; k <= last; k += 1) {
      const z = result[k].z;

      points.length = 0;

      for (let e = 0; e < 3; e += 1) {
        const a = o + e * 3;
        const b = o + ((e + 1) % 3) * 3;
        const za = placed[a + 2];
        const zb = placed[b + 2];

        if ((za < z && zb >= z) || (zb < z && za >= z)) {
          const f = (z - za) / (zb - za);

          points.push(
            placed[a] + f * (placed[b] - placed[a]),
            placed[a + 1] + f * (placed[b + 1] - placed[a + 1]),
          );
        }
      }

      if (points.length !== 4) {
        continue;
      }

      let [x1, y1, x2, y2] = points;

      // Inside on the left: the direction (−ny, nx) of the normal
      if ((x2 - x1) * -ny + (y2 - y1) * nx < 0) {
        [x1, y1, x2, y2] = [x2, y2, x1, y1];
      }

      result[k].area += (x1 * y2 - x2 * y1) / 2;
      result[k].perimeter += Math.hypot(x2 - x1, y2 - y1);
    }
  }

  return result;
}

/** Height ranges where the object is thin or narrow (Q17 A) */
export function fragileRanges(list: Section[], height: number): HeightRange[] {
  const fragile: boolean[] = list.map(() => false);
  let largestAbove = 0;
  // A section about 1 mm away (STEADY_DISTANCE_MM)
  const reach =
    list.length > 0
      ? Math.max(1, Math.round(STEADY_DISTANCE_MM / (height / list.length)))
      : 1;
  // The walls go up there (a stem, a thin wall): a section about 1 mm
  // below or above is almost the same. Not the cap that ends a rounded
  // object (the bottom or the top of a sphere), which shrinks fast.
  const steady = (k: number): boolean =>
    [k - reach, k + reach].some(
      (other) =>
        other >= 0 &&
        other < list.length &&
        Math.abs(list[other].area - list[k].area) <= STEADY_SHARE * list[k].area,
    );

  for (let k = list.length - 1; k >= 0; k -= 1) {
    const { area, perimeter } = list[k];

    if (area > 0 && perimeter > 0) {
      // Thickness of the section: 2 x area / outline (a wall of thickness
      // t and length L: area t·L, outline 2·L)
      const thin = (2 * area) / perimeter < FRAGILE_THICKNESS_MM;
      const narrow = area < NARROW_SHARE * largestAbove;

      fragile[k] = (thin || narrow) && steady(k);
    }

    largestAbove = Math.max(largestAbove, area);
  }

  const ranges: HeightRange[] = [];
  const half = list.length > 0 ? height / list.length / 2 : 0;

  list.forEach((section, k) => {
    if (!fragile[k]) {
      return;
    }

    const minZ = Math.max(0, section.z - half - FRAGILE_MARGIN_MM);
    const maxZ = Math.min(height, section.z + half + FRAGILE_MARGIN_MM);
    const previous = ranges[ranges.length - 1];

    if (previous && minZ <= previous.maxZ) {
      previous.maxZ = Math.max(previous.maxZ, maxZ);
    } else {
      ranges.push({ minZ, maxZ });
    }
  });

  return ranges;
}

/**
 * Variable layer height (Q15 A): on a slope, a layer of height h makes a
 * step of h·|nz| (nz: the vertical part of the normal); each band of
 * height gets the thickest layer whose step stays under CUSP_SHARE of the
 * layer height of the object, between the thinnest layer and that layer
 * height. Vertical walls and flat faces make no step. null when every
 * layer keeps the layer height of the object.
 */
export function layerProfile(
  placed: Float64Array,
  height: number,
  layer: number,
  thinnest: number,
): number[] | null {
  if (height <= 0 || layer - thinnest < 0.01) {
    return null;
  }

  const bands = Math.min(20_000, Math.max(1, Math.ceil(height / LAYER_BAND_MM)));
  const bandHeight = height / bands;
  const allowed = new Float64Array(bands).fill(layer);
  const cusp = layer * CUSP_SHARE;
  const triangles = placed.length / 9;

  for (let t = 0; t < triangles; t += 1) {
    const { nz, area } = normalOf(placed, t);
    const slope = Math.abs(nz);

    if (area === 0 || slope >= FLAT_NORMAL_Z || slope * layer <= cusp) {
      continue;
    }

    const h = Math.max(thinnest, Math.min(layer, cusp / slope));
    const o = t * 9;
    const low = Math.min(placed[o + 2], placed[o + 5], placed[o + 8]);
    const high = Math.max(placed[o + 2], placed[o + 5], placed[o + 8]);
    const first = Math.max(0, Math.floor(low / bandHeight));
    const last = Math.min(bands - 1, Math.floor(high / bandHeight));

    for (let b = first; b <= last; b += 1) {
      if (h < allowed[b]) {
        allowed[b] = h;
      }
    }
  }

  // Layers from the bottom: each one as thick as the bands it covers allow
  const layers: [number, number][] = [];
  let z = 0;

  while (z < height - 1e-6) {
    const first = Math.min(bands - 1, Math.floor(z / bandHeight));
    const last = Math.min(bands - 1, Math.floor((z + layer) / bandHeight));
    let h = layer;

    for (let b = first; b <= last; b += 1) {
      h = Math.min(h, allowed[b]);
    }

    h = Math.round(h * 100) / 100;
    layers.push([z, h]);
    z += h;
  }

  if (layers.every(([, h]) => h >= layer - 1e-6)) {
    return null;
  }

  // Runs of the same height: their start and their end (the slicers
  // interpolate between two points)
  const profile: number[] = [];

  layers.forEach(([start, h], index) => {
    const previous = layers[index - 1];
    const next = layers[index + 1];

    if (!previous || previous[1] !== h) {
      profile.push(start, h);
    }

    if (!next || next[1] !== h) {
      profile.push(next ? next[0] : height, h);
    }
  });

  return profile.length > 4 ? profile.map((value) => Number(heightNumber(value))) : null;
}

/** Area of the highest flat top facing up (mm²) */
export function highestTopArea(placed: Float64Array, height: number): number {
  let area = 0;

  for (let t = 0; t < placed.length / 9; t += 1) {
    const o = t * 9;
    const normal = normalOf(placed, t);

    if (
      normal.nz >= FLAT_NORMAL_Z &&
      placed[o + 2] >= height - TOP_TOLERANCE_MM &&
      placed[o + 5] >= height - TOP_TOLERANCE_MM &&
      placed[o + 8] >= height - TOP_TOLERANCE_MM
    ) {
      area += normal.area;
    }
  }

  return area;
}

/** The expert settings of one object (Expert Settings) */
export function expertPlanOf(object: ExportObject, nozzle: number): ExpertPlan {
  const recommendation = object.recommendation;

  if (!recommendation || recommendation.recommendedProfile.vaseMode) {
    return NONE;
  }

  const profile = recommendation.recommendedProfile;
  const category = recommendation.classification.category;
  const { placed, min, max } = printedTriangles(object);
  const height = max[2];

  if (!Number.isFinite(height) || height <= 0) {
    return NONE;
  }

  const width = max[0] - min[0];
  const depth = max[1] - min[1];
  const corner = CORNER_SEAM_CATEGORIES.includes(category);
  const back = BACK_SEAM_CATEGORIES.includes(category);
  const list = sections(placed, height);

  // Q16 A: the highest flat top, 15 % of the footprint at least
  const ironing =
    !NO_IRONING_CATEGORIES.includes(category) &&
    width * depth > 0 &&
    highestTopArea(placed, height) >= IRONING_TOP_SHARE * width * depth;

  // Q17 A: thin or narrow height ranges; almost everywhere: the object
  const ranges = fragileRanges(list, height);
  const fragileHeight = ranges.reduce(
    (sum, range) => sum + range.maxZ - range.minZ,
    0,
  );
  const strongerObject = fragileHeight >= WHOLE_OBJECT_SHARE * height;

  // Q18 A: small footprint, or every layer shorter than the minimum layer
  // time (walls at the outer wall speed, infill at the infill speed)
  const lineWidth = nozzle;
  const layerTime = (section: Section): number =>
    (section.perimeter * profile.quality.wallCount) /
      Math.max(profile.speed.outerWall, 1) +
    (Math.max(section.area, 0) / lineWidth) *
      (profile.infillDensity / 100) /
      Math.max(profile.speed.infill, 1);
  const shortLayers =
    list.length > 0 &&
    list.every((section) => layerTime(section) < profile.cooling.minimumLayerTime);
  const smallPart = (width < SMALL_PART_MM && depth < SMALL_PART_MM) || shortLayers;

  return {
    seam: corner ? "corner" : back ? "back" : null,
    scarf: back,
    layerProfile: layerProfile(
      placed,
      height,
      profile.quality.layerHeight,
      thinnestLayer(nozzle),
    ),
    ironing,
    fragileRanges: strongerObject ? [] : ranges,
    strongerObject,
    smallPart,
    preciseWall: corner,
    height,
  };
}

/**
 * The codes of what is written for a slicer: Bambu Studio has no scarf
 * joint and no precise outer wall; PrusaSlicer and Cura no precise outer
 * wall; Cura has variable layers only for the whole plate (allVariable:
 * every object has them)
 */
export function writtenCodes(
  slicer: "orcaslicer" | "bambustudio" | "prusaslicer" | "cura",
  plan: ExpertPlan,
  allVariable: boolean,
  treeSupports = false,
): ExpertCode[] {
  return expertCodes(plan).filter((code) => {
    if (code === "preciseWall") return slicer === "orcaslicer";
    if (code === "scarf") return slicer !== "bambustudio";
    if (code === "variableLayers") {
      return slicer === "cura"
        ? allVariable
        : !dropsVariableLayers(slicer, treeSupports);
    }
    return true;
  });
}

/**
 * Lot 183 v2 (check 1 of Noam: "Variable layer height is not supported
 * with Organic supports"). OrcaSlicer, Bambu Studio and PrusaSlicer refuse
 * to slice an object with variable layers and organic supports
 * (Print::validate of each: OrcaSlicer for the style organic and for the
 * style default, organic for tree supports; Bambu Studio for
 * tree_organic; PrusaSlicer for organic). PrusaSlicer has no other tree
 * than organic: an object with tree supports keeps its supports and loses
 * its variable layers there. OrcaSlicer and Bambu Studio keep both, with
 * the style Tree Hybrid (VARIABLE_LAYERS_TREE_STYLE).
 */
export function dropsVariableLayers(
  slicer: "orcaslicer" | "bambustudio" | "prusaslicer" | "cura",
  treeSupports: boolean,
): boolean {
  return slicer === "prusaslicer" && treeSupports;
}

/**
 * Style of tree supports written with variable layers for OrcaSlicer and
 * Bambu Studio (lot 183 v2): a tree that is not organic, accepted with
 * variable layers by both (support_style, an object setting of both;
 * "tree_hybrid" in PrintConfig.cpp of each)
 */
export const VARIABLE_LAYERS_TREE_STYLE_KEY = "support_style";
export const VARIABLE_LAYERS_TREE_STYLE = "tree_hybrid";

/** Every object of the plan has variable layers (Cura, Q15 A) */
export function allVariableLayers(plans: ExpertPlan[]): boolean {
  return plans.length > 0 && plans.every((plan) => plan.layerProfile !== null);
}
