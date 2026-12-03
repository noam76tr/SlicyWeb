/**
 * SlicyWeb
 * Profile File Constants
 *
 * Phase 15, subject 3: import and export of profiles (lot 131, ADR-043;
 * decision 142 of Noam, Q1 to Q22 A, and the limit of 100 printers and
 * 100 filaments of the user).
 *
 * Based on:
 * - DATA_SCHEMA.md 3.24.0 (Profile File Schema)
 * - IMPORT_EXPORT_SPEC.md 3.9.0 (Profile Files)
 * - ERROR_CODES_SPEC.md 2.14.0 (PRF_001 to PRF_005)
 */

/** Extension of a profile file (Q3 A) */
export const PROFILE_FILE_EXTENSION = ".wyprofiles";

/** Value of the field format of a profile file */
export const PROFILE_FILE_FORMAT = "SlicyWeb Profiles";

/** Version of the format written; a file of a newer major is refused */
export const PROFILE_FILE_FORMAT_VERSION = "1.0.0";

/** Largest profile file read or written: 5 MB (Q4 A, PRF_003) */
export const MAX_PROFILE_FILE_BYTES = 5 * 1024 * 1024;

/** Profiles of one file at most (Q4 A, PRF_003) */
export const MAX_PROFILES_PER_FILE = 300;

/** Printers of the user at most (decision 142) */
export const MAX_USER_PRINTERS = 100;

/** Filaments of the user at most (decision 142) */
export const MAX_USER_FILAMENTS = 100;

/**
 * Reason of a refused change when the user has reached the limit of a kind
 * of profile (PRN_007, FIL_005, PRE_005 with this reason)
 */
export const LIMIT_REASON = "LIMIT";
