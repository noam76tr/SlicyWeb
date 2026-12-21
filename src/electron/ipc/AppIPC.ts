/**
 * SlicyWeb
 * Application IPC
 *
 * Channels of the application itself (lot 154, ADR-046 subject 4;
 * decision 160; API_SPEC.md, AppIPC Channels):
 * - app:launchFile   {}: the .wyproj file given by Windows at the start
 *                    (double-click), given once, then null (Q1 A);
 * - app:openFile     (main process to window): a .wyproj file given to
 *                    the SlicyWeb already open (second-instance);
 * - update:check     { force }: looks for a newer version (Q22 A, Q3 to
 *                    Q6 A). Without force, at most once every 24 hours
 *                    (status "skipped" otherwise); the time of the last
 *                    search reached is kept in update-check.json of the
 *                    user data folder;
 * - update:download  {}: opens in the browser the page of the version
 *                    found by the last search, never another address
 *                    (the window gives no address);
 * - app:info         {} (lot 157, decision 165 Q11 and Q14 A): the
 *                    version, the versions of Electron, Chromium and Node,
 *                    and newlyInstalled: true at the first start of a
 *                    version newer than the last one started (kept in
 *                    last-version.json of the user data folder; no file:
 *                    false, a first installation);
 * - app:open         { target } (lot 157, Q13 and Q14 A): "releases"
 *                    opens the page of the versions in the browser;
 *                    "chromiumLicenses" opens LICENSES.chromium.html of
 *                    the installation folder; "site" (lot 177, decision
 *                    183 Q39 A) opens SlicyWeb online in the browser.
 *                    Only these three targets: the window gives no
 *                    address and no path.
 *
 * Based on:
 * - API_SPEC.md (AppIPC Channels)
 * - DATA_SCHEMA.md (Update Check Result, Update Check State)
 * - SECURITY_SPEC.md (Application Update Check)
 */

import fs from "node:fs";
import path from "node:path";

import { ipcMain, shell } from "electron";
import { z } from "zod";

import {
  CHROMIUM_LICENSES_FILE,
  RELEASES_PAGE_URL,
  SITE_URL,
} from "../../constants/HelpConstants";
import {
  RELEASE_PAGE_PREFIX,
  UPDATE_CHECK_INTERVAL_MS,
} from "../../constants/UpdateConstants";
import {
  checkForUpdate,
  compareVersions,
  parseVersion,
  type UpdateCheckResult,
} from "../../repositories/AppUpdateCheck";

const IPCResponseSchema = z.object({
  channel: z.string(),
  requestId: z.string(),
  success: z.boolean(),
  data: z.record(z.string(), z.unknown()).optional(),
  errors: z.array(z.string()).default([]),
});

type IPCResponse = z.infer<typeof IPCResponseSchema>;

const CheckSchema = z.object({ force: z.boolean() }).strict();

const EmptySchema = z.object({}).strict();

const StateSchema = z.object({ checkedAt: z.string().datetime() }).strict();

const OpenSchema = z
  .object({ target: z.enum(["releases", "chromiumLicenses", "site"]) })
  .strict();

const LastVersionSchema = z
  .object({ version: z.string().min(1).max(40) })
  .strict();

/** Versions of the parts of the program, shown in About */
export interface RuntimeVersions {
  electron: string;
  chrome: string;
  node: string;
}

export interface AppIPCOptions {
  /** Version of the application ("1.0.0-rc.1") */
  version: string;
  /** update-check.json of the user data folder */
  stateFile: string;
  /** The .wyproj file of the command line at the start, or null */
  launchFile: string | null;
  /** Opens a page in the browser (shell.openExternal by default) */
  openExternal?: (url: string) => Promise<void>;
  now?: () => Date;
  /** last-version.json of the user data folder (lot 157) */
  lastVersionFile?: string;
  /** Folder of SlicyWeb.exe (path.dirname(process.execPath) by default) */
  programFolder?: string;
  /** process.versions by default */
  runtimeVersions?: RuntimeVersions;
  /** Opens a file with its program (shell.openPath by default): "" or an error */
  openPath?: (filePath: string) => Promise<string>;
}

export class AppIPC {
  private launchFile: string | null;

  /** Page of the version found by the last search, or null */
  private releasePage: string | null = null;

  /**
   * Number of the last search started: only its result sets releasePage,
   * an older search that ends later is ignored (lot 166, decision 172)
   */
  private lastSearch = 0;

  /** First start of a newer version, read once at start (lot 157) */
  private newlyInstalled: boolean | null = null;

  public constructor(private readonly options: AppIPCOptions) {
    this.launchFile = options.launchFile;
  }

  private openExternal(url: string): Promise<void> {
    return (this.options.openExternal ?? ((page) => shell.openExternal(page)))(
      url,
    );
  }

  private createResponse(
    channel: string,
    requestId: string,
    success: boolean,
    data?: Record<string, unknown>,
    errors: string[] = [],
  ): IPCResponse {
    return { channel, requestId, success, data: data || {}, errors };
  }

  private handle(
    channel: string,
    run: (payload: unknown) => Promise<Record<string, unknown>>,
  ): void {
    ipcMain.handle(
      channel,
      async (_event: unknown, requestId: string, payload: unknown) => {
        try {
          return IPCResponseSchema.parse(
            this.createResponse(channel, requestId, true, await run(payload)),
          );
        } catch (error) {
          const message =
            error instanceof z.ZodError
              ? `Invalid payload: ${error.message}`
              : error instanceof Error
                ? error.message
                : "Unknown error";

          return IPCResponseSchema.parse(
            this.createResponse(channel, requestId, false, undefined, [
              message,
            ]),
          );
        }
      },
    );
  }

  public register(): void {
    this.handle("app:launchFile", async (payload) => {
      EmptySchema.parse(payload ?? {});
      const filePath = this.launchFile;

      this.launchFile = null;

      return { filePath };
    });

    this.handle("update:check", async (payload) => {
      const { force } = CheckSchema.parse(payload);

      return { result: await this.check(force) };
    });

    this.handle("update:download", async (payload) => {
      EmptySchema.parse(payload ?? {});

      if (!this.releasePage?.startsWith(RELEASE_PAGE_PREFIX)) {
        throw new Error("No new version found by the last search.");
      }

      await this.openExternal(this.releasePage);

      return {};
    });

    this.handle("app:info", async (payload) => {
      EmptySchema.parse(payload ?? {});
      const versions = this.options.runtimeVersions ?? {
        electron: process.versions.electron ?? "",
        chrome: process.versions.chrome ?? "",
        node: process.versions.node,
      };

      return {
        version: this.options.version,
        electron: versions.electron,
        chrome: versions.chrome,
        node: versions.node,
        newlyInstalled: this.isNewlyInstalled(),
      };
    });

    this.handle("app:open", async (payload) => {
      const { target } = OpenSchema.parse(payload);

      if (target === "releases" || target === "site") {
        await this.openExternal(
          target === "releases" ? RELEASES_PAGE_URL : SITE_URL,
        );

        return {};
      }

      const file = path.join(
        this.options.programFolder ?? path.dirname(process.execPath),
        CHROMIUM_LICENSES_FILE,
      );

      if (!fs.existsSync(file)) {
        throw new Error(`${CHROMIUM_LICENSES_FILE} not found.`);
      }

      const error = await (
        this.options.openPath ?? ((filePath) => shell.openPath(filePath))
      )(file);

      if (error) {
        throw new Error(error);
      }

      return {};
    });
  }

  /**
   * First start of a version newer than the last one started (Q11 A).
   * Read once: a reload of the window gives the same answer. The version
   * started is written at once. No file (first installation, or a version
   * before 1.0) or a file not readable: false.
   */
  public isNewlyInstalled(): boolean {
    if (this.newlyInstalled !== null) {
      return this.newlyInstalled;
    }

    this.newlyInstalled = false;

    const file = this.options.lastVersionFile;

    if (!file) {
      return false;
    }

    const current = parseVersion(this.options.version);
    let last: string | null;

    try {
      last = LastVersionSchema.parse(
        JSON.parse(fs.readFileSync(file, "utf8")),
      ).version;
    } catch {
      last = null;
    }

    const lastParsed = last === null ? null : parseVersion(last);

    this.newlyInstalled =
      current !== null &&
      lastParsed !== null &&
      compareVersions(current, lastParsed) > 0;

    if (last !== this.options.version) {
      try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(
          file,
          `${JSON.stringify({ version: this.options.version }, null, 2)}\n`,
          "utf8",
        );
      } catch (error) {
        console.warn("The version started was not saved.", error);
      }
    }

    return this.newlyInstalled;
  }

  /** The search, or "skipped" at the start within 24 hours of the last one */
  public async check(
    force: boolean,
  ): Promise<UpdateCheckResult | { status: "skipped"; current: string }> {
    const now = (this.options.now ?? (() => new Date()))();
    const last = this.readCheckedAt();

    if (
      !force &&
      last !== null &&
      now.getTime() - last.getTime() < UPDATE_CHECK_INTERVAL_MS &&
      now.getTime() >= last.getTime()
    ) {
      return { status: "skipped", current: this.options.version };
    }

    const search = ++this.lastSearch;

    // fetch is read at each search (the end-to-end tests replace it)
    const result = await checkForUpdate(this.options.version, {
      fetch: (...args) => globalThis.fetch(...args),
    });

    // A failure, the limit or an error of the server does not count for
    // the 24 hours
    if (
      result.status !== "unreachable" &&
      result.status !== "limited" &&
      result.status !== "serverError"
    ) {
      this.writeCheckedAt(now);
    }

    // The search at start can end after a search of the Help menu started
    // later: its result does not replace the page of the last one
    if (search === this.lastSearch) {
      this.releasePage = result.status === "available" ? result.url : null;
    }

    return result;
  }

  private readCheckedAt(): Date | null {
    try {
      const state = StateSchema.parse(
        JSON.parse(fs.readFileSync(this.options.stateFile, "utf8")),
      );

      return new Date(state.checkedAt);
    } catch {
      return null;
    }
  }

  private writeCheckedAt(now: Date): void {
    try {
      fs.mkdirSync(path.dirname(this.options.stateFile), { recursive: true });
      fs.writeFileSync(
        this.options.stateFile,
        `${JSON.stringify({ checkedAt: now.toISOString() }, null, 2)}\n`,
        "utf8",
      );
    } catch (error) {
      console.warn("The time of the update search was not saved.", error);
    }
  }
}
