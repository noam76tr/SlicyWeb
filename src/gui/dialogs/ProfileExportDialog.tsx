/**
 * SlicyWeb
 * Export Profiles Window
 *
 * Phase 15, subject 3 (lot 131, ADR-043; decision 142 of Noam, Q5 to Q7
 * A): the profiles of the user in three groups (Printers, Filaments,
 * Presets), a check box for each, all checked at the opening; "Check all"
 * and "Uncheck all"; one line says that the price and the color of the
 * filaments go with them (Q6 A). "Export…" opens the Save dialog of
 * Windows (ProfileFileService). The profiles of SlicyWeb are never listed
 * (Q5 A).
 *
 * No business logic: the file is written by the main process.
 *
 * Based on:
 * - GUI_SPEC.md 2.7.0 (Export Profiles Window)
 * - DECISIONS.md (ADR-043)
 */

import { useEffect, useMemo, useState } from "react";

import { formatNumber } from "../../i18n/NumberFormatter";
import { ProfileFileService } from "../../services/ProfileFileService";
import { useFilamentStore } from "../../state/filamentStore";
import { usePresetStore } from "../../state/presetStore";
import { usePrinterStore } from "../../state/printerStore";
import { useProfileFileStore } from "../../state/profileFileStore";
import type { ProfileKind } from "../../types/ProfileFile";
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
import { isolateName } from "../sidebar/userPresets";

/** A profile of the user in the list */
interface Row {
  kind: ProfileKind;
  id: string;
  name: string;
}

/** Key of the title of a group */
export const GROUP_KEYS: Record<ProfileKind, string> = {
  printer: "profileFile.printers",
  filament: "profileFile.filaments",
  preset: "profileFile.presets",
};

const KINDS: ProfileKind[] = ["printer", "filament", "preset"];

function rowKey(row: { kind: ProfileKind; id: string }): string {
  return `${row.kind}:${row.id}`;
}

export default function ProfileExportDialog(): JSX.Element {
  const { t, language } = useTranslation();
  const state = useProfileFileStore((store) => store.exportState);
  const printers = usePrinterStore((store) => store.printers);
  const userPrinterIds = usePrinterStore((store) => store.userPrinterIds);
  const filaments = useFilamentStore((store) => store.filaments);
  const userFilamentIds = useFilamentStore((store) => store.userFilamentIds);
  const presets = usePresetStore((store) => store.userPresets);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const open = state !== null;

  const rows = useMemo((): Row[] => {
    const mine = new Set(userPrinterIds);
    const myFilaments = new Set(userFilamentIds);

    return [
      ...printers
        .filter((printer) => mine.has(printer.id))
        .map((printer) => ({
          kind: "printer" as const,
          id: printer.id,
          name: `${printer.brand} ${printer.model}`,
        })),
      ...filaments
        .filter((filament) => myFilaments.has(filament.id))
        .map((filament) => ({
          kind: "filament" as const,
          id: filament.id,
          name: [filament.brand, filament.name, filament.color]
            .filter((part) => part)
            .join(" "),
        })),
      ...presets.map((preset) => ({
        kind: "preset" as const,
        id: preset.id,
        name: preset.name,
      })),
    ];
  }, [printers, userPrinterIds, filaments, userFilamentIds, presets]);

  // Everything checked at each opening (Q7 A)
  useEffect(() => {
    if (open) {
      setChecked(new Set(rows.map(rowKey)));
      setBusy(false);
    }
    // The rows of the opening only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const toggle = (row: Row): void => {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(rowKey(row))) {
        next.delete(rowKey(row));
      } else {
        next.add(rowKey(row));
      }
      return next;
    });
  };

  const chosen = rows.filter((row) => checked.has(rowKey(row)));

  const exportChosen = async (): Promise<void> => {
    setBusy(true);
    await ProfileFileService.exportProfiles({
      printerIds: chosen.filter((row) => row.kind === "printer").map((row) => row.id),
      filamentIds: chosen
        .filter((row) => row.kind === "filament")
        .map((row) => row.id),
      presetIds: chosen.filter((row) => row.kind === "preset").map((row) => row.id),
    });
    setBusy(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) ProfileFileService.closeExport();
      }}
    >
      <DialogContent
        closeLabel={t("action.close")}
        className="grid max-h-[90vh] grid-rows-[auto_minmax(0,1fr)_auto] text-xs sm:max-w-lg"
        data-profile-export=""
      >
        <DialogHeader>
          <DialogTitle>{t("profileFile.exportTitle")}</DialogTitle>
          <DialogDescription>{t("profileFile.exportDescription")}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 space-y-3 overflow-y-auto">
          {rows.length === 0 ? (
            <p className="text-muted-foreground" data-profile-export-empty="">
              {t("profileFile.exportEmpty")}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => setChecked(new Set(rows.map(rowKey)))}
                >
                  {t("profileFile.checkAll")}
                </Button>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => setChecked(new Set())}
                >
                  {t("profileFile.uncheckAll")}
                </Button>
                <span className="text-muted-foreground" data-profile-export-count="">
                  {t("profileFile.chosenCount", {
                    count: formatNumber(chosen.length, language),
                  })}
                </span>
              </div>

              {KINDS.map((kind) => {
                const group = rows.filter((row) => row.kind === kind);

                return group.length === 0 ? null : (
                  <fieldset key={kind} className="space-y-1" data-profile-group={kind}>
                    <legend className="font-medium text-foreground">
                      {t(GROUP_KEYS[kind])}
                    </legend>
                    {group.map((row) => (
                      <label
                        key={row.id}
                        className="flex items-center gap-2 rounded px-1 py-0.5 hover:bg-muted"
                      >
                        <input
                          type="checkbox"
                          checked={checked.has(rowKey(row))}
                          onChange={() => toggle(row)}
                          data-export-profile={rowKey(row)}
                        />
                        <bdi className="truncate">{row.name}</bdi>
                      </label>
                    ))}
                  </fieldset>
                );
              })}

              {rows.some((row) => row.kind === "filament") && (
                <p className="text-muted-foreground">
                  {t("profileFile.personalData")}
                </p>
              )}
            </>
          )}
        </div>

        <div className="space-y-2">
          {state?.status === "done" && (
            <p role="status" data-profile-export-done="">
              {t("profileFile.exported", {
                count: formatNumber(state.count, language),
                fileName: isolateName(state.fileName, language),
              })}
            </p>
          )}
          {state?.status === "error" && (
            <p role="alert" className="text-destructive">
              {t(state.key)}
            </p>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => ProfileFileService.closeExport()}
            >
              {t("action.close")}
            </Button>
            <Button
              size="sm"
              disabled={busy || chosen.length === 0}
              onClick={() => void exportChosen()}
              data-profile-export-confirm=""
            >
              {t("profileFile.exportButton")}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
