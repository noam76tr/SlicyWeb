/**
 * SlicyWeb
 * Update Service Definition
 *
 * Search for a new version of SlicyWeb (Phase 16, subject 4, lot 154,
 * ADR-046; decision 152 and decision 160 of Noam, Q1 to Q8 A):
 * - start(): reads the setting updates.autoCheck (settings:get); when it
 *   is true, asks the main process for a search (update:check, force
 *   false: at most once in 24 hours). Only a new version is shown, in the
 *   bar at the top of the window; any other result stays silent. The
 *   start never waits for the network.
 * - check(): Help > Check For Updates; a search now, whatever the setting;
 *   every result is shown in the bar (new version, latest version, no
 *   version published, failure, answer refused).
 * - download(): opens the page of the new version in the browser
 *   (update:download); nothing is installed by SlicyWeb.
 * - close(): hides the bar until the next search (Q4 A: no "ignore this
 *   version").
 * - setAutoCheck(): saves the setting of Preferences > General (Q3 A).
 *
 * The search itself (GitHub, version comparison) is in the main process
 * (AppIPC, AppUpdateCheck). Outside Electron (no window.slicyWeb),
 * nothing is searched.
 *
 * Domain: Service. Depends on State Management, the Validation Domain
 * (UserPreferencesSchema) and the IPC bridge (DOMAINS_DEPENDENCY_MATRIX.md).
 *
 * Based on:
 * - API_SPEC.md (Application IPC)
 * - GUI_SPEC.md (Update Bar, Help Menu, Preferences Window)
 * - USER_SETTINGS_SPEC.md (Update Settings)
 * - DECISIONS.md (ADR-046)
 */

import { z } from "zod";

import { UpdatePreferencesSchema } from "../schemas/UserPreferencesSchema";
import { useUpdateStore, type UpdateNotice } from "../state/updateStore";

type Bridge = Pick<Window["slicyWeb"], "invoke">;

const SettingsResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    settings: z.object({ updates: UpdatePreferencesSchema }),
  }),
});

const CheckResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    result: z.discriminatedUnion("status", [
      z.object({ status: z.literal("available"), version: z.string().max(40) }),
      z.object({ status: z.literal("upToDate"), current: z.string().max(40) }),
      z.object({
        status: z.literal("limited"),
        minutes: z.number().int().min(1).max(1440),
      }),
      z.object({
        status: z.literal("serverError"),
        code: z.number().int().min(100).max(599),
      }),
      z.object({
        status: z.enum(["notPublished", "unreachable", "refused", "skipped"]),
      }),
    ]),
  }),
});

function getBridge(): Bridge | null {
  return typeof globalThis.window?.slicyWeb?.invoke === "function"
    ? globalThis.window.slicyWeb
    : null;
}

/** The search of the main process; null when it gives nothing to show */
async function search(
  bridge: Bridge,
  force: boolean,
): Promise<UpdateNotice | null> {
  const response = CheckResponseSchema.safeParse(
    await bridge.invoke("update:check", { force }),
  );

  if (!response.success) {
    return { status: "refused" };
  }

  const result = response.data.data.result;

  switch (result.status) {
    case "available":
      return { status: "available", version: result.version };
    case "upToDate":
      return { status: "upToDate", version: result.current };
    case "limited":
      return { status: "limited", minutes: result.minutes };
    case "serverError":
      return { status: "serverError", code: result.code };
    case "skipped":
      // At the start, within 24 hours of the last search
      return null;
    default:
      return { status: result.status };
  }
}

export const UpdateService = {
  /** At start: the setting, then the search when it is on */
  async start(): Promise<void> {
    const bridge = getBridge();

    if (!bridge) {
      return;
    }

    try {
      const settings = SettingsResponseSchema.safeParse(
        await bridge.invoke("settings:get"),
      );
      const autoCheck = settings.success
        ? settings.data.data.settings.updates.autoCheck
        : true;

      useUpdateStore.getState().setAutoCheck(autoCheck);

      if (!autoCheck) {
        return;
      }

      const notice = await search(bridge, false);

      // A search of the user may have started meanwhile: it wins
      if (
        notice?.status === "available" &&
        !useUpdateStore.getState().checking
      ) {
        useUpdateStore.getState().setNotice(notice);
      }
    } catch (error) {
      console.warn("The search for a new version failed.", error);
    }
  },

  /** Help > Check For Updates: a search now, its result shown */
  async check(): Promise<void> {
    const bridge = getBridge();
    const store = useUpdateStore.getState();

    if (!bridge || store.checking) {
      return;
    }

    store.setChecking(true);
    store.setNotice(null);

    try {
      store.setNotice(
        (await search(bridge, true)) ?? { status: "unreachable" },
      );
    } catch (error) {
      console.warn("The search for a new version failed.", error);
      store.setNotice({ status: "unreachable" });
    } finally {
      useUpdateStore.getState().setChecking(false);
    }
  },

  /** Download: the page of the new version, in the browser */
  async download(): Promise<void> {
    const bridge = getBridge();

    if (!bridge) {
      return;
    }

    try {
      const response = (await bridge.invoke("update:download", {})) as {
        success?: boolean;
        errors?: unknown;
      };

      if (response.success !== true) {
        console.warn(
          "The page of the new version was not opened.",
          response.errors,
        );
      }
    } catch (error) {
      console.warn("The page of the new version was not opened.", error);
    }
  },

  /** ×: the bar is hidden until the next search */
  close(): void {
    useUpdateStore.getState().setNotice(null);
  },

  /** Preferences > General: saves updates.autoCheck (next start) */
  async setAutoCheck(enabled: boolean): Promise<void> {
    useUpdateStore.getState().setAutoCheck(enabled);

    const bridge = getBridge();

    if (!bridge) {
      return;
    }

    try {
      const response = (await bridge.invoke("settings:update", {
        updates: { autoCheck: enabled },
      })) as { success?: boolean; errors?: unknown };

      if (response.success !== true) {
        console.error("Update settings could not be saved.", response.errors);
      }
    } catch (error) {
      console.error("Update settings could not be saved.", error);
    }
  },
};

export default UpdateService;
