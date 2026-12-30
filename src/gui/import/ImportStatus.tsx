/**
 * SlicyWeb
 * Import Status
 *
 * Shows the imports over the viewport (IMPORT_EXPORT_SPEC.md,
 * Performance Requirements: Provide Progress Updates; GUI_SPEC.md,
 * Error Handling UI): one line per file with a progress bar, a short
 * confirmation when the import succeeds, a clear message when it
 * fails (no technical details). Errors stay until closed. An import
 * waiting or in progress has a Cancel button (ImportService.cancel).
 * A file imported with a warning (MF_005: plates of a 3MF file not read,
 * lot 135) shows it in the color of the warnings, until closed.
 *
 * Placed over the viewport by ImportDropZone (top end).
 *
 * The messages never stop the clicks in the viewport under them (bug
 * found by Noam, lot 54): only the Cancel and Close buttons receive the
 * pointer.
 *
 * Based on:
 * - GUI_SPEC.md (Error Handling UI)
 * - IMPORT_EXPORT_SPEC.md (Import Errors, Performance Requirements)
 */

import { X } from "lucide-react";

import { formatNumber, formatQuantity } from "../../i18n/NumberFormatter";
import { ImportService } from "../../services/ImportService";
import { useImportStore, type ImportTask } from "../../state/importStore";
import { useTranslation } from "../hooks/useTranslation";

function useTaskText(): (task: ImportTask) => string {
  const { t, language } = useTranslation();

  return (task) => {
    // Lot 109: the limits are values with a unit (number first in Hebrew)
    const params = {
      name: task.fileName,
      limit: formatQuantity(1, t("unit.gigabyte"), language),
      partLimit: formatQuantity(500, t("unit.megabyte"), language),
      totalLimit: formatQuantity(1, t("unit.gigabyte"), language),
    };

    switch (task.status) {
      case "waiting":
      case "reading":
        return t("import.progress.reading", params);
      case "analyzing":
        return t("import.progress.analyzing", params);
      case "done": {
        // Lot 190: every warning of the file, one after the other
        const codes =
          task.warningCodes ?? (task.warningCode ? [task.warningCode] : []);

        return codes.length > 0
          ? codes
              .map((code, index) =>
                t(index === 0 ? `import.warning.${code}` : `import.warningMore.${code}`, {
                  ...params,
                  count: formatNumber(task.warningCount ?? 1, language),
                }),
              )
              .join(" ")
          : t("import.done", params);
      }
      case "error": {
        const key = `import.error.${task.errorCode ?? "UNKNOWN"}`;
        const text = t(key, params);

        // Unknown code: generic message
        return text === key ? `${task.fileName}: ${t("error.unknown")}` : text;
      }
    }
  };
}

export default function ImportStatus(): JSX.Element | null {
  const { t } = useTranslation();
  const tasks = useImportStore((state) => state.tasks);
  const text = useTaskText();

  if (tasks.length === 0) {
    return null;
  }

  return (
    <ul className="pointer-events-none flex flex-col gap-2" aria-live="polite">
      {tasks.map((task) => {
        const failed = task.status === "error";
        const warned = task.status === "done" && Boolean(task.warningCode);
        const running = !failed && task.status !== "done";

        return (
          <li
            key={task.taskId}
            role={failed ? "alert" : "status"}
            data-import-warning={warned ? task.warningCode ?? "" : undefined}
            className={`rounded-md border bg-card px-3 py-2 text-xs shadow-md ${
              failed
                ? "border-destructive"
                : warned
                  ? "border-warning"
                  : "border-border"
            }`}
          >
            <div className="flex items-start gap-2">
              <p
                className={`min-w-0 flex-1 break-words ${
                  failed ? "text-destructive" : ""
                } ${
                  warned
                    ? "text-warning"
                    : task.status === "done"
                      ? "text-success"
                      : ""
                }`}
              >
                {text(task)}
              </p>

              {running && (
                <button
                  type="button"
                  className="pointer-events-auto shrink-0 rounded px-1 text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                  onClick={() => ImportService.cancel(task.taskId)}
                >
                  {t("import.cancel")}
                </button>
              )}

              {(failed || warned) && (
                <button
                  type="button"
                  className="pointer-events-auto shrink-0 text-muted-foreground hover:text-foreground"
                  aria-label={t("import.dismiss")}
                  title={t("import.dismiss")}
                  onClick={() => ImportService.dismiss(task.taskId)}
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {running && (
              <div
                className="mt-1.5 h-1 overflow-hidden rounded bg-muted"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(task.progress * 100)}
              >
                <div
                  className="h-full bg-primary transition-[width]"
                  style={{ width: `${Math.round(task.progress * 100)}%` }}
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
