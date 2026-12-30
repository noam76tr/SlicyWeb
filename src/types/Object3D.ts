/**
 * SlicyWeb
 * Object3D Type Definition
 *
 * Based on:
 * - DATA_SCHEMA.md (Object Schema, 3.14.0: name; 3.22.0: printSettings;
 *   3.31.0: supportEdits; 3.33.0: filamentSlot, parts; 3.34.0: paint)
 */

import type { PrintSettings } from "./PrintSettings";

export interface Position {
  x: number;
  y: number;
  z: number;
}

export interface Rotation {
  x: number;
  y: number;
  z: number;
}

export interface Scale {
  x: number;
  y: number;
  z: number;
}

export interface Transform {
  position: Position;

  rotation: Rotation;

  scale: Scale;
}

export interface Geometry {
  width: number;
  depth: number;
  height: number;
  volume: number;
  surfaceArea: number;
}

export interface Mesh {
  vertices: number;
  triangles: number;
}

/**
 * Zones of support changed by the user (Phase 19, lot 182, DATA_SCHEMA.md
 * 3.31.0; decision 187, Q24 A, Q25 A): the keys of the zones added and of
 * the zones removed (SupportZone.key), for the rotation, the scale and the
 * height the zones were found with. Another rotation, scale or height:
 * the zones are found again and these changes no longer apply.
 */
export interface SupportEdits {
  added: number[];
  removed: number[];
  basis: {
    rotation: Rotation;
    scale: Scale;
    /** position.z: the depth of a sunk object */
    z: number;
  };
}

/**
 * A part of an object of a 3MF file (Phase 20, subject 2, ADR-050;
 * decision 199 of Noam, Q20 A): triangles of the mesh of the object, one
 * after the other, with their filament. The parts move together; the
 * analysis, the orientation and the recommendation are those of the whole
 * object.
 */
export interface ObjectPart {
  /** Name of the part in its file; null when none */
  name: string | null;

  /** First triangle of the part in the mesh of the object */
  triangleStart: number;

  /** Number of triangles of the part */
  triangleCount: number;

  /** Slot of the filaments of the project (from 1) */
  filamentSlot: number;
}

/**
 * The painted colors of an object of a 3MF file (Phase 20, subject 3,
 * ADR-050; decision 199 of Noam, Q22 A to Q24 A): the triangles painted,
 * in ascending order, and the text of each (PaintCodec.ts), kept as it is
 * for the export. A state n of a text is the slot n of the filaments of
 * the project; a part of a triangle not painted has the filament of its
 * part or of the object.
 */
export interface ObjectPaint {
  /** Index of each triangle painted in the mesh of the object, ascending */
  triangles: number[];

  /** Text of each of these triangles ("4", "8", "0C"… or split) */
  codes: string[];
}

export interface Object3D {
  objectId: string;

  fileName: string;

  /**
   * Name given by the user (lot 106, decision 112 of Noam, Q1 A); null
   * when none was given: the name shown is then made from fileName
   * (IMPORT_EXPORT_SPEC.md, Object Naming). fileName never changes.
   */
  name: string | null;

  fileType: string;

  /** False: the object is hidden (lot 106, Q7 A: set aside) */
  visible: boolean;

  /** True: its position, rotation and scale cannot change (lot 106, Q12 A) */
  locked: boolean;

  /**
   * Print settings chosen by the user (Phase 15, lot 123, ADR-041,
   * decision 135, Q12 A): the preset chosen (null: Automatic) and the
   * values changed; { preset: null, values: {} } when none.
   */
  printSettings: PrintSettings;

  /** Zones of support changed by the user (lot 182); missing: none */
  supportEdits?: SupportEdits;

  /**
   * Slot of the filaments of the project (from 1) of the object (lot 190,
   * Q16 A); missing: 1. A slot that no longer exists is read as 1.
   */
  filamentSlot?: number;

  /**
   * The parts of an object of a 3MF file, two or more, in the order of
   * the triangles (lot 190, Q20 A); missing: one part, the object
   */
  parts?: ObjectPart[];

  /** Its painted colors (lot 191, Q22 A); missing: none */
  paint?: ObjectPaint;

  transform: Transform;

  geometry: Geometry;

  mesh: Mesh;
}
