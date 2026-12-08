/**
 * SlicyWeb
 * Preset IPC
 *
 * Responsible for:
 * - Preset IPC communication
 * - Print preset requests
 *
 * No business logic.
 * No AI logic.
 * No rendering logic.
 *
 * Based on:
 * - ARCHITECTURE.md
 * - API_SPEC.md (PresetIPC Channels)
 * - PRINT_PRESETS_SPEC.md 1.3.0 (Shipped Presets)
 * - DATA_SCHEMA.md (IPC Payload Schema, Print Preset Schema 3.10.0)
 * - DECISIONS.md (ADR-035 D4)
 *
 * The presets are loaded by the main process at start (PresetLoader,
 * data/presets/). preset:getAll serves them. The renderer reads no
 * preset file.
 *
 * Since lot 126 (Phase 15, Preset Library; ADR-042; decision 138 of
 * Noam, Q15 and Q16 A), preset:getAll also serves the presets of the user
 * (userPresets, UserPresetManager, presets/ of the user data folder), and
 * preset:add, preset:update and preset:remove change them. The payload is
 * validated (UserPresetSchema); the id of a new preset is chosen by the
 * main process. An unknown preset is refused (PRE_001), a shipped preset
 * is never changed (PRE_003), the same name is refused (PRE_004), a file
 * not written changes nothing (PRE_005; reason LIMIT past 100 presets).
 */

import { ipcMain } from "electron";
import { z } from "zod";

import type { PresetLoader } from "../../preset_engine/PresetLoader";
import type {
  UserPresetChangeResult,
  UserPresetManager,
} from "../../preset_engine/UserPresetManager";
import {
  UserPresetDraftSchema,
  UserPresetSchema,
} from "../../schemas/UserPresetSchema";

// Zod schema for IPC responses
const IPCResponseSchema = z.object({
  channel: z.string(),
  requestId: z.string(),
  success: z.boolean(),
  data: z.record(z.string(), z.unknown()).optional(),
  errors: z.array(z.string()).default([]),
});

type IPCResponse = z.infer<typeof IPCResponseSchema>;

const PresetIdSchema = z.object({
  presetId: z.string().min(1, "presetId is required"),
}).strict();

type ChangeChannel = "preset:add" | "preset:update" | "preset:remove";

const ERROR_NAMES: Record<
  Extract<UserPresetChangeResult, { ok: false }>["code"],
  string
> = {
  PRE_001: "Preset Not Found",
  PRE_003: "Preset Not Editable",
  PRE_004: "Preset Name Already Used",
  PRE_005: "Preset Not Saved",
};

/** Error of a refused change: "PRE_00X Name (reason)" */
function changeError(
  result: Extract<UserPresetChangeResult, { ok: false }>,
): string {
  return `${result.code} ${ERROR_NAMES[result.code]} (${result.reason})`;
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

export class PresetIPC {
  public constructor(
    private readonly presetLoader: PresetLoader,
    private readonly userPresets: UserPresetManager,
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
      "preset:getAll",
      async (
        _event,
        requestId: string,
      ) => {
        try {
          const presets = this.presetLoader.getPresets();
          const userPresets = this.userPresets.getAll();

          const response = this.createResponse(
            "preset:getAll",
            requestId,
            true,
            { presets, userPresets },
          );

          return IPCResponseSchema.parse(response);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          const response = this.createResponse(
            "preset:getAll",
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
      "preset:add",
      this.changeHandler("preset:add", (payload) =>
        this.userPresets.add(UserPresetDraftSchema.parse(payload)),
      ),
    );

    ipcMain.handle(
      "preset:update",
      this.changeHandler("preset:update", (payload) =>
        this.userPresets.update(UserPresetSchema.parse(payload)),
      ),
    );

    ipcMain.handle(
      "preset:remove",
      this.changeHandler("preset:remove", (payload) =>
        this.userPresets.remove(PresetIdSchema.parse(payload).presetId),
      ),
    );
  }

  /**
   * Handler of a channel that changes a preset of the user: the payload
   * is validated, then the change is made. preset:remove answers the id
   * of the preset removed, the others the preset saved.
   */
  private changeHandler(
    channel: ChangeChannel,
    run: (payload: unknown) => UserPresetChangeResult,
  ): (
    event: unknown,
    requestId: string,
    payload: unknown,
  ) => Promise<IPCResponse> {
    return async (_event, requestId, payload) => {
      try {
        const result = run(payload);

        const response = !result.ok
          ? this.createResponse(channel, requestId, false, undefined, [
              changeError(result),
            ])
          : channel === "preset:remove"
            ? this.createResponse(channel, requestId, true, {
                presetId: result.preset.id,
              })
            : this.createResponse(channel, requestId, true, {
                preset: result.preset,
              });

        return IPCResponseSchema.parse(response);
      } catch (error) {
        const response = this.createResponse(
          channel,
          requestId,
          false,
          undefined,
          validationErrors(error),
        );
        return IPCResponseSchema.parse(response);
      }
    };
  }
}
