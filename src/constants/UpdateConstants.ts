/**
 * SlicyWeb
 * Update Constants
 *
 * Search for a new version of SlicyWeb (lot 154, ADR-046 Q22 A; decision
 * 160): the file latest.json of the public repository
 * noam76tr/slicyweb-releases, read on raw.githubusercontent.com, the host
 * of the profiles (Q5 B, decision 163, lot 154 v5: the API of GitHub
 * allows only 60 requests per hour per address). Nothing is installed:
 * the Download button opens the page of the release in the browser.
 *
 * Based on:
 * - DECISIONS.md (ADR-046)
 * - SECURITY_SPEC.md (Application Update Check)
 */

/** The only address read by the search (no token, no authentication) */
export const LATEST_VERSION_URL =
  "https://raw.githubusercontent.com/noam76tr/slicyweb-releases/main/latest.json";

/** The only pages that the Download button may open */
export const RELEASE_PAGE_PREFIX =
  "https://github.com/noam76tr/slicyweb-releases/releases/";

/** At most one search at the start every 24 hours (as the profiles) */
export const UPDATE_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;

/** A request stops after 15 s */
export const UPDATE_TIMEOUT_MS = 15_000;

/** latest.json is 64 KB at most */
export const UPDATE_MAX_ANSWER_BYTES = 64 * 1024;

/** File of the user data folder that keeps the time of the last search */
export const UPDATE_STATE_FILE = "update-check.json";
