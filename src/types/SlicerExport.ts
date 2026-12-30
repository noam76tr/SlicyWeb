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
import type { ExpertCode } from "../constants/SlicerExportConstants";
import type { Printer } from "./Printer";
import type { FilamentValues, Recommendation } from "./Recommendation";

export type { TargetSlicer, ExpertCode };

/**
 * Zones of support of an object (Phase 19, lot 182, decision 187, Q7, Q8,
 * Q10 A; SupportZoneService): triangles numbered as in positions
 */
export interface ExportSupports {
  /** Supports in the slicer (the zones decide; the user's "No" wins) */
  enabled: boolean;
  /**
   * Triangles of each zone supported (painted for OrcaSlicer, Bambu Studio
   * and PrusaSlicer)
   */
  zones: Uint32Array[];
  /** Triangles of each zone left without support (blockers of Cura) */
  blocked: Uint32Array[];
  /** A zone supported is above the object: supports on it too (Q10 A) */
  onPart: boolean;
}

/**
 * A part of an object of a 3MF file (Phase 20, lot 190, ADR-050, Q20 A):
 * its triangles in positions, and the slot of its filament
 */
export interface ExportPart {
  name: string | null;
  triangleStart: number;
  triangleCount: number;
  /** From 1, at most the number of slots of the request */
  filamentSlot: number;
}

/**
 * A slot of the filaments of the plate (lot 190, Q16 A, Q27 A): sent when
 * the project has two slots or more; slot 1 is the material and the
 * filament of the request
 */
export interface ExportFilamentSlot {
  /** null: not chosen, the export is stopped (EXP_020) */
  material: Material | null;
  filament: Filament | null;
  /** "#RRGGBB" */
  color: string;
  /** The name given, or the name of the color of SlicyWeb, or the color */
  colorName: string;
  /** Values of its filament profile (RecommendationEngine.filamentValues) */
  values: FilamentValues | null;
}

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
  /**
   * Zones of support (lot 182); missing while the analysis has not found
   * them: the slicer then places the supports itself, as before
   */
  supports?: ExportSupports;
  /** Slot of its filament (lot 190), from 1; missing: slot 1 */
  filamentSlot?: number;
  /** Its parts (lot 190): two or more, one after the other */
  parts?: ExportPart[];
  /**
   * Its painted triangles (lot 191, Q22 A), ascending, with their text
   * (PaintCodec.ts); a state n is the slot n of the request. Sent with two
   * slots or more.
   */
  paint?: { triangles: number[]; codes: string[] };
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
  /** The slots of the filaments (lot 190): missing with one slot */
  filamentSlots?: ExportFilamentSlot[];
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
  | "EXP_018"
  | "EXP_019"
  | "EXP_020"
  | "EXP_021";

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
  /**
   * Lot 183 (Q15 A): variable layer height, [z, height, …] from the bottom
   * of the object, written in the 3MF of OrcaSlicer, Bambu Studio and
   * PrusaSlicer
   */
  layerProfile?: number[];
  /**
   * Lot 183 (Q17 A): height ranges of the object with their own settings
   * (2 walls more), written in the 3MF of OrcaSlicer, Bambu Studio and
   * PrusaSlicer
   */
  ranges?: MappedRange[];
}

/** A height range of an object and its settings (lot 183) */
export interface MappedRange {
  minZ: number;
  maxZ: number;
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
  /**
   * Common settings of the process profile (null: not exported). Cura
   * only since lot 181 (decision 187, Q21 A): OrcaSlicer and Bambu Studio
   * no longer have a process profile
   */
  process: Record<string, string> | null;
  /** Common settings of the filament profile (null: not exported) */
  filament: Record<string, string[]> | null;
  /**
   * Names of the profiles of the slicer: those the profiles inherit from;
   * processProfile, for OrcaSlicer and Bambu Studio, the process of the
   * slicer to choose (lot 181)
   */
  printerProfile: string | null;
  processProfile: string | null;
  filamentProfile: string | null;
  /**
   * Spiral vase mode of the whole plate, written in the 3MF (OrcaSlicer
   * and Bambu Studio, lot 181: plate of Metadata/model_settings.config)
   */
  vaseMode?: boolean;
  /**
   * Cura (lot 181, decision 187, Q22 A): name of the stable profile of the
   * printer, the filament and the layer height, and the fingerprint of
   * its values
   */
  profileName?: string;
  profileFingerprint?: string;
  /**
   * Settings of the whole plate to set by hand (PrusaSlicer, lot 119);
   * since lot 181 (decision 187, Q23 A), only the vase mode
   */
  manual?: ManualSetting[];
  /**
   * The filament profile of each slot (lot 190): OrcaSlicer and Bambu
   * Studio, two slots or more; the first is the one of filament above
   */
  filaments?: MappedFilament[];
  /**
   * Cura (lot 190, Q36 A): each object is given to the extruder of its
   * slot (two extruders, two slots at most); false: one filament
   */
  extruders?: boolean;
  warnings: ExportIssue[];
}

/** The filament profile of one slot (lot 190) */
export interface MappedFilament {
  /** From 1 */
  slot: number;
  /** Profile of the slicer it inherits from; null: not known (EXP_016) */
  profile: string | null;
  settings: Record<string, string[]> | null;
  color: string;
  colorName: string;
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
  /**
   * Expert settings written for this object (lot 183, ADR-049, Q14 to Q19
   * A; SLICER_EXPORT_SPEC.md 2.8.0, Expert Settings), in this order
   */
  expert: ExpertCode[];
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
  /**
   * Name given to the profiles in the slicer; for Cura, the stable
   * profile of the printer, the filament and the layer height (lot 181,
   * decision 187, Q22 A)
   */
  presetName: string | null;
  /**
   * Cura (lot 181, Q22 A): fingerprint of the values of the profile; the
   * window compares it with the one of the last export of the same
   * profile (re-import or not). null for the other slicers
   */
  profileFingerprint: string | null;
  /**
   * Printer and filament (or material family) of SlicyWeb, to choose in
   * PrusaSlicer (lot 181, Q23 A)
   */
  printer: string;
  material: string;
  /** Settings of the whole plate to set by hand (PrusaSlicer, lot 119) */
  manualSettings: ManualSetting[];
  /**
   * The slots of the filaments to choose in the slicer (lot 190): empty
   * with one slot
   */
  filamentSlots: ExportedFilamentSlot[];
  warnings: ExportIssue[];
}

/** A slot of the filaments, as the export window shows it (lot 190) */
export interface ExportedFilamentSlot {
  slot: number;
  material: string;
  color: string;
  colorName: string;
  /** The filament profile of the slicer to choose, or null */
  profile: string | null;
}
