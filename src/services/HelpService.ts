/**
 * SlicyWeb
 * Help Service Definition
 *
 * The Help menu (Phase 16, subject 5, lot 157, ADR-046; decision 165 of
 * Noam, Q1 to Q14 A):
 * - start(): asks the main process for the versions (app:info); at the
 *   first start of a newer version, the bar at the top of the window says
 *   "SlicyWeb X is installed." with What's New (Q11 A); nothing opens by
 *   itself;
 * - open(), close(): the windows Documentation (F1), Release Notes and
 *   About, one at a time;
 * - loadDocument(): the manual or the release notes of the language
 *   shown, public/help/<language>/ (Q6 A, Q10 A), read with fetch as the
 *   dictionaries, then read by HelpMarkdown;
 * - loadComponents(): the open-source components shipped, written by
 *   npm run build in licenses/third-party.json (Q13 A);
 * - licenseText(): the user licence of the language shown, the same text
 *   as the licence page of the installer (assets/installer, Q1 and Q2 A;
 *   utils/LicenseText.ts since lot 174);
 * - openReleasesPage(), openChromiumLicenses(): the page of the versions
 *   in the browser, LICENSES.chromium.html of the installation folder
 *   (app:open; the window gives no address and no path);
 * - copyInfo(): the versions, copied for a question or a problem (Q14 A).
 *
 * Outside Electron (no window.slicyWeb), the versions are not known and
 * nothing is opened.
 *
 * Domain: Service. Depends on State Management and the IPC bridge
 * (DOMAINS_DEPENDENCY_MATRIX.md).
 *
 * Based on:
 * - API_SPEC.md (AppIPC Channels)
 * - DATA_SCHEMA.md (Help File, Open-Source Components File)
 * - GUI_SPEC.md (Help Menu, Update Bar)
 * - SECURITY_SPEC.md (Help Menu)
 * - DECISIONS.md (ADR-046)
 */

import { z } from "zod";

import {
  HELP_FILES,
  HELP_MAX_BYTES,
  THIRD_PARTY_FILE,
} from "../constants/HelpConstants";
import type { SupportedLanguage } from "../i18n/TranslationLoader";
import {
  useHelpStore,
  type AppInfo,
  type HelpWindow,
} from "../state/helpStore";
import { useUpdateStore } from "../state/updateStore";
import { parseHelpMarkdown, type HelpDocument } from "../utils/HelpMarkdown";
import { licenseText } from "../utils/LicenseText";
import { browserVersion, isWeb } from "../utils/Platform";

type Bridge = Pick<Window["slicyWeb"], "invoke">;

const VERSION = z.string().max(40);

const InfoResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    version: VERSION,
    electron: VERSION,
    chrome: VERSION,
    node: VERSION,
    newlyInstalled: z.boolean(),
  }),
});

/** licenses/third-party.json (DATA_SCHEMA.md, Open-Source Components File) */
const ComponentsSchema = z.object({
  format: z.literal(1),
  packages: z
    .array(
      z.object({
        name: z.string().min(1).max(214),
        version: z.string().min(1).max(64),
        license: z.string().max(200),
        text: z.string().max(200_000),
      }),
    )
    .max(2000),
});

export type OpenSourceComponent = z.infer<
  typeof ComponentsSchema
>["packages"][number];

function getBridge(): Bridge | null {
  return typeof globalThis.window?.slicyWeb?.invoke === "function"
    ? globalThis.window.slicyWeb
    : null;
}

/** A file of the application, as text; null when it cannot be read */
async function readText(
  path: string,
  maxBytes: number,
): Promise<string | null> {
  try {
    const response = await fetch(path);

    if (!response.ok) {
      return null;
    }

    const text = await response.text();

    return text.length > maxBytes ? null : text;
  } catch {
    return null;
  }
}

/** Opens a target of app:open; false when it failed */
async function openTarget(
  target: "releases" | "chromiumLicenses" | "site",
): Promise<boolean> {
  const bridge = getBridge();

  if (!bridge) {
    return false;
  }

  try {
    const response = (await bridge.invoke("app:open", { target })) as {
      success?: boolean;
      errors?: unknown;
    };

    if (response.success !== true) {
      console.warn(`${target} was not opened.`, response.errors);
    }

    return response.success === true;
  } catch (error) {
    console.warn(`${target} was not opened.`, error);

    return false;
  }
}

export const HelpService = {
  /** At start: the versions; the bar after an update (Q11 A) */
  async start(): Promise<void> {
    const bridge = getBridge();

    if (!bridge) {
      return;
    }

    try {
      const response = InfoResponseSchema.safeParse(
        await bridge.invoke("app:info", {}),
      );

      if (!response.success) {
        console.warn("The versions of SlicyWeb were not read.");
        return;
      }

      const { newlyInstalled, ...info } = response.data.data;

      useHelpStore.getState().setInfo(info);

      // Not over a message already shown
      if (newlyInstalled && useUpdateStore.getState().notice === null) {
        useUpdateStore
          .getState()
          .setNotice({ status: "installed", version: info.version });
      }
    } catch (error) {
      console.warn("The versions of SlicyWeb were not read.", error);
    }
  },

  /** Opens a window of the Help menu (the one open closes) */
  open(window: HelpWindow): void {
    useHelpStore.getState().setWindow(window);
  },

  close(): void {
    useHelpStore.getState().setWindow(null);
  },

  /** What's New of the bar: the release notes, the bar hidden */
  showWhatsNew(): void {
    useUpdateStore.getState().setNotice(null);
    HelpService.open("releaseNotes");
  },

  /** The manual or the release notes, in this language; null on failure */
  async loadDocument(
    kind: keyof typeof HELP_FILES,
    language: SupportedLanguage,
  ): Promise<HelpDocument | null> {
    const text = await readText(
      `./help/${language}/${HELP_FILES[kind]}`,
      HELP_MAX_BYTES,
    );

    if (text === null) {
      return null;
    }

    const document = parseHelpMarkdown(text);

    return document.sections.length > 0 ? document : null;
  },

  /** The open-source components shipped; null when not readable */
  async loadComponents(): Promise<OpenSourceComponent[] | null> {
    const text = await readText(`./${THIRD_PARTY_FILE}`, 16 * 1024 * 1024);

    if (text === null) {
      return null;
    }

    try {
      const parsed = ComponentsSchema.safeParse(JSON.parse(text));

      return parsed.success ? parsed.data.packages : null;
    } catch {
      return null;
    }
  },

  /** The user licence, in this language (no byte order mark) */
  licenseText(language: SupportedLanguage): string {
    return licenseText(language);
  },

  openReleasesPage(): Promise<boolean> {
    return openTarget("releases");
  },

  openChromiumLicenses(): Promise<boolean> {
    return openTarget("chromiumLicenses");
  },

  /** SlicyWeb online, from About of the Windows version (lot 177) */
  openSitePage(): Promise<boolean> {
    return openTarget("site");
  },

  /** The text copied by Copy Information (names of products only) */
  infoText(info: AppInfo | null): string {
    const platform = globalThis.window?.slicyWeb?.platform ?? "";

    // Online version (lot 174, Q29 A): the browser, not Electron
    if (isWeb()) {
      return [
        `SlicyWeb ${info?.version ?? "?"} (online)`,
        browserVersion(),
        platform,
      ]
        .filter((line) => line !== "")
        .join("\n");
    }

    return [
      `SlicyWeb ${info?.version ?? "?"}`,
      `Electron ${info?.electron ?? "?"}`,
      `Chromium ${info?.chrome ?? "?"}`,
      `Node.js ${info?.node ?? "?"}`,
      platform,
    ]
      .filter((line) => line !== "")
      .join("\n");
  },

  /** Copies the versions; false when the clipboard refused */
  async copyInfo(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(
        HelpService.infoText(useHelpStore.getState().info),
      );

      return true;
    } catch (error) {
      console.warn("The information was not copied.", error);

      return false;
    }
  },
};

export default HelpService;
