/**
 * SlicyWeb
 * Update Bar
 *
 * Small bar at the top of the window, under the Toolbar (Phase 16,
 * subject 4, lot 154, ADR-046; decision 160 of Noam, Q2 A and Q4 A):
 * - a new version: "SlicyWeb 1.0.1 is available.", Download (opens the
 *   page of the version in the browser) and × (hides the bar until the
 *   next search);
 * - the result of Help > Check For Updates: latest version, no version
 *   published, failure, answer refused, with ×;
 * - "Searching for a new version…" while that search runs;
 * - at the first start of a newer version: "SlicyWeb 1.0.1 is
 *   installed.", What's New (the release notes) and × (lot 157, decision
 *   165 Q11 A; nothing opens by itself).
 *
 * No business logic: UpdateService searches, opens and hides.
 *
 * Based on:
 * - GUI_SPEC.md (Update Bar)
 */

import { X } from "lucide-react";

import { formatDuration } from "../../i18n/NumberFormatter";
import { HelpService } from "../../services/HelpService";
import { UpdateService } from "../../services/UpdateService";
import { useUpdateStore } from "../../state/updateStore";
import { Button } from "../components/ui/button";
import { useTranslation } from "../hooks/useTranslation";

export default function UpdateBar(): JSX.Element | null {
  const { t, language } = useTranslation();
  const notice = useUpdateStore((state) => state.notice);
  const checking = useUpdateStore((state) => state.checking);

  if (!notice && !checking) {
    return null;
  }

  const text = notice
    ? notice.status === "available" ||
      notice.status === "upToDate" ||
      notice.status === "installed"
      ? t(`update.${notice.status}`, { version: notice.version })
      : notice.status === "limited"
        ? t("update.limited", {
            duration: formatDuration(notice.minutes * 60, language),
          })
        : notice.status === "serverError"
          ? t("update.serverError", { code: String(notice.code) })
          : t(`update.${notice.status}`)
    : t("update.checking");

  return (
    <div
      role="status"
      aria-live="polite"
      data-update-bar={notice?.status ?? "checking"}
      className={`flex min-h-8 items-center gap-3 border-b px-3 py-1 text-sm ${
        notice?.status === "available" || notice?.status === "installed"
          ? "border-primary/40 bg-primary/10"
          : "border-border bg-card"
      }`}
    >
      <span className="min-w-0 flex-1 break-words">{text}</span>

      {notice?.status === "available" && (
        <Button size="sm" onClick={() => void UpdateService.download()}>
          {t("update.download")}
        </Button>
      )}

      {notice?.status === "installed" && (
        <Button size="sm" onClick={() => HelpService.showWhatsNew()}>
          {t("update.whatsNew")}
        </Button>
      )}

      {notice && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("update.close")}
          title={t("update.close")}
          onClick={() => UpdateService.close()}
        >
          <X />
        </Button>
      )}
    </div>
  );
}
