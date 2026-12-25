/**
 * SlicyWeb
 * Slicer Export Constants
 *
 * Target Slicer Values (DATA_SCHEMA.md 3.19.0, Project Schema:
 * targetSlicer; User Preferences Schema: export.lastSlicer) and the
 * slicers exported by this version (SLICER_EXPORT_SPEC.md 2.1.0, Supported
 * Target Slicers: lot 117 OrcaSlicer and Bambu Studio, lot 118 Cura, lot
 * 119 PrusaSlicer).
 *
 * The names of the slicers are product names: they are not translated
 * (DATA_SCHEMA.md 3.19.0, Target Slicer Values).
 *
 * Based on:
 * - DATA_SCHEMA.md 3.19.0
 * - SLICER_EXPORT_SPEC.md 2.1.0
 * - DECISIONS.md (ADR-040)
 */

/** Target Slicer Values, in the order of the Export window */
export const TARGET_SLICERS = [
  "orcaslicer",
  "bambustudio",
  "cura",
  "prusaslicer",
] as const;

export type TargetSlicer = (typeof TARGET_SLICERS)[number];

/** The slicers exported by this version (lot 117, Cura lot 118, PrusaSlicer lot 119) */
export const EXPORTED_SLICERS: readonly TargetSlicer[] = [
  "orcaslicer",
  "bambustudio",
  "cura",
  "prusaslicer",
];

/** Names of the slicers (product names, not translated) */
export const SLICER_NAMES: Record<TargetSlicer, string> = {
  orcaslicer: "OrcaSlicer",
  bambustudio: "Bambu Studio",
  cura: "Cura",
  prusaslicer: "PrusaSlicer",
};

/** Material families of the generic filaments of the slicers */
export const EXPORT_MATERIAL_FAMILIES = [
  "PLA",
  "PETG",
  "ABS",
  "ASA",
  "TPU",
] as const;

/**
 * Codes of the expert settings written for an object, in the order of the
 * report (lot 183, ADR-049, Q14 to Q19 A; SLICER_EXPORT_SPEC.md 2.8.0)
 */
export const EXPERT_CODES = [
  "seamCorner",
  "seamBack",
  "scarf",
  "variableLayers",
  "ironing",
  "strongerWalls",
  "smallPart",
  "preciseWall",
] as const;

export type ExpertCode = (typeof EXPERT_CODES)[number];

/** Largest number of objects of one export */
export const MAX_EXPORT_OBJECTS = 500;

/** Largest number of triangles of one export (all objects) */
export const MAX_EXPORT_TRIANGLES = 20_000_000;

/**
 * Format of the mapping files that this version reads (field "format" of
 * the Slicer Mapping Schema; ADR-046, Q11 A; lot 148). A mapping file
 * downloaded with another format is kept in the cache but not used: the
 * file shipped with the application is used instead.
 */
export const MAPPING_FORMAT = 1;

/** The mapping families, one file each (folder <family>_family/) */
export const MAPPING_FAMILIES = ["bambu", "cura", "prusa"] as const;

export type MappingFamily = (typeof MAPPING_FAMILIES)[number];
