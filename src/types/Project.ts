/**
 * SlicyWeb
 * Project Type Definition
 *
 * Project Schema (WYPROJ, option 1).
 *
 * analysis and recommendations are indexed by objectId (ADR-026).
 * printer, material, filament and preset are null while no
 * selection has been made (Selection Fields).
 *
 * Runtime validation: schemas/ProjectSchema.ts.
 *
 * Based on:
 * - DATA_SCHEMA.md
 * - ARCHITECTURE.md
 */

import type { Analysis } from "./Analysis";
import type { Recommendation } from "./Recommendation";
import type { Printer } from "./Printer";
import type { Material } from "./Material";
import type { Filament } from "./Filament";
import type { Object3D } from "./Object3D";
import type { TargetSlicer } from "../constants/SlicerExportConstants";
import type { UserPreset } from "./UserPreset";
import type { FilamentSlot } from "./FilamentSlot";

/**
 * Settings of the project: none yet (DATA_SCHEMA.md 3.16.0; lot 111,
 * Q4 A). Always written as {}.
 */
export type ProjectSettings = Record<string, never>;

/**
 * Object of a project file: the Object Schema with its triangles
 * (DATA_SCHEMA.md 3.16.0, Object Schema: meshData; lot 111, Q2 A).
 * meshData: vertices of the triangles, 9 numbers per triangle, 32-bit
 * floating point numbers (little-endian) in the coordinate system of the
 * object, written in base64.
 */
export interface ProjectObject extends Object3D {
  meshData: string;
}

/** Scene of a project file: its objects only (Q4 A) */
export interface ProjectScene {
  objects: ProjectObject[];
}

export interface Project {
  projectId: string;
  projectName: string;
  projectFormat: "WYPROJ";
  createdAt: string;
  updatedAt: string;
  version: string;
  scene: ProjectScene;
  settings: ProjectSettings;
  analysis: Record<string, Analysis>;
  recommendations: Record<string, Recommendation>;
  /**
   * Always null (Q4 A): the preset is chosen for each object, in its
   * recommendation (Phase 10)
   */
  preset: null;
  /** Copy of the selected profile, or null (lot 111, Q3 A) */
  printer: Printer | null;
  material: Material | null;
  filament: Filament | null;
  /**
   * Target slicer chosen for the project, or null (DATA_SCHEMA.md 3.19.0;
   * lot 115, Q27 A). Optional in a file: a project written before 3.18.0
   * is read with null (ProjectDeserializer.withDefaults).
   */
  targetSlicer: TargetSlicer | null;
  /**
   * Copies of the presets of the user the objects use (DATA_SCHEMA.md
   * 3.23.0; lot 126, ADR-042; decision 138, Q17 A). Optional: written
   * only when an object uses a preset of the user.
   */
  userPresets?: UserPreset[];
  /**
   * The slots of the filaments of the project (DATA_SCHEMA.md 3.33.0;
   * lot 190, ADR-050; decision 199, Q16 A), slot 1 first: its material
   * and its filament are those of the project. Optional in a file: a
   * project written before 3.2.0 is read with one slot
   * (ProjectDeserializer.withDefaults).
   */
  filamentSlots?: FilamentSlot[];
}
