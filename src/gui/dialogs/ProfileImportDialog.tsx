/**
 * SlicyWeb
 * Import Profiles Window
 *
 * Phase 15, subject 3 (lot 131, ADR-043; decision 142 of Noam, Q10 to
 * Q14 A): the profiles of the file read, in three groups (Printers,
 * Filaments, Presets), each with its status: "New", "Already here (same)",
 * "Already here (different)" or "Refused" with its reason. The new and the
 * different profiles are checked; a different profile has a choice
 * "Keep both" (proposed) or "Replace". "Import" writes the profiles
 * checked, then the window says how many were added, replaced or skipped,
 * and which could not be written.
 *
 * No business logic: the file is read and the profiles are written by the
 * main process (ProfileFileService).
 *
 * Based on:
 * - GUI_SPEC.md 2.7.0 (Import Profiles Window)
 * - DECISIONS.md (ADR-043)
 */

import { useEffect, useState } from "react";

import { formatNumber } from "../../i18n/NumberFormatter";
import { ProfileFileService } from "../../services/ProfileFileService";
import { useProfileFileStore } from "../../state/profileFileStore";
import type {
  ProfileFileEntry,
  ProfileImportAction,
  ProfileKind,
} from "../../types/ProfileFile";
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
import { SELECT_CLASS } from "../sidebar/profileRows";
import { isolateName } from "../sidebar/userPresets";

import { GROUP_KEYS } from "./ProfileExportDialog";

const KINDS: ProfileKind[] = ["printer", "filament", "preset"];

/** Text of the status of a profile */
function statusKey(entry: ProfileFileEntry): string {
  return entry.status === "refused"
    ? `profileFile.refused.${entry.refusal ?? "invalid"}`
    : `profileFile.status.${entry.status}`;
}

/** A profile that can be imported: new, or here but different */
function importable(entry: ProfileFileEntry): boolean {
  return entry.status === "new" || entry.status === "different";
}

export default function ProfileImportDialog(): JSX.Element {
  const { t, language } = useTranslation();
  const state = useProfileFileStore((store) => store.importState);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [actions, setActions] = useState<Map<number, ProfileImportAction>>(
    new Map(),
  );
  const token = state && "token" in state ? state.token : null;
  const entries = state && "entries" in state ? state.entries : [];

  // The new and the different profiles checked; "Keep both" proposed
  useEffect(() => {
    if (token === null) {
      return;
    }

    setChecked(
      new Set(entries.filter(importable).map((entry) => entry.index)),
    );
    setActions(
      new Map(
        entries
          .filter((entry) => entry.status === "different")
          .map((entry) => [entry.index, "keepBoth" as const]),
      ),
    );
    // A new file read only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const toggle = (index: number): void => {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const importChosen = (): void => {
    void ProfileFileService.importChosen(
      entries
        .filter((entry) => importable(entry) && checked.has(entry.index))
        .map((entry) => ({
          index: entry.index,
          action:
            entry.status === "different"
              ? (actions.get(entry.index) ?? "keepBoth")
              : "import",
        })),
    );
  };

  const groups: { key: string; title: string; items: ProfileFileEntry[] }[] = [
    ...KINDS.map((kind) => ({
      key: kind,
      title: t(GROUP_KEYS[kind]),
      items: entries.filter((entry) => entry.kind === kind),
    })),
    {
      key: "unknown",
      title: t("profileFile.unknownKind"),
      items: entries.filter((entry) => entry.kind === null),
    },
  ].filter((group) => group.items.length > 0);

  const chosenCount = entries.filter(
    (entry) => importable(entry) && checked.has(entry.index),
  ).length;

  return (
    <Dialog
      open={state !== null}
      onOpenChange={(next) => {
        if (!next) ProfileFileService.closeImport();
      }}
    >
      <DialogContent
        closeLabel={t("action.close")}
        className="grid max-h-[90vh] grid-rows-[auto_minmax(0,1fr)_auto] text-xs sm:max-w-xl"
        data-profile-import=""
      >
        <DialogHeader>
          <DialogTitle>{t("profileFile.importTitle")}</DialogTitle>
          <DialogDescription>
            {state && "fileName" in state ? (
              <bdi data-profile-import-file="">{state.fileName}</bdi>
            ) : (
              t("profileFile.importDescription")
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 space-y-3 overflow-y-auto">
          {state?.status === "reading" && (
            <p role="status">{t("profileFile.reading")}</p>
          )}

          {state?.status === "error" && (
            <p role="alert" className="text-destructive" data-profile-import-error="">
              {t(state.key)}
            </p>
          )}

          {(state?.status === "ready" || state?.status === "importing") &&
            groups.map((group) => (
              <fieldset
                key={group.key}
                className="space-y-1"
                data-profile-group={group.key}
              >
                <legend className="font-medium text-foreground">{group.title}</legend>
                {group.items.map((entry) => (
                  <div
                    key={entry.index}
                    className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded px-1 py-0.5"
                    data-import-entry={entry.index}
                    data-import-status={entry.status}
                  >
                    <label className="flex min-w-0 flex-1 items-center gap-2">
                      <input
                        type="checkbox"
                        disabled={!importable(entry) || state.status === "importing"}
                        checked={importable(entry) && checked.has(entry.index)}
                        onChange={() => toggle(entry.index)}
                      />
                      <bdi className="truncate">{entry.name}</bdi>
                    </label>
                    <span
                      className={
                        entry.status === "refused"
                          ? "text-destructive"
                          : "text-muted-foreground"
                      }
                    >
                      {t(statusKey(entry))}
                    </span>
                    {entry.status === "different" && (
                      <select
                        aria-label={t("profileFile.actionLabel", {
                          name: isolateName(entry.name, language),
                        })}
                        value={actions.get(entry.index) ?? "keepBoth"}
                        disabled={
                          !checked.has(entry.index) || state.status === "importing"
                        }
                        onChange={(event) =>
                          setActions((current) =>
                            new Map(current).set(
                              entry.index,
                              event.target.value as ProfileImportAction,
                            ),
                          )
                        }
                        className={`${SELECT_CLASS} w-auto`}
                        data-import-action={entry.index}
                      >
                        <option value="keepBoth">{t("profileFile.keepBoth")}</option>
                        <option value="replace">{t("profileFile.replace")}</option>
                      </select>
                    )}
                    {entry.detail && (
                      <span className="w-full ps-6 text-muted-foreground" dir="ltr">
                        {entry.detail}
                      </span>
                    )}
                  </div>
                ))}
              </fieldset>
            ))}

          {state?.status === "done" && (
            <div className="space-y-1" data-profile-import-done="">
              <p role="status">
                {t("profileFile.imported", {
                  added: formatNumber(state.summary.added, language),
                  replaced: formatNumber(state.summary.replaced, language),
                  skipped: formatNumber(state.summary.skipped, language),
                })}
              </p>
              {state.summary.failed.length > 0 && (
                <ul className="list-disc ps-4 text-destructive" data-profile-import-failed="">
                  {state.summary.failed.map((failure) => (
                    <li key={failure.index}>
                      {t(
                        failure.limit
                          ? "profileFile.failedLimit"
                          : "profileFile.failed",
                        { name: isolateName(failure.name, language) },
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => ProfileFileService.closeImport()}
          >
            {t("action.close")}
          </Button>
          {(state?.status === "ready" || state?.status === "importing") && (
            <Button
              size="sm"
              disabled={state.status === "importing" || chosenCount === 0}
              onClick={importChosen}
              data-profile-import-confirm=""
            >
              {t("profileFile.importButton")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
