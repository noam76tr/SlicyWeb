/**
 * SlicyWeb
 * User Preferences Type Definition
 *
 * Based on:
 * - DATA_SCHEMA.md
 * - USER_SETTINGS_SPEC.md
 */

import type { Currency } from "../constants/CostConstants";
import type { TargetSlicer } from "../constants/SlicerExportConstants";

export type Theme =
  | "dark"
  | "light"
  | "system";

/**
 * Supported languages (DATA_SCHEMA.md, Language Values).
 * es, de and it are Future Extensions in DATA_SCHEMA.md:
 * they are not accepted yet.
 */
export type Language =
  | "en"
  | "fr"
  | "he";

/**
 * Printer of the user preferences (DATA_SCHEMA.md 3.5.0, ADR-032):
 * id of the last printer selected, or null when none was selected.
 */
export interface PrinterPreferences {
  defaultPrinter: string | null;

  autoloadLastPrinter: boolean;

  /**
   * Check the SlicyWeb profile repository at start, at most once a day
   * (DATA_SCHEMA.md 3.6.0, ADR-032 D5); Refresh Profiles works anyway.
   */
  autoCheckProfiles: boolean;
}

/**
 * Material and filament of the user preferences (DATA_SCHEMA.md 3.7.0,
 * ADR-033 D9): ids of the last material (family) and filament selected,
 * or null when none was selected.
 */
export interface MaterialPreferences {
  defaultMaterial: string | null;

  defaultFilament: string | null;

  autoloadLastMaterial: boolean;
}

/**
 * Tab of the Properties Panel (GUI_SPEC.md, Properties Tabs). Not stored
 * in the user preferences since lot 95 (DATA_SCHEMA.md 3.12.0).
 */
/**
 * Cost settings (DATA_SCHEMA.md 3.15.0, User Preferences Schema: cost;
 * ADR-037, Q7 to Q10 A)
 */
export interface CostPreferences {
  /** ISO 4217 code of the list of the Cost Section */
  currency: Currency;

  /** Price of a kWh in the currency, or null (not given) */
  electricityPrice: number | null;

  /** Average power of each printer, W, by printer id */
  printerPower: Record<string, number>;

  /** Price per kg of shipped filaments, by filament id */
  filamentPrices: Record<string, number>;
}

/**
 * Automatic save (DATA_SCHEMA.md 3.16.0, User Preferences Schema:
 * project; lot 111, Q18 A): a copy of the project modified, every
 * autoSaveInterval seconds, in the user data folder (never the file of the
 * user). Shown in the Preferences window since lot 114 (Project page).
 */
export interface ProjectPreferences {
  autoSave: boolean;
  /** Seconds, 5 to 3600; 300 by default */
  autoSaveInterval: number;
}

/**
 * Files (DATA_SCHEMA.md 3.16.0, User Preferences Schema: files; Q17 A):
 * the 10 last projects opened or saved, the most recent first (paths on
 * the computer of the user)
 */
export interface FilePreferences {
  recentProjects: string[];
}

/**
 * Layout of the objects (DATA_SCHEMA.md 3.17.0, User Preferences Schema:
 * layout; lot 114, decision 123 of Noam, Q4 to Q6 A): space between two
 * objects placed by Arrange, Duplicate, Optimize and the import.
 */
export interface LayoutPreferences {
  /** Millimeters, 0 to 50; 10 by default */
  objectGap: number;
}

/**
 * Export to the target slicer (DATA_SCHEMA.md 3.19.0, User Preferences
 * Schema: export; lot 115, Q27 A)
 */
export interface CuraProfileRecord {
  /** Name of the stable profile in Cura */
  name: string;
  /** Fingerprint of its values at the last export (8 hexadecimal digits) */
  fingerprint: string;
}

export interface ExportPreferences {
  /** Last target slicer chosen in the Export window, or null */
  lastSlicer: TargetSlicer | null;
  /**
   * Stable profiles of Cura exported, the last one first, 50 at most
   * (DATA_SCHEMA.md 3.30.0; lot 181, Q22 A)
   */
  curaProfiles: CuraProfileRecord[];
}

export interface UpdatePreferences {
  /**
   * Search for a new version of SlicyWeb at the start, at most once a day
   * (DATA_SCHEMA.md 3.27.0, lot 154); Help > Check For Updates works anyway.
   */
  autoCheck: boolean;
}

export type PropertiesTab =
  | "printer"
  | "object"
  | "settings";

export interface UserPreferences {
  theme: Theme;

  language: Language;

  units: string;

  printer: PrinterPreferences;

  material: MaterialPreferences;
  cost: CostPreferences;
  project: ProjectPreferences;
  files: FilePreferences;
  layout: LayoutPreferences;
  export: ExportPreferences;
  updates: UpdatePreferences;
}
