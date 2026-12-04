/**
 * SlicyWeb
 * Slicer Export Type Definition
 *
 * What the window sends to export the plate, what the export writes and
 * the export report (SLICER_EXPORT_SPEC.md 2.1.0; DECISIONS.md, ADR-040).
 * The report is never stored (lot 115, Q25 A).
 *
 * Runtime validation: schemas/SlicerMappingSchema.ts (mapping files) and
 * electron/ipc/ExportIPC.ts (payload of export:slicer).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.1.0
 * - ERROR_CODES_SPEC.md 2.11.0 (Export Errors)
 * - DATA_SCHEMA.md 3.20.0
 */

import type { TargetSlicer } from "../constants/SlicerExportConstants";
import type { PresetCategory } from "./PrintPreset";
import type { Filament } from "./Filament";
import type { Material } from "./Material";
import type { Transform } from "./Object3D";
import type { Printer } from "./Printer";
import type { Recommendation } from "./Recommendation";

export type { TargetSlicer };

/** A visible object of the plate, as the window sends it */
export interface ExportObject {
  objectId: string;
  /** The name shown in the Object Panel */
  name: string;
  transform: Transform;
  /** Vertices of the triangles: 9 numbers per triangle, object coordinates */
  positions: Float32Array;
  /** The recommendation of the object, or null when it has none */
  recommendation: Recommendation | null;
}

/** What the window sends to export the plate (export:slicer) */
export interface ExportRequest {
  slicer: TargetSlicer;
  /** Name of the files: the project, the first object, or "Untitled" */
  name: string;
  objects: ExportObject[];
  /** Number of hidden objects (not exported) */
  hiddenCount: number;
  printer: Printer;
  material: Material;
  filament: Filament | null;
}

/** Codes of the Export Errors (ERROR_CODES_SPEC.md 2.11.0) */
export type ExportCode =
  | "EXP_001"
  | "EXP_003"
  | "EXP_004"
  | "EXP_005"
  | "EXP_006"
  | "EXP_007"
  | "EXP_008"
  | "EXP_009"
  | "EXP_010"
  | "EXP_013"
  | "EXP_014"
  | "EXP_015"
  | "EXP_016"
  | "EXP_017"
  | "EXP_018";

/**
 * An error or a warning of the export. key: the translation key of its
 * message (export.issue.*); params: the names and values it shows.
 */
export interface ExportIssue {
  code: ExportCode;
  severity: "error" | "warning";
  key: string;
  params: Record<string, string>;
}

/** Settings of one object in the slicer, by setting name */
export interface MappedObject {
  objectId: string;
  name: string;
  settings: Record<string, string>;
}

/**
 * A setting of the whole plate the user sets by hand in the slicer
 * (PrusaSlicer, lot 119): shown by the report with its value.
 */
export interface ManualSetting {
  setting:
    | "nozzleTemperature"
    | "bedTemperature"
    | "fanSpeed"
    | "minimumLayerTime"
    | "retractionDistance"
    | "retractionSpeed"
    | "travelSpeed"
    | "skirt"
    | "vaseMode";
  /** A number in the unit of SlicyWeb, or on / off */
  value: number | boolean;
}

/** The settings of the plate, mapped to the names of the slicer */
export interface MappedPlate {
  objects: MappedObject[];
  /** Common settings of the process profile (null: not exported) */
  process: Record<string, string> | null;
  /** Common settings of the filament profile (null: not exported) */
  filament: Record<string, string[]> | null;
  /** Names of the profiles of the slicer the profiles inherit from */
  printerProfile: string | null;
  processProfile: string | null;
  filamentProfile: string | null;
  /** Settings of the whole plate to set by hand (PrusaSlicer, lot 119) */
  manual?: ManualSetting[];
  warnings: ExportIssue[];
}

/** A file to write: its name in the folder chosen and its bytes */
export interface ExportFile {
  name: string;
  bytes: Uint8Array;
}

/** Main settings of an exported object, shown in the report */
export interface ExportedObjectSummary {
  name: string;
  layerHeight: number;
  wallCount: number;
  infillDensity: number;
  supports: "none" | "tree" | "standard";
  adhesion: "none" | "skirt" | "brim" | "raft";
  /**
   * Preset of the recommendation (lot 126, ADR-042; decision 138, Q19 A):
   * its category, and the name of the preset of the user for a custom
   * preset named by the user (null for "Custom")
   */
  presetCategory: PresetCategory;
  userPresetName: string | null;
  /**
   * Sunk object (lot 139, ADR-045, Q17 A): mm cut from its bottom at the
   * level of the plate; null when it stands on the plate
   */
  cutDepth: number | null;
}

/**
 * Export Report (SLICER_EXPORT_SPEC.md 2.1.0, Export Window): the files
 * written, what was exported, what was not, the warnings and what to do
 * in the slicer. Not stored (Q25 A).
 */
export interface ExportReport {
  slicer: TargetSlicer;
  /** Versions of the slicer the files are made for (Rule V2) */
  versions: string[];
  /** Names of the files written, in the folder chosen */
  files: string[];
  folder: string;
  objects: ExportedObjectSummary[];
  hiddenCount: number;
  /** Profiles of the slicer the profiles inherit from */
  printerProfile: string | null;
  processProfile: string | null;
  filamentProfile: string | null;
  /** Names given to the two profiles in the slicer */
  presetName: string | null;
  /** Settings of the whole plate to set by hand (PrusaSlicer, lot 119) */
  manualSettings: ManualSetting[];
  warnings: ExportIssue[];
}
