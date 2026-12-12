/**
 * SlicyWeb
 * Installer Check (types of check-installer.mjs, for the unit tests)
 */

export const PROG_ID: string;

export function installerStrings(installer: Buffer): string[];

export const LICENSE_FILES: string[];

export const LICENSE_CHECKBOX_TEXT: string;

export function licenseTitles(root: string): string[];

export function installerProblems(
  strings: string[],
  titles?: string[],
): string[];
