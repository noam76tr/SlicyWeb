/**
 * SlicyWeb
 * Save As Preset Dialog
 *
 * The small window of "Save as preset…" (Phase 15, lot 126, Preset
 * Library; ADR-042; decision 138 of Noam, Q6 to Q8 A): the name of the
 * new preset, proposed "Custom 1", "Custom 2"… (the first free one).
 * Enter saves, Escape cancels. The name is 1 to 50 characters, trimmed,
 * and not the name of another preset of the user (case ignored); the
 * error is shown under the field. With 100 presets of the user, a warning
 * says so and Save is disabled (Q7, Q16 A). After Save, the object uses
 * the new preset.
 *
 * No business logic: PresetLibraryService saves the preset.
 *
 * Based on:
 * - GUI_SPEC.md 2.6.0 (Preset Library)
 * - PRINT_PRESETS_SPEC.md 1.5.0 (Preset Library)
 * - ERROR_CODES_SPEC.md 2.13.0 (PRE_004, PRE_005)
 * - DECISIONS.md (ADR-042)
 */

import { useEffect, useRef, useState } from "react";
import { create } from "zustand";

import { formatNumber } from "../../i18n/NumberFormatter";
import { PresetLibraryService } from "../../services/PresetLibraryService";
import { MAX_USER_PRESET_NAME_LENGTH } from "../../schemas/UserPresetSchema";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { useTranslation } from "../hooks/useTranslation";

/** The object whose settings are saved, null when closed */
const useSavePresetStore = create<{ objectId: string | null }>(() => ({
  objectId: null,
}));

/** Opens the window for this object ("Save as preset…") */
export function openSavePreset(objectId: string): void {
  useSavePresetStore.setState({ objectId });
}

/** Id of the field of the name */
export const PRESET_NAME_FIELD_ID = "preset-name";

const INPUT_CLASS =
  "h-7 w-full min-w-0 rounded border border-input bg-background px-1.5 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 aria-invalid:border-destructive";

export default function SavePresetDialog(): JSX.Element {
  const { t, language } = useTranslation();
  const objectId = useSavePresetStore((state) => state.objectId);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const proposedFor = useRef<string | null>(null);
  const full = objectId !== null && PresetLibraryService.isFull();

  // A new name proposed at each opening
  useEffect(() => {
    if (objectId === null) {
      proposedFor.current = null;
      return;
    }

    if (proposedFor.current === objectId) {
      return;
    }

    proposedFor.current = objectId;
    setName(
      PresetLibraryService.nextDefaultName((number) =>
        t("presetLibrary.defaultName", {
          number: formatNumber(number, language),
        }),
      ),
    );
    setError(null);
    setBusy(false);
  }, [objectId, t, language]);

  const close = (): void => {
    useSavePresetStore.setState({ objectId: null });
  };

  const save = async (): Promise<void> => {
    if (objectId === null || busy || full) {
      return;
    }

    const refused = PresetLibraryService.nameError(name);

    if (refused) {
      setError(`presetLibrary.error.${refused}`);
      input.current?.focus();
      return;
    }

    setBusy(true);
    const result = await PresetLibraryService.save(objectId, name);
    setBusy(false);

    if (!result.ok) {
      setError(`presetLibrary.error.${result.error}`);
      return;
    }

    close();
  };

  const errorId = "preset-name-error";

  return (
    <Dialog
      open={objectId !== null}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent
        closeLabel={t("action.close")}
        className="text-xs sm:max-w-sm"
        initialFocus={input}
        data-save-preset-dialog=""
      >
        <DialogHeader>
          <DialogTitle>{t("presetLibrary.saveTitle")}</DialogTitle>
          <DialogDescription>
            {t("presetLibrary.saveDescription")}
          </DialogDescription>
        </DialogHeader>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
          className="space-y-3"
        >
          <div className="space-y-1">
            <label className="block space-y-1" htmlFor={PRESET_NAME_FIELD_ID}>
              <span>{t("presetLibrary.name")}</span>
            </label>
            <input
              ref={input}
              id={PRESET_NAME_FIELD_ID}
              type="text"
              dir="auto"
              value={name}
              maxLength={MAX_USER_PRESET_NAME_LENGTH * 2}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              disabled={full}
              onChange={(event) => {
                setName(event.target.value);
                setError(null);
              }}
              onFocus={(event) => event.target.select()}
              className={INPUT_CLASS}
            />
            {error && (
              <span id={errorId} role="alert" className="block text-destructive">
                {t(error, {
                  max: formatNumber(MAX_USER_PRESET_NAME_LENGTH, language),
                })}
              </span>
            )}
            {full && (
              <span role="alert" className="block text-warning" data-preset-limit="">
                {t("presetLibrary.error.LIMIT", {
                  max: formatNumber(PresetLibraryService.limit, language),
                })}
              </span>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={close}>
              {t("action.cancel")}
            </Button>
            <Button type="submit" size="sm" disabled={busy || full}>
              {t("action.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
