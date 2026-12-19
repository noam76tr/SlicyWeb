/**
 * SlicyWeb
 * Project IPC of the online version (subject 1)
 *
 * Until subject 2 of Phase 18 (files: open and save .wyproj, automatic
 * save and recovery; decision 175 Q12 to Q17), the online version has no
 * project file. It answers the two channels the window reads at every
 * start, so that the site starts without an error (lot 171, ADR-048):
 * - project:recent   {}: no recent project;
 * - project:recovery { action: "check" }: no copy of an automatic save;
 *   "restore" is refused.
 * The other project:* channels are refused by the web bridge.
 * Replaced in subject 2.
 *
 * Based on:
 * - API_SPEC.md (ProjectIPC Channels)
 * - DECISIONS.md (ADR-048)
 */

import { ipcMain } from "electron";
import { z } from "zod";

const RecoverySchema = z
  .object({ action: z.enum(["check", "restore"]) })
  .strict();

export class WebProjectIPC {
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
    this.handle("project:recent", () => ({ recentProjects: [] }));

    this.handle("project:recovery", (payload) => {
      const { action } = RecoverySchema.parse(payload);

      if (action !== "check") {
        throw new Error("Not available in the online version yet.");
      }

      return { available: false, quarantined: false };
    });
  }
}
