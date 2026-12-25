/**
 * SlicyWeb
 * Analysis Type Definition
 *
 * Based on:
 * - DATA_SCHEMA.md (3.9.0: Complete Analysis Schema, Analysis Rules)
 * - DECISIONS.md (ADR-034)
 * - AI_ENGINE_SPEC.md
 * - OBJECT_CLASSIFICATION_SPEC.md
 */

import type { Classification } from "./Classification";

/**
 * Size of the object as placed on the build plate along X, Y, Z, in mm.
 */
export interface Dimensions {
  width: number;
  depth: number;
  height: number;
}

export interface Geometry {
  width: number;
  depth: number;
  height: number;
  volume: number;
  surfaceArea: number;
}

export interface MeshStatistics {
  vertices: number;
  triangles: number;
}

/**
 * Center of gravity of the solid, relative to the center of the object
 * (transform.position), along the axes of the build plate, in mm.
 */
export interface CenterOfGravity {
  x: number;
  y: number;
  z: number;
}

export interface Stability {
  contactArea: number;
  heightRatio: number;
  centerOfGravity: CenterOfGravity;
  riskScore: number;
}

export interface Overhangs {
  detected: boolean;
  maxAngle: number;
  percentage: number;
}

export interface Bridges {
  detected: boolean;
  count: number;
  longestBridge: number;
}

export interface ThinWalls {
  detected: boolean;
  minimumThickness: number;
}

/**
 * A zone of the object that may need a support (Phase 19, lot 182,
 * SupportZoneAnalyzer). Found with the analysis, never stored.
 */
export interface SupportZone {
  /** Its smallest triangle: the same at each analysis of the same object */
  key: number;

  /** Its triangles, in increasing order (triangles of the object) */
  triangles: Uint32Array;

  /** Area of its triangles, mm² */
  area: number;

  /** It holds an island: always supported (Q6 precision) */
  island: boolean;

  /** Supported when the user changes nothing (Q6 A) */
  selected: boolean;

  /** A support under it would stand on the object (Q10 A) */
  onPart: boolean;
}

/**
 * Zones of support chosen by SlicyWeb (Phase 19, lot 182, DATA_SCHEMA.md
 * 3.31.0; decision 187, Q6 A): how many, their area in mm², and how many
 * hold an island (always supported)
 */
export interface SupportZoneSummary {
  count: number;
  area: number;
  islands: number;
}

/**
 * Status of an analysis or a recommendation (DATA_SCHEMA.md,
 * Analysis Status Values and Recommendation Status Values).
 */
export type ResultStatus =
  | "generated"
  | "outdated";

export interface Analysis {
  analysisId: string;

  objectId: string;

  status: ResultStatus;

  dimensions: Dimensions;

  geometry: Geometry;

  mesh: MeshStatistics;

  stability: Stability;

  overhangs: Overhangs;

  bridges: Bridges;

  thinWalls: ThinWalls;

  /**
   * Zones of support chosen by SlicyWeb (lot 182, DATA_SCHEMA.md 3.31.0);
   * missing in an analysis made before (the supports then follow the
   * largest overhang, as before)
   */
  supportZones?: SupportZoneSummary;

  /**
   * null = not yet classified (Phase 10, ADR-034 D1).
   */
  classification: Classification | null;
}
