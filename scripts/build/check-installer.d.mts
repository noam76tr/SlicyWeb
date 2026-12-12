/**
 * SlicyWeb
 * Installer Check (types of check-installer.mjs, for the unit tests)
 */

export const PROG_ID: string;

export function installerStrings(installer: Buffer): string[];

export function installerProblems(strings: string[]): string[];
