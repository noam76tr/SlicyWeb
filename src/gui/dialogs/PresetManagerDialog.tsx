/**
 * SlicyWeb
 * Preset Manager Dialog
 *
 * The window "Manage Presets" (Phase 15, lot 126, Preset Library;
 * ADR-042; decision 138 of Noam, Q13, Q14 and Q22 A), same style as
 * "Manage Filaments". Opened by Tools > Manage Presets… and by the
 * "Manage…" button of the Print Preset section (openPresetManager):
 * - on the start side, the presets of the user, by name, and how many
 *   there are (100 at most);
 * - on the end side, the preset chosen, read only: the shipped preset it
 *   starts from, the material it was made for, its values (numbers at
 *   the left of their unit in Hebrew);
 * - Rename (the name typed is checked as in "Save as preset…") and
 *   Delete, after a confirmation that says how many objects use it: they
 *   keep its settings (Q14 A).
 *
 * The presets of SlicyWeb are never shown here: they cannot be changed
 * (Q21 A). A preset is made with "Save as preset…" under Details.
 *
 * No business logic: PresetLibraryService changes the presets.
 *
 * Based on:
 * - GUI_SPEC.md 2.6.0 (Preset Library, Preset Manager)
 * - PRINT_PRESETS_SPEC.md 1.5.0 (Preset Library)
 * - ERROR_CODES_SPEC.md 2.13.0 (PRE_001 to PRE_005)
 * - DECISIONS.md (ADR-042)
 */

import { useState } from "react";
import { create } from "zustand";

import { formatNumber, formatQuantity } from "../../i18n/NumberFormatter";
import {
  changedFields,
  userValueOf,
  type UserValueField,
} from "../../recommendation_engine/UserValues";
import { MAX_USER_PRESET_NAME_LENGTH } from "../../schemas/UserPresetSchema";
import { PresetLibraryService } from "../../services/PresetLibraryService";
import { usePresetStore } from "../../state/presetStore";
import type { UserPreset } from "../../types/UserPreset";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { useTranslation } from "../hooks/useTranslation";
import { presetKey } from "../sidebar/RecommendationSection";
import { LABELS, UNITS } from "../sidebar/SettingsDetails";
import { ProfileRow } from "../sidebar/profileRows";

/** Open state, and the preset chosen when it opens */
const useManagerStore = create<{ open: boolean }>(() => ({ open: false }));

/** Opens the window Manage Presets (Tools menu, Print Preset section) */
export function openPresetManager(): void {
  useManagerStore.setState({ open: true });
}

const INPUT_CLASS =
  "h-7 w-full min-w-0 rounded border border-input bg-background px-1.5 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 aria-invalid:border-destructive";

/** Group of the fields whose label is short (Speeds, Retraction) */
const GROUPS: Partial<Record<UserValueField, string>> = {
  outerWallSpeed: "recommendation.speeds",
  innerWallSpeed: "recommendation.speeds",
  infillSpeed: "recommendation.speeds",
  travelSpeed: "recommendation.speeds",
  retractionDistance: "recommendation.retraction",
  retractionSpeed: "recommendation.retraction",
};

/** Dictionary key of a value of a list */
const OPTION_KEYS: Partial<Record<UserValueField, string>> = {
  infillPattern: "recommendation.pattern",
  supportType: "recommendation.supportType",
  adhesion: "recommendation.adhesionType",
};

type Message = {
  kind: "status" | "error";
  key: string;
  params?: Record<string, string>;
} | null;

export default function PresetManagerDialog(): JSX.Element {
  const { t, language } = useTranslation();
  const open = useManagerStore((state) => state.open);
  const presets = usePresetStore((state) => state.userPresets);

  const [chosenId, setChosenId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [busy, setBusy] = useState(false);

  const chosen = presets.find((preset) => preset.id === chosenId) ?? null;

  const choose = (presetId: string | null): void => {
    setChosenId(presetId);
    setRenaming(null);
    setConfirmDelete(false);
    setMessage(null);
  };

  const close = (): void => {
    useManagerStore.setState({ open: false });
    choose(null);
  };

  /** Text of a value of the preset */
  const valueText = (field: UserValueField, value: unknown): string => {
    if (typeof value === "boolean") {
      return t(value ? "printSettings.yes" : "printSettings.no");
    }

    if (typeof value === "string") {
      const key = OPTION_KEYS[field];
      return key ? t(`${key}.${value}`) : value;
    }

    const unit = UNITS[field] ?? "";

    return unit === ""
      ? formatNumber(value as number, language)
      : formatQuantity(value as number, unit, language);
  };

  const label = (field: UserValueField): string => {
    const group = GROUPS[field];
    const text = t(LABELS[field]);

    return group
      ? t("presetManager.groupedLabel", { group: t(group), label: text })
      : text;
  };

  const rename = async (preset: UserPreset): Promise<void> => {
    if (renaming === null) return;

    const refused = PresetLibraryService.nameError(renaming, preset.id);

    if (refused) {
      setMessage({ kind: "error", key: `presetLibrary.error.${refused}` });
      return;
    }

    setBusy(true);
    const result = await PresetLibraryService.rename(preset.id, renaming);
    setBusy(false);

    if (!result.ok) {
      setMessage({ kind: "error", key: `presetLibrary.error.${result.error}` });
      return;
    }

    setRenaming(null);
    setMessage({ kind: "status", key: "presetManager.renamed" });
  };

  const remove = async (preset: UserPreset): Promise<void> => {
    setBusy(true);
    const result = await PresetLibraryService.remove(preset.id);
    setBusy(false);
    setConfirmDelete(false);

    if (!result.ok) {
      setMessage({ kind: "error", key: `presetLibrary.error.${result.error}` });
      return;
    }

    setChosenId(null);
    setMessage({ kind: "status", key: "presetManager.deleted" });
  };

  const usage = chosen ? PresetLibraryService.usageCount(chosen.id) : 0;
  const fields = chosen ? changedFields(chosen.values) : [];

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
    >
      <DialogContent
        closeLabel={t("action.close")}
        className="grid max-h-[90vh] grid-rows-[auto_minmax(0,1fr)] text-xs sm:max-w-2xl"
        data-preset-manager=""
      >
        <DialogHeader>
          <DialogTitle>{t("preset.manage")}</DialogTitle>
          <DialogDescription>{t("presetManager.description")}</DialogDescription>
        </DialogHeader>

        <div className="grid min-h-0 grid-cols-[12rem_minmax(0,1fr)] gap-4">
          {/* Presets of the user */}
          <div className="flex min-h-0 flex-col gap-2">
            <h3 className="font-medium text-foreground">{t("preset.myPresets")}</h3>
            <p className="text-muted-foreground" data-preset-count="">
              {t("presetManager.count", {
                count: formatNumber(presets.length, language),
                max: formatNumber(PresetLibraryService.limit, language),
              })}
            </p>
            {presets.length === 0 ? (
              <p className="text-muted-foreground">{t("presetManager.empty")}</p>
            ) : (
              <ul
                aria-label={t("preset.myPresets")}
                className="min-h-0 space-y-0.5 overflow-y-auto"
              >
                {presets.map((preset) => (
                  <li key={preset.id}>
                    <button
                      type="button"
                      aria-pressed={chosenId === preset.id}
                      data-user-preset={preset.id}
                      onClick={() => choose(preset.id)}
                      className="w-full truncate rounded px-2 py-1 text-start hover:bg-muted aria-pressed:bg-muted aria-pressed:font-medium"
                    >
                      <bdi>{preset.name}</bdi>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {!chosen && message && (
              <p role="status" className="text-muted-foreground">
                {t(message.key, message.params)}
              </p>
            )}
          </div>

          {/* The preset chosen, read only */}
          {chosen ? (
            <section
              aria-label={chosen.name}
              className="flex min-h-0 flex-col gap-3"
              data-preset-details=""
            >
              <h3 className="font-medium text-foreground">
                <bdi>{chosen.name}</bdi>
              </h3>

              <div className="min-h-0 space-y-2 overflow-y-auto pe-1">
                <dl className="space-y-1">
                  <ProfileRow
                    label={t("presetManager.base")}
                    value={t(presetKey(chosen.basePreset))}
                  />
                  <ProfileRow
                    label={t("presetManager.family")}
                    value={chosen.family}
                  />
                </dl>

                <p className="font-medium text-foreground">
                  {t("presetManager.values")}
                </p>
                {fields.length === 0 ? (
                  <p className="text-muted-foreground">
                    {t("presetManager.noValues", {
                      preset: t(presetKey(chosen.basePreset)),
                    })}
                  </p>
                ) : (
                  <dl className="space-y-1" data-preset-values="">
                    {fields.map((field) => (
                      <div
                        key={field}
                        className="flex justify-between gap-2"
                        data-preset-value={field}
                      >
                        <dt>{label(field)}</dt>
                        <dd className="text-end text-foreground tabular-nums">
                          {valueText(field, userValueOf(chosen.values, field))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

              {renaming !== null && (
                <form
                  noValidate
                  className="flex flex-wrap items-center gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void rename(chosen);
                  }}
                >
                  <label className="min-w-0 flex-1">
                    <span className="sr-only">{t("presetLibrary.name")}</span>
                    <input
                      type="text"
                      dir="auto"
                      autoFocus
                      value={renaming}
                      maxLength={MAX_USER_PRESET_NAME_LENGTH * 2}
                      aria-label={t("presetLibrary.name")}
                      data-preset-rename-field=""
                      onChange={(event) => {
                        setRenaming(event.target.value);
                        setMessage(null);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          event.stopPropagation();
                          setRenaming(null);
                        }
                      }}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => setRenaming(null)}
                  >
                    {t("action.cancel")}
                  </Button>
                  <Button type="submit" size="sm" disabled={busy}>
                    {t("action.save")}
                  </Button>
                </form>
              )}

              {message && (
                <p
                  role={message.kind === "error" ? "alert" : "status"}
                  className={
                    message.kind === "error"
                      ? "text-destructive"
                      : "text-muted-foreground"
                  }
                >
                  {t(message.key, {
                    max: formatNumber(MAX_USER_PRESET_NAME_LENGTH, language),
                    ...message.params,
                  })}
                </p>
              )}

              {confirmDelete ? (
                <div
                  className="flex flex-wrap items-center justify-end gap-2"
                  data-preset-delete-confirm=""
                >
                  <span className="me-auto">
                    <bdi>
                      {usage > 0
                        ? t("presetManager.deleteConfirmUsed", {
                            name: chosen.name,
                            count: formatNumber(usage, language),
                          })
                        : t("presetManager.deleteConfirm", { name: chosen.name })}
                    </bdi>
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => setConfirmDelete(false)}
                  >
                    {t("action.cancel")}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={busy}
                    data-preset-delete-ok=""
                    onClick={() => void remove(chosen)}
                  >
                    {t("action.delete")}
                  </Button>
                </div>
              ) : (
                renaming === null && (
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="destructive"
                      size="sm"
                      className="me-auto"
                      disabled={busy}
                      onClick={() => {
                        setMessage(null);
                        setConfirmDelete(true);
                      }}
                    >
                      {t("action.delete")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => {
                        setMessage(null);
                        setRenaming(chosen.name);
                      }}
                    >
                      {t("presetManager.rename")}
                    </Button>
                  </div>
                )
              )}
            </section>
          ) : (
            <p className="text-muted-foreground">{t("presetManager.choose")}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
