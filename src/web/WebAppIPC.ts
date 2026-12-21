/**
 * SlicyWeb
 * Application IPC of the online version
 *
 * The channels of the application (AppIPC of the Windows version) as the
 * online version answers them (lot 171, ADR-048; decision 175):
 * - app:launchFile  {}: no file given by Windows in a browser: null;
 * - update:check    { force }: no search for a new version on the site
 *                   (Q20 A: the site is up to date when the page is
 *                   loaded again): status "skipped", which shows nothing;
 * - update:download {}: refused (no version found);
 * - app:info        {}: the version of SlicyWeb; no Electron, Chromium nor
 *                   Node in a browser (empty texts); newlyInstalled false.
 *                   Help > About of the site is done in subject 3 (Q29);
 * - app:open        { target }: "releases" (and "site", lot 177) opens
 *                   its page in a new tab; "chromiumLicenses" is refused
 *                   (Chromium is not shipped with the site).
 * Same answers ({ channel, requestId, success, data, errors }) and same
 * checks of the payload as AppIPC.
 *
 * Based on:
 * - API_SPEC.md (AppIPC Channels)
 * - DECISIONS.md (ADR-048)
 */

import { ipcMain } from "electron";
import { z } from "zod";

import { RELEASES_PAGE_URL, SITE_URL } from "../constants/HelpConstants";

const CheckSchema = z.object({ force: z.boolean() }).strict();

const EmptySchema = z.object({}).strict();

const OpenSchema = z
  .object({ target: z.enum(["releases", "chromiumLicenses", "site"]) })
  .strict();

export interface WebAppIPCOptions {
  /** Version of SlicyWeb */
  version: string;
  /** Opens a page in a new tab (window.open by default) */
  openPage?: (url: string) => void;
}

export class WebAppIPC {
  public constructor(private readonly options: WebAppIPCOptions) {}

  private handle(
    channel: string,
    run: (payload: unknown) => Record<string, unknown>,
  ): void {
    ipcMain.handle(
      channel,
      (_event: unknown, requestId: unknown, payload: unknown) => {
        try {
          return {
            channel,
            requestId,
            success: true,
            data: run(payload),
            errors: [],
          };
        } catch (error) {
          const message =
            error instanceof z.ZodError
              ? `Invalid payload: ${error.message}`
              : error instanceof Error
                ? error.message
                : "Unknown error";

          return {
            channel,
            requestId,
            success: false,
            data: {},
            errors: [message],
          };
        }
      },
    );
  }

  public register(): void {
    this.handle("app:launchFile", (payload) => {
      EmptySchema.parse(payload ?? {});
      return { filePath: null };
    });

    this.handle("update:check", (payload) => {
      CheckSchema.parse(payload);
      return { result: { status: "skipped", current: this.options.version } };
    });

    this.handle("update:download", (payload) => {
      EmptySchema.parse(payload ?? {});
      throw new Error("No new version found by the last search.");
    });

    this.handle("app:info", (payload) => {
      EmptySchema.parse(payload ?? {});
      return {
        version: this.options.version,
        electron: "",
        chrome: "",
        node: "",
        newlyInstalled: false,
      };
    });

    this.handle("app:open", (payload) => {
      const { target } = OpenSchema.parse(payload);

      if (target === "chromiumLicenses") {
        throw new Error("Not available in the online version.");
      }

      (
        this.options.openPage ??
        ((url: string) => {
          window.open(url, "_blank", "noopener,noreferrer");
        })
      )(target === "site" ? SITE_URL : RELEASES_PAGE_URL);

      return {};
    });
  }
}
