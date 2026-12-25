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
 * (decision 187, Q4 A: fields added only, supportEdits).
 */
export const WYPROJ_FORMAT_VERSION = "3.1.0";

/**
 * WYPROJ format versions opened (lot 182, Q4 A): 3.0.0 has the same
 * fields without supportEdits. Files of any other version are refused.
 */
export const WYPROJ_READ_VERSIONS: readonly string[] = ["3.0.0", "3.1.0"];

export const DEFAULT_LANGUAGE = "en";

export const DEFAULT_THEME = "dark";

export const DEFAULT_UNITS = "metric";

export const AUTOSAVE_INTERVAL_SECONDS = 300;

export const MAX_RECENT_PROJECTS = 10;
