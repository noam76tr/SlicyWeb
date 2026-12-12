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
 *                    (the window gives no address).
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
  RELEASE_PAGE_PREFIX,
  UPDATE_CHECK_INTERVAL_MS,
} from "../../constants/UpdateConstants";
import {
  checkForUpdate,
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
}

export class AppIPC {
  private launchFile: string | null;

  /** Page of the version found by the last search, or null */
  private releasePage: string | null = null;

  public constructor(private readonly options: AppIPCOptions) {
    this.launchFile = options.launchFile;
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

      await (this.options.openExternal ?? ((url) => shell.openExternal(url)))(
        this.releasePage,
      );

      return {};
    });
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

    this.releasePage = result.status === "available" ? result.url : null;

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
