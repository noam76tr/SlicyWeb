/**
 * SlicyWeb
 * License Text
 *
 * The user licence of SlicyWeb, one text for Windows and the site
 * (decision 175 Q27 A): the files of the licence page of the installer
 * (assets/installer, lot 157), shown by Help > About and, in the online
 * version, accepted at the first visit (lot 174, Q28 A).
 * LICENSE_TEXT_VERSION is the number written at the top of the three
 * texts ("Text version: 2"); a new number asks the site to accept the
 * licence again.
 *
 * Based on:
 * - DECISIONS.md (ADR-046, ADR-048)
 * - SECURITY_SPEC.md (Online Version Security)
 */

import licenseEn from "../../assets/installer/license_en_US.txt?raw";
import licenseFr from "../../assets/installer/license_fr_FR.txt?raw";
import licenseHe from "../../assets/installer/license_he_IL.txt?raw";

export type LicenseLanguage = "en" | "fr" | "he";

/** Number of the text of the licence (lot 174: 2, the site added) */
export const LICENSE_TEXT_VERSION = 2;

const LICENSES: Record<LicenseLanguage, string> = {
  en: licenseEn,
  fr: licenseFr,
  he: licenseHe,
};

/** The licence in this language, without byte order mark, lines "\n" */
export function licenseText(language: LicenseLanguage): string {
  return LICENSES[language].replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
}
