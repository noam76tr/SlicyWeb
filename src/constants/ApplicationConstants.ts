/**
 * SlicyWeb
 * Application Constants
 *
 * Central application constants.
 */

export const APPLICATION_NAME = "SlicyWeb";

export const APPLICATION_TAGLINE =
  "AI Smart 3D Printing Platform";

export const APPLICATION_VERSION = "1.0.0";

/**
 * WYPROJ format version (DATA_SCHEMA.md, Project File Schema,
 * WYPROJ Version Rule): the version written. 3.1.0 since lot 182
 * (decision 187, Q4 A: fields added only, supportEdits); 3.2.0 since lot
 * 190 (decision 199, Q16 A: fields added only, the slots of the filaments
 * of the project and the filament of each object and part).
 */
export const WYPROJ_FORMAT_VERSION = "3.2.0";

/**
 * WYPROJ format versions opened (lot 182, Q4 A): 3.0.0 has the same
 * fields without supportEdits, 3.1.0 without the slots of the filaments
 * (lot 190: read with one slot). Files of any other version are refused.
 */
export const WYPROJ_READ_VERSIONS: readonly string[] = [
  "3.0.0",
  "3.1.0",
  "3.2.0",
];

export const DEFAULT_LANGUAGE = "en";

export const DEFAULT_THEME = "dark";

export const DEFAULT_UNITS = "metric";

export const AUTOSAVE_INTERVAL_SECONDS = 300;

export const MAX_RECENT_PROJECTS = 10;
