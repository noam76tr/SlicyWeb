/**
 * SlicyWeb
 * License Gate (online version)
 *
 * The site has no installer and its licence page (lot 174, decision 175
 * Q28 A): at the first visit, and again when the licence changes
 * (LICENSE_TEXT_VERSION), the page "license" shows the user licence in
 * the language of the browser, with "I accept" and "I refuse". "I refuse"
 * shows the page "licenseRefused" (SlicyWeb cannot be used without the
 * licence), with "Read the licence". The window of SlicyWeb is loaded
 * only once the licence is accepted.
 * The answer is kept in the data of the browser: /userData/web-license.json
 * { version, acceptedAt } (DATA_SCHEMA.md, Online Version Files).
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 * - SECURITY_SPEC.md (Online Version Security)
 */

import { z } from "zod";

import { LICENSE_TEXT_VERSION, licenseText } from "../utils/LicenseText";

import {
  PERSISTENT_ROOT,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "./platform/node-fs";
import { showStartupPage, type StartupLanguage } from "./StartupPage";

/** The licence accepted in this browser */
export const LICENSE_ACCEPTED_FILE = `${PERSISTENT_ROOT}/web-license.json`;

const AcceptedSchema = z
  .object({
    version: z.number().int().min(1),
    acceptedAt: z.string().min(1).max(64),
  })
  .strict();

/** The licence of this version accepted (a missing or damaged file: no) */
export function licenseAccepted(version = LICENSE_TEXT_VERSION): boolean {
  try {
    const accepted = AcceptedSchema.safeParse(
      JSON.parse(readFileSync(LICENSE_ACCEPTED_FILE, "utf8") as string),
    );

    return accepted.success && accepted.data.version >= version;
  } catch {
    return false;
  }
}

/** Keeps the licence accepted */
export function acceptLicense(
  version = LICENSE_TEXT_VERSION,
  now: Date = new Date(),
): void {
  mkdirSync(PERSISTENT_ROOT, { recursive: true });
  writeFileSync(
    LICENSE_ACCEPTED_FILE,
    `${JSON.stringify({ version, acceptedAt: now.toISOString() }, null, 2)}\n`,
  );
}

/** Shows the licence until it is accepted, then keeps the answer */
export function askLicense(language: StartupLanguage): Promise<void> {
  return new Promise((resolve, reject) => {
    const showLicense = (): void => {
      showStartupPage("license", language, {
        licenseText: licenseText(language),
        onAccept: () => {
          acceptLicense();
          resolve();
        },
        onRefuse: showRefused,
      }).catch(reject);
    };

    const showRefused = (): void => {
      showStartupPage("licenseRefused", language, {
        onReadAgain: showLicense,
      }).catch(reject);
    };

    showLicense();
  });
}
