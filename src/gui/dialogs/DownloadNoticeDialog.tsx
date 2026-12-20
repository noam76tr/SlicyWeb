/**
 * SlicyWeb
 * Download Notice Dialog (online version)
 *
 * After the first save of the visit, in a browser without the save
 * window (Firefox, Safari; lot 174, decision 175 Q11 A): "In this
 * browser, Save downloads the project to your Downloads folder." with
 * "Don't show again" and OK (has the focus). Escape is OK.
 *
 * The answer goes to ProjectService.
 *
 * No business logic.
 *
 * Based on:
 * - GUI_SPEC.md (Online Version)
 */

import { useState } from "react";

import { ProjectService } from "../../services/ProjectService";
import { useProjectStore } from "../../state/projectStore";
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

/** Id of the OK button, which has the focus when the window opens */
const OK_BUTTON_ID = "download-notice-ok";

export default function DownloadNoticeDialog(): JSX.Element {
  const { t } = useTranslation();
  const open = useProjectStore((state) => state.downloadNotice);
  const [hide, setHide] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) ProjectService.closeDownloadNotice(hide);
      }}
    >
      <DialogContent
        data-download-notice
        initialFocus={() => document.getElementById(OK_BUTTON_ID)}
      >
        <DialogHeader>
          <DialogTitle>{t("project.downloadNotice.title")}</DialogTitle>
          <DialogDescription>
            {t("project.downloadNotice.text")}
          </DialogDescription>
        </DialogHeader>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={hide}
            onChange={(event) => setHide(event.target.checked)}
          />
          <span>{t("project.downloadNotice.hide")}</span>
        </label>

        <DialogFooter>
          <Button
            id={OK_BUTTON_ID}
            size="sm"
            onClick={() => ProjectService.closeDownloadNotice(hide)}
          >
            {t("project.downloadNotice.ok")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
