/**
 * SlicyWeb
 * Layout Constants
 *
 * Space between two objects placed by SlicyWeb (lot 114, decision 123 of
 * Noam, Q4 to Q6 A): the setting "Space between objects" of the
 * Preferences window (layout.objectGap), used by Arrange, Duplicate, the
 * move to a free place after Optimize and the import. No space is kept
 * from the edge of the plate (lot 106, Q26 A).
 *
 * Based on:
 * - DATA_SCHEMA.md 3.17.0 (User Preferences Schema: layout)
 * - USER_SETTINGS_SPEC.md 2.5.0 (Layout Settings)
 * - DECISIONS.md (ADR-039)
 */

/** Space between two objects by default, in millimeters (lot 106, Q25 A) */
export const DEFAULT_OBJECT_GAP_MM = 10;

/** Space that may be chosen, in millimeters (Q5 A: 0 to 50, decimals) */
export const OBJECT_GAP_LIMITS = { min: 0, max: 50 } as const;

/**
 * Interval of the automatic save shown in the Preferences window, in
 * whole minutes (Q9 A: 1 to 60); stored in seconds (project.autoSaveInterval)
 */
export const AUTOSAVE_MINUTES_LIMITS = { min: 1, max: 60 } as const;
