/**
 * SlicyWeb
 * Export IPC
 *
 * The channels of the export to the target slicer (Phase 14, lot 117,
 * ADR-040; SLICER_EXPORT_SPEC.md 2.1.0, Security Rules; lot 115 Q30 A).
 * The Save dialog, the checks and the writing of the files are done here
 * only:
 * - the window sends the visible objects (with their triangles, as for
 *   the project) and their recommendations, the printer, the material and
 *   the filament; it never sends a path to write;
 * - the window receives the name of the files and the folder to show, and
 *   a token for "Show in folder" (the path stays here).
 *
 * Channels (API_SPEC.md, ExportIPC Channels):
 * - export:slicer        { action: "check", request, projectToken }:
 *                        the Validation Rules and the warnings, nothing
 *                        written;
 *                        { action: "export", request, projectToken,
 *                        dialog }: checks again, Save dialog, writes the
 *                        files, the report
 * - export:showInFolder  { exportId }: shows the 3MF written in the
 *                        folder window of Windows
 *
 * Folder proposed (lot 115, Q24 A): the folder of the last export of the
 * session, otherwise the folder of the project, otherwise Documents. The
 * name proposed: the name sent by the window (the project, the first
 * object, or "Untitled"), without the extension .stl or .3mf of the file
 * of an object (lot 121). Windows asks before replacing the 3MF; the two
 * profiles next to it are replaced with it (their names are given in the
 * window before the Save dialog).
 *
 * Errors: success false, errors [message], data { code, params }
 * (EXP_001, EXP_005, EXP_006); a dialog cancelled: success true, data
 * { cancelled: true }; a Validation Rule failed: success true, data
 * { blocked: true, errors }.
 *
 * Every payload is validated with Zod before use.
 *
 * No business logic.
 * No AI logic.
 * No rendering logic.
 *
 * Based on:
 * - ARCHITECTURE.md
 * - API_SPEC.md (IPC Layer, ExportIPC Channels)
 * - SLICER_EXPORT_SPEC.md 2.1.0
 * - SECURITY_SPEC.md (IPC Security, Slicer Export Security)
 */

import { randomUUID } from "node:crypto";
import os from "node:os";
import path from "node:path";

import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  shell,
  type IpcMainInvokeEvent,
  type SaveDialogOptions,
} from "electron";
import { z } from "zod";

import {
  MAX_EXPORT_OBJECTS,
  MAX_EXPORT_TRIANGLES,
} from "../../constants/SlicerExportConstants";
import {
  MAX_COLOR_NAME_LENGTH,
  MAX_FILAMENT_SLOTS,
  MAX_OBJECT_PARTS,
  SLOT_COLOR_PATTERN,
} from "../../constants/FilamentSlotConstants";
import { MAX_NAME_LENGTH } from "../../constants/ObjectConstants";
import { FilamentSchema } from "../../schemas/FilamentSchema";
import { MaterialSchema } from "../../schemas/MaterialSchema";
import { PrinterSchema } from "../../schemas/PrinterSchema";
import {
  FilamentSlotNumberSchema,
  ObjectPaintSchema,
  TransformSchema,
  partsAreContiguous,
} from "../../schemas/ProjectSchema";
import { highestPaintState } from "../../scene/PaintCodec";
import { RecommendationSchema } from "../../schemas/RecommendationSchema";
import { TargetSlicerSchema } from "../../schemas/SlicerMappingSchema";
import { asExportError } from "../../slicer_export/ExportError";
import {
  MODEL_EXTENSION,
  SlicerExportManager,
  type TemplatesFolders,
} from "../../slicer_export/SlicerExportManager";
import type { ExportRequest } from "../../types/SlicerExport";

const IPCResponseSchema = z.object({
  channel: z.string(),
  requestId: z.string(),
  success: z.boolean(),
  data: z.record(z.string(), z.unknown()).optional(),
  errors: z.array(z.string()).default([]),
});

type IPCResponse = z.infer<typeof IPCResponseSchema>;

/** Characters a file name of Windows cannot hold (and control characters) */
const FORBIDDEN_FILE_CHARACTERS = /[<>:"/\\|?*]/g;

/** Zones of support of one object, at most (lot 182) */
const MAX_SUPPORT_ZONES = 100_000;

/** Lot 190: a part of an object, triangles of positions */
const ExportPartSchema = z
  .object({
    name: z.string().min(1).max(MAX_NAME_LENGTH * 4).nullable(),
    triangleStart: z.number().int().min(0),
    triangleCount: z.number().int().min(1),
    filamentSlot: FilamentSlotNumberSchema,
  })
  .strict();

const FinitePositive = z.number().finite().min(0).max(100_000);

/** Lot 190: a slot of the filaments, slot 1 the material of the request */
const ExportFilamentSlotSchema = z
  .object({
    material: MaterialSchema.nullable(),
    filament: FilamentSchema.nullable(),
    color: z.string().regex(SLOT_COLOR_PATTERN),
    colorName: z.string().min(1).max(MAX_COLOR_NAME_LENGTH * 4),
    values: z
      .object({
        temperature: z.object({ nozzle: FinitePositive, bed: FinitePositive }).strict(),
        cooling: z
          .object({ fanSpeed: FinitePositive, minimumLayerTime: FinitePositive })
          .strict(),
        retraction: z
          .object({ distance: FinitePositive, speed: FinitePositive })
          .strict(),
      })
      .strict()
      .nullable(),
  })
  .strict();

const ExportObjectSchema = z
  .object({
    objectId: z.string().min(1).max(200),
    name: z.string().min(1).max(MAX_NAME_LENGTH * 4),
    transform: TransformSchema,
    positions: z
      .instanceof(Float32Array)
      .refine(
        (positions) =>
          positions.length > 0 &&
          positions.length % 9 === 0 &&
          positions.every(Number.isFinite),
        "The triangles are not valid.",
      ),
    recommendation: RecommendationSchema.nullable(),
    // Lot 182: zones of support, triangles of positions
    supports: z
      .object({
        enabled: z.boolean(),
        zones: z.array(z.instanceof(Uint32Array)).max(MAX_SUPPORT_ZONES),
        blocked: z.array(z.instanceof(Uint32Array)).max(MAX_SUPPORT_ZONES),
        onPart: z.boolean(),
      })
      .strict()
      .optional(),
    filamentSlot: FilamentSlotNumberSchema.optional(),
    parts: z.array(ExportPartSchema).min(2).max(MAX_OBJECT_PARTS).optional(),
    // Lot 191 (Q22 A): the painted triangles
    paint: ObjectPaintSchema.optional(),
  })
  .strict()
  .refine(
    (object) =>
      !object.parts ||
      (partsAreContiguous(object.parts) &&
        object.parts.reduce((sum, part) => sum + part.triangleCount, 0) ===
          object.positions.length / 9),
    "The parts are not valid.",
  )
  .refine(
    (object) =>
      !object.supports ||
      [...object.supports.zones, ...object.supports.blocked].every(
        (triangles) => triangles.every((t) => t < object.positions.length / 9),
      ),
    "The triangles of the supports are not valid.",
  )
  .refine(
    (object) =>
      !object.paint ||
      object.paint.triangles[object.paint.triangles.length - 1] < object.positions.length / 9,
    "The painted triangles are not valid.",
  );

export const ExportRequestSchema = z
  .object({
    slicer: TargetSlicerSchema,
    name: z.string().max(200),
    objects: z.array(ExportObjectSchema).min(1).max(MAX_EXPORT_OBJECTS),
    hiddenCount: z.number().int().min(0).max(1_000_000),
    printer: PrinterSchema,
    material: MaterialSchema,
    filament: FilamentSchema.nullable(),
    filamentSlots: z
      .array(ExportFilamentSlotSchema)
      .min(2)
      .max(MAX_FILAMENT_SLOTS)
      .optional(),
  })
  .strict()
  .refine(
    (request) => {
      const count = request.filamentSlots?.length ?? 1;

      return request.objects.every(
        (object) =>
          (object.filamentSlot ?? 1) <= count &&
          (object.parts ?? []).every((part) => part.filamentSlot <= count) &&
          // Lot 191: painted with two slots or more, in the slots
          (!object.paint ||
            (count > 1 &&
              object.paint.codes.every((code) => {
                const highest = highestPaintState(code);

                return highest >= 1 && highest <= count;
              }))),
      );
    },
    "The slots of the filaments are not valid.",
  )
  .refine(
    (request) =>
      request.objects.reduce(
        (sum, object) => sum + object.positions.length / 9,
        0,
      ) <= MAX_EXPORT_TRIANGLES,
    "Too many triangles.",
  );

/** Texts of the Save dialog, translated by the window */
const DialogTextSchema = z
  .object({
    title: z.string().max(200),
    filterName: z.string().min(1).max(200),
  })
  .strict();

const SlicerSchema = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("check"),
      request: ExportRequestSchema,
      projectToken: z.string().uuid().nullable(),
    })
    .strict(),
  z
    .object({
      action: z.literal("export"),
      request: ExportRequestSchema,
      projectToken: z.string().uuid().nullable(),
      dialog: DialogTextSchema,
    })
    .strict(),
]);

const ShowInFolderSchema = z
  .object({ exportId: z.string().uuid() })
  .strict();

/** Extensions of the files an object is imported from (lot 121) */
const IMPORTED_FILE_EXTENSION = /\.(stl|3mf)$/i;

/**
 * Name of the file proposed by the Save dialog, without forbidden
 * characters, and without the extension of the file of an object
 * ("Tour.stl" proposes "Tour.3mf", lot 121, remark of Noam on lot 120)
 */
export function exportFileName(name: string): string {
  const cleaned = [...name]
    .filter((character) => character.charCodeAt(0) >= 32)
    .join("")
    .replace(FORBIDDEN_FILE_CHARACTERS, "")
    .trim()
    .replace(/[. ]+$/, "")
    .replace(IMPORTED_FILE_EXTENSION, "")
    .replace(/[. ]+$/, "");

  return `${cleaned || "Untitled"}${MODEL_EXTENSION}`;
}

/** Windows dialogs and folder window; replaced in the tests */
export interface ExportShell {
  showSaveDialog(
    window: BrowserWindow | null,
    options: SaveDialogOptions,
  ): Promise<{ canceled: boolean; filePath?: string }>;
  showItemInFolder(filePath: string): void;
}

/** The Electron functions, read at each call (the e2e tests replace them) */
const electronShell: ExportShell = {
  showSaveDialog: (window, options) =>
    window
      ? dialog.showSaveDialog(window, options)
      : dialog.showSaveDialog(options),
  showItemInFolder: (filePath) => shell.showItemInFolder(filePath),
};

export interface ExportIPCOptions {
  /**
   * Folders of the mapping files: data/templates/, or a function that
   * gives the downloaded files first (cache/templates/, lot 148), then
   * data/templates/
   */
  templatesFolder: TemplatesFolders;
  /** Path of the project of a token (ProjectIPC), or null */
  projectPath?: (token: string) => string | null;
  shell?: ExportShell;
  /** Folder proposed when there is no other (Documents) */
  defaultFolder?: string;
  manager?: SlicerExportManager;
}

export class ExportIPC {
  private readonly manager: SlicerExportManager;
  private readonly shell: ExportShell;

  /** Folder of the last export of the session (never stored) */
  private lastFolder: string | null = null;

  /** Path of each 3MF written, by export id ("Show in folder") */
  private readonly exports = new Map<string, string>();

  public constructor(private readonly options: ExportIPCOptions) {
    this.manager =
      options.manager ?? new SlicerExportManager(options.templatesFolder);
    this.shell = options.shell ?? electronShell;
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
    run: (
      payload: unknown,
      window: BrowserWindow | null,
    ) => Promise<Record<string, unknown>>,
  ): void {
    ipcMain.handle(
      channel,
      async (event: IpcMainInvokeEvent, requestId: string, payload: unknown) => {
        try {
          const window = event?.sender
            ? BrowserWindow.fromWebContents(event.sender)
            : null;
          const data = await run(payload, window);

          return IPCResponseSchema.parse(
            this.createResponse(channel, requestId, true, data),
          );
        } catch (error) {
          const exportError =
            error instanceof z.ZodError
              ? asExportError(new Error(`Invalid payload: ${error.message}`))
              : asExportError(error);

          console.error(`${exportError.code} ${exportError.message}`);

          return IPCResponseSchema.parse(
            this.createResponse(
              channel,
              requestId,
              false,
              { code: exportError.code, params: exportError.params },
              [exportError.message],
            ),
          );
        }
      },
    );
  }

  private defaultFolder(projectToken: string | null): string {
    if (this.lastFolder) {
      return this.lastFolder;
    }

    const projectPath = projectToken
      ? (this.options.projectPath?.(projectToken) ?? null)
      : null;

    if (projectPath) {
      return path.dirname(projectPath);
    }

    if (this.options.defaultFolder) {
      return this.options.defaultFolder;
    }

    try {
      return app.getPath("documents");
    } catch {
      return os.homedir();
    }
  }

  public register(): void {
    this.handle("export:slicer", async (payload, window) => {
      const parsed = SlicerSchema.parse(payload);
      const request = parsed.request as unknown as ExportRequest;

      if (parsed.action === "check") {
        return { check: this.manager.check(request) };
      }

      // Checked again before the dialog: nothing is asked when it fails
      const check = this.manager.check(request);

      if (check.errors.length > 0) {
        return { blocked: true, errors: check.errors };
      }

      const result = await this.shell.showSaveDialog(window, {
        title: parsed.dialog.title,
        defaultPath: path.join(
          this.defaultFolder(parsed.projectToken),
          exportFileName(request.name),
        ),
        filters: [
          { name: parsed.dialog.filterName, extensions: ["3mf"] },
        ],
        properties: ["showOverwriteConfirmation"],
      });

      if (result.canceled || !result.filePath) {
        return { cancelled: true };
      }

      const filePath = result.filePath.toLowerCase().endsWith(MODEL_EXTENSION)
        ? result.filePath
        : `${result.filePath}${MODEL_EXTENSION}`;
      const exported = await this.manager.export(request, filePath);

      if ("errors" in exported) {
        return { blocked: true, errors: exported.errors };
      }

      const exportId = randomUUID();

      this.exports.set(exportId, filePath);
      this.lastFolder = path.dirname(filePath);

      return { report: exported.report, exportId };
    });

    this.handle("export:showInFolder", async (payload) => {
      const { exportId } = ShowInFolderSchema.parse(payload);
      const filePath = this.exports.get(exportId);

      if (!filePath) {
        throw new Error("Unknown export.");
      }

      this.shell.showItemInFolder(filePath);

      return {};
    });
  }
}

export default ExportIPC;
