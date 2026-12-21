/**
 * SlicyWeb
 * Help Constants
 *
 * Help menu (Phase 16, subject 5, lot 157, ADR-046; decision 165 of Noam,
 * Q1 to Q14 A):
 * - the page of the versions of SlicyWeb, the only contact published
 *   (Q3 A), always shown in About (Q14 A);
 * - the file of the user data folder that keeps the last version
 *   started, for the bar "SlicyWeb X is installed." (Q11 A);
 * - the licences of Electron and Chromium, next to SlicyWeb.exe in the
 *   installation folder (Q13 A);
 * - the help files of each language (Q6 A, Q10 A) and the list of the
 *   open-source components written by npm run build (Q13 A);
 * - the address of SlicyWeb online (Phase 18 subject 4, lot 177; decision
 *   183, Q34 A, Q35 B: the free address of Cloudflare Pages), shown in
 *   About of the Windows version (Q39 A); written here only.
 *
 * Based on:
 * - DECISIONS.md (ADR-046)
 * - SECURITY_SPEC.md (Help Menu)
 */

/** Page of the versions of SlicyWeb, opened in the browser */
export const RELEASES_PAGE_URL =
  "https://github.com/noam76tr/slicyweb-releases/releases";

/** SlicyWeb online (Cloudflare Pages, decision 183) */
export const SITE_URL = "https://slicyweb.pages.dev/";

/** File of the user data folder: the last version started */
export const LAST_VERSION_FILE = "last-version.json";

/** Licences of Electron and Chromium, in the installation folder */
export const CHROMIUM_LICENSES_FILE = "LICENSES.chromium.html";

/** Files of the window (public/help/<language>/), read with fetch */
export const HELP_FILES = {
  manual: "manual.md",
  releaseNotes: "release-notes.md",
} as const;

/** List of the open-source components, written by npm run build */
export const THIRD_PARTY_FILE = "licenses/third-party.json";

/** A help file is 256 KB at most */
export const HELP_MAX_BYTES = 256 * 1024;
