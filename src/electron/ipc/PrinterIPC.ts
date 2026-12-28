/**
 * SlicyWeb
 * Printer IPC
 *
 * Responsible for:
 * - Printer IPC communication
 * - Printer profile requests
 * - Printer repository access
 * - Printer management requests
 *
 * No business logic.
 * No AI logic.
 * No rendering logic.
 *
 * Based on:
 * - ARCHITECTURE.md
 * - API_SPEC.md
 * - PRINTER_PROFILE_SPEC.md
 * - DATA_SCHEMA.md (IPC Payload Schema)
 * - DECISIONS.md (ADR-032, D4, D5)
 *
 * The printers are loaded by the main process at start (PrinterService,
 * data/printers/ and the printers of the user). printer:getAll,
 * printer:get and printer:count serve them; printer:getAll also gives
 * the ids of the printers of the user (userPrinterIds).
 *
 * printer:add, printer:update and printer:remove change the printers of
 * the user (Local Custom, Phase 7 lot 61). The payload is validated
 * (PrinterSchema, default nozzle in the list of nozzles); the id of a
 * new printer is chosen by the main process. Official printers are never
 * changed (PRN_005), the same brand and model is refused (PRN_006), a
 * file not written changes nothing (PRN_007).
 *
 * Profiles of the SlicyWeb profile repository (Phase 7 lot 62):
 * printer:getAll gives their origin, tag and last check (profiles);
 * printer:refresh checks the repository (ProfileSyncService), now when
 * force is true, otherwise at most once a day. A failed check keeps the
 * profiles in use (SYNC_001 to SYNC_004).
 *
 * printer:refresh also checks the materials and the filaments of the
 * repository (ADR-033, D7; Phase 8 lot 72), with their own
 * ProfileSyncService: status and profiles stay those of the printers;
 * materials and filaments give the result of their lists. success is
 * false when one of the lists failed, with the errors of each failed
 * list. The mapping files of the slicers (templates, lot 148, ADR-046
 * Q11 A) are checked the same way and give their result in templates.
 *
 * Phase 20, subject 1 (ADR-050; decision 199 of Noam): printer:getAll
 * also gives the filament systems of the printers (filamentSystems, one
 * per printer that has a file); printer:refresh checks their list
 * (filament-systems/ of the repository) and gives its result in
 * filamentSystems.
 */

import { ipcMain } from "electron";
import { z } from "zod";

import { LIMIT_REASON } from "../../constants/ProfileFileConstants";
import type { PrinterChangeResult } from "../../printer_database/PrinterManager";
import { PrinterSchema } from "../../schemas/PrinterSchema";
import type { FilamentSystemService } from "../../services/FilamentSystemService";
import type { PrinterService } from "../../services/PrinterService";
import {
  syncError,
  type ProfileCheck,
  type ProfileSyncService,
} from "../../services/ProfileSyncService";
import type { ProfilesStatus } from "../../types/ProfileSync";

// Zod schemas for IPC payloads
const IPCResponseSchema = z.object({
  channel: z.string(),
  requestId: z.string(),
  success: z.boolean(),
  data: z.record(z.string(), z.unknown()).optional(),
  errors: z.array(z.string()).default([]),
});

const RefreshSchema = z
  .object({ force: z.boolean().default(false) })
  .strict()
  .default({ force: false });

/** Status without a profile synchronization (tests) */
const NO_SYNC: ProfilesStatus = {
  origin: "application",
  tag: null,
  checkedAt: null,
};

const PrinterIdSchema = z.object({
  printerId: z.string().min(1, "printerId is required"),
});

/** A printer of the user: its default nozzle is one of its nozzles */
const UserPrinterSchema = PrinterSchema.refine(
  (printer) => printer.supportedNozzles.includes(printer.defaultNozzle),
  {
    message: "The default nozzle is not in the list of nozzles",
    path: ["defaultNozzle"],
  },
);

type IPCResponse = z.infer<typeof IPCResponseSchema>;

/** The other lists checked by printer:refresh */
export interface OtherProfileSyncs {
  materials?: ProfileSyncService;
  filaments?: ProfileSyncService;
  /** The mapping files of the slicers (lot 148) */
  templates?: ProfileSyncService;
  /** The filament systems of the printers (Phase 20, ADR-050) */
  filamentSystems?: ProfileSyncService;
}

/** Logs the result of a check of one list */
function logCheck(list: string, result: ProfileCheck): void {
  if (result.status === "failed") {
    console.warn(`${syncError(result.code)} (${list}): ${result.reason}`);
  } else if (result.status === "notPublished") {
    console.info(`${list} profiles: no version published yet`);
  }
}

const ERROR_NAMES: Record<
  Extract<PrinterChangeResult, { ok: false }>["code"],
  string
> = {
  PRN_001: "Printer Not Found",
  PRN_005: "Printer Not Editable",
  PRN_006: "Printer Already Exists",
  PRN_007: "Printer Not Saved",
};

/** Error of a refused change: "PRN_00X Name" */
function changeError(
  result: Extract<PrinterChangeResult, { ok: false }>,
): string {
  // The limit of 100 profiles of the user (lot 131, decision 142)
  const limit = result.reason === LIMIT_REASON ? ` (${LIMIT_REASON})` : "";

  return `${result.code} ${ERROR_NAMES[result.code]}${limit}`;
}

/** Validation errors of a payload: "path: message" */
function validationErrors(error: unknown): string[] {
  if (error instanceof z.ZodError) {
    return error.issues.map(
      (issue) => `${issue.path.join(".") || "payload"}: ${issue.message}`,
    );
  }

  return [error instanceof Error ? error.message : "Unknown error"];
}

export class PrinterIPC {
  public constructor(
    private readonly printerService: PrinterService,
    private readonly profileSync: ProfileSyncService | null = null,
    private readonly otherSyncs: OtherProfileSyncs = {},
    private readonly filamentSystemService: FilamentSystemService | null = null,
  ) {}
  private createResponse(
    channel: string,
    requestId: string,
    success: boolean,
    data?: Record<string, unknown>,
    errors: string[] = [],
  ): IPCResponse {
    return {
      channel,
      requestId,
      success,
      data: data || {},
      errors,
    };
  }

  public register(): void {
    ipcMain.handle(
      "printer:getAll",
      async (
        _event,
        requestId: string,
      ) => {
        try {
          const printers = this.printerService.getPrinters();
          const userPrinterIds = this.printerService.getUserPrinterIds();
          const profiles = this.profileSync?.status() ?? NO_SYNC;
          const filamentSystems =
            this.filamentSystemService?.getFilamentSystems() ?? [];

          const response = this.createResponse(
            "printer:getAll",
            requestId,
            true,
            { printers, userPrinterIds, profiles, filamentSystems },
          );

          return IPCResponseSchema.parse(response);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          const response = this.createResponse(
            "printer:getAll",
            requestId,
            false,
            undefined,
            [errorMessage],
          );
          return IPCResponseSchema.parse(response);
        }
      },
    );

    ipcMain.handle(
      "printer:get",
      async (
        _event,
        requestId: string,
        payload: unknown,
      ) => {
        try {
          // Validate incoming payload
          const { printerId } = PrinterIdSchema.parse(payload);

          const printer = this.printerService.getPrinter(printerId);

          const response = printer
            ? this.createResponse("printer:get", requestId, true, { printer })
            : this.createResponse("printer:get", requestId, false, undefined, [
                "PRN_001 Printer Not Found",
              ]);

          return IPCResponseSchema.parse(response);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          const response = this.createResponse(
            "printer:get",
            requestId,
            false,
            undefined,
            [errorMessage],
          );
          return IPCResponseSchema.parse(response);
        }
      },
    );

    ipcMain.handle(
      "printer:add",
      async (
        _event,
        requestId: string,
        payload: unknown,
      ) => {
        try {
          // Validate incoming payload, then change the printer
          const result = this.printerService.addUserPrinter(
            UserPrinterSchema.parse(payload),
          );

          const response = result.ok
            ? this.createResponse(
                "printer:add",
                requestId,
                true,
                { printer: result.printer },
              )
            : this.createResponse(
                "printer:add",
                requestId,
                false,
                undefined,
                [changeError(result)],
              );

          return IPCResponseSchema.parse(response);
        } catch (error) {
          const response = this.createResponse(
            "printer:add",
            requestId,
            false,
            undefined,
            validationErrors(error),
          );
          return IPCResponseSchema.parse(response);
        }
      },
    );

    ipcMain.handle(
      "printer:update",
      async (
        _event,
        requestId: string,
        payload: unknown,
      ) => {
        try {
          // Validate incoming payload, then change the printer
          const result = this.printerService.updateUserPrinter(
            UserPrinterSchema.parse(payload),
          );

          const response = result.ok
            ? this.createResponse(
                "printer:update",
                requestId,
                true,
                { printer: result.printer },
              )
            : this.createResponse(
                "printer:update",
                requestId,
                false,
                undefined,
                [changeError(result)],
              );

          return IPCResponseSchema.parse(response);
        } catch (error) {
          const response = this.createResponse(
            "printer:update",
            requestId,
            false,
            undefined,
            validationErrors(error),
          );
          return IPCResponseSchema.parse(response);
        }
      },
    );

    ipcMain.handle(
      "printer:remove",
      async (
        _event,
        requestId: string,
        payload: unknown,
      ) => {
        try {
          // Validate incoming payload, then change the printer
          const result = this.printerService.removeUserPrinter(
            PrinterIdSchema.parse(payload).printerId,
          );

          const response = result.ok
            ? this.createResponse(
                "printer:remove",
                requestId,
                true,
                { printerId: result.printer.id },
              )
            : this.createResponse(
                "printer:remove",
                requestId,
                false,
                undefined,
                [changeError(result)],
              );

          return IPCResponseSchema.parse(response);
        } catch (error) {
          const response = this.createResponse(
            "printer:remove",
            requestId,
            false,
            undefined,
            validationErrors(error),
          );
          return IPCResponseSchema.parse(response);
        }
      },
    );

    ipcMain.handle(
      "printer:refresh",
      async (
        _event,
        requestId: string,
        payload: unknown,
      ) => {
        try {
          // Validate incoming payload, then check the repository
          const { force } = RefreshSchema.parse(payload);

          if (!this.profileSync) {
            return IPCResponseSchema.parse(
              this.createResponse(
                "printer:refresh",
                requestId,
                false,
                { status: "failed", profiles: NO_SYNC },
                [syncError("SYNC_001")],
              ),
            );
          }

          const [result, materials, filaments, templates, filamentSystems] =
            await Promise.all([
              this.profileSync.check(force),
              this.otherSyncs.materials?.check(force),
              this.otherSyncs.filaments?.check(force),
              this.otherSyncs.templates?.check(force),
              this.otherSyncs.filamentSystems?.check(force),
            ]);

          logCheck("Printer", result);
          if (materials) logCheck("Material", materials);
          if (filaments) logCheck("Filament", filaments);
          if (templates) logCheck("Mapping", templates);
          if (filamentSystems) logCheck("Filament system", filamentSystems);

          const checks = [
            result,
            materials,
            filaments,
            templates,
            filamentSystems,
          ];
          const errors = [
            ...new Set(
              checks.flatMap((check) =>
                check?.status === "failed" ? [syncError(check.code)] : [],
              ),
            ),
          ];
          const list = ({ status, profiles }: ProfileCheck) => ({
            status,
            profiles,
          });

          const response = this.createResponse(
            "printer:refresh",
            requestId,
            errors.length === 0,
            {
              status: result.status,
              profiles: result.profiles,
              ...(materials ? { materials: list(materials) } : {}),
              ...(filaments ? { filaments: list(filaments) } : {}),
              ...(templates ? { templates: list(templates) } : {}),
              ...(filamentSystems
                ? { filamentSystems: list(filamentSystems) }
                : {}),
            },
            errors,
          );

          return IPCResponseSchema.parse(response);
        } catch (error) {
          const response = this.createResponse(
            "printer:refresh",
            requestId,
            false,
            undefined,
            validationErrors(error),
          );
          return IPCResponseSchema.parse(response);
        }
      },
    );

    ipcMain.handle(
      "printer:count",
      async (
        _event,
        requestId: string,
      ) => {
        try {
          const count = this.printerService.getPrinterCount();

          const response = this.createResponse(
            "printer:count",
            requestId,
            true,
            { count },
          );

          return IPCResponseSchema.parse(response);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          const response = this.createResponse(
            "printer:count",
            requestId,
            false,
            undefined,
            [errorMessage],
          );
          return IPCResponseSchema.parse(response);
        }
      },
    );
  }
}
