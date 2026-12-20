/**
 * SlicyWeb
 * Preferences Dialog
 *
 * The Preferences window (lot 114, ADR-039; decision 123 of Noam, Q1 to
 * Q12 A; GUI_SPEC.md, Preferences Window). Opened by Edit > Preferences
 * and Ctrl+, (openPreferences, usePreferencesShortcut).
 * - On the start side, the pages: General, Plate, Costs, Project (Q1 A);
 *   the window opens on the last page seen during the session, General
 *   at start. In Hebrew, the pages are on the right.
 * - General: Language (as the Language menu); Choose the last printer
 *   again at start; Choose the last material and filament again at
 *   start (Q10 A); Check for profile updates automatically (moved from
 *   the Printer tab, Q8 A); Check for new versions of SlicyWeb
 *   automatically (lot 154, decision 160 Q3 A, UpdateService).
 * - Plate: Space between objects, 0 to 50 mm (Q4 to Q6 A).
 * - Costs: the Costs section of Phase 12, moved from the Printer tab
 *   (CostPage, Q7 A).
 * - Project: Automatic save, and its interval in whole minutes, 1 to 60
 *   (Q9 A), greyed while the automatic save is off.
 * Each value is kept at once (Q3 A): a check box when it is clicked, a
 * field when it is left or with Enter (SettingField); one button, Close,
 * and the cross. No button "Default values" (Q11 A). The preferences are
 * not part of Undo / Redo.
 *
 * The values go through the services (PreferencesService,
 * PrinterSelectionService, CostSettingsService). No business logic.
 *
 * Based on:
 * - GUI_SPEC.md (Preferences Window, Edit Menu, Keyboard Shortcuts)
 * - USER_SETTINGS_SPEC.md (2.5.0)
 * - DECISIONS.md (ADR-039)
 */

import { useEffect, type ReactNode } from "react";
import { create } from "zustand";

import {
  PreferencesService,
  parseAutoSaveMinutes,
  parseObjectGap,
} from "../../services/PreferencesService";
import { PrinterSelectionService } from "../../services/PrinterSelectionService";
import { UpdateService } from "../../services/UpdateService";
import { usePreferencesStore } from "../../state/preferencesStore";
import { usePrinterStore } from "../../state/printerStore";
import { useUpdateStore } from "../../state/updateStore";
import { isWeb } from "../../utils/Platform";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { LANGUAGE_NAME_KEYS, useTranslation } from "../hooks/useTranslation";
import { SELECT_CLASS } from "../sidebar/profileRows";

import CostPage from "./preferences/CostPage";
import SettingField from "./preferences/SettingField";

/** Pages of the window, in order (Q1 A) */
export const PREFERENCES_PAGES = [
  "general",
  "plate",
  "costs",
  "project",
] as const;

export type PreferencesPage = (typeof PREFERENCES_PAGES)[number];

const PAGE_TITLE_KEYS: Record<PreferencesPage, string> = {
  general: "preferences.page.general",
  plate: "preferences.page.plate",
  costs: "cost.title",
  project: "preferences.page.project",
};

/** Open state, and the page shown (kept during the session) */
const usePreferencesDialogStore = create<{
  open: boolean;
  page: PreferencesPage;
}>(() => ({ open: false, page: "general" }));

/** Opens the Preferences window, on the last page seen */
export function openPreferences(): void {
  usePreferencesDialogStore.setState({ open: true });
}

/** The Preferences window is open */
export function isPreferencesOpen(): boolean {
  return usePreferencesDialogStore.getState().open;
}

function Checkbox({
  checked,
  disabled = false,
  onChange,
  children,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}): JSX.Element {
  return (
    <label className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{children}</span>
    </label>
  );
}

function GeneralPage(): JSX.Element {
  const { t, language, languages, setLanguage } = useTranslation();
  const autoloadLastPrinter = usePreferencesStore(
    (state) => state.autoloadLastPrinter,
  );
  const autoloadLastMaterial = usePreferencesStore(
    (state) => state.autoloadLastMaterial,
  );
  const autoCheckProfiles = usePrinterStore((state) => state.autoCheckProfiles);
  const autoCheckUpdates = useUpdateStore((state) => state.autoCheck);

  return (
    <div className="space-y-3">
      <label className="block space-y-1">
        <span className="font-medium text-foreground">
          {t("language.title")}
        </span>
        <select
          value={language}
          onChange={(event) => {
            void setLanguage(event.target.value as typeof language);
          }}
          className={SELECT_CLASS}
        >
          {languages.map((code) => (
            <option key={code} value={code}>
              {t(LANGUAGE_NAME_KEYS[code])}
            </option>
          ))}
        </select>
      </label>

      <Checkbox
        checked={autoloadLastPrinter}
        onChange={(checked) =>
          void PreferencesService.setAutoloadLastPrinter(checked)
        }
      >
        {t("preferences.autoloadLastPrinter")}
      </Checkbox>

      <Checkbox
        checked={autoloadLastMaterial}
        onChange={(checked) =>
          void PreferencesService.setAutoloadLastMaterial(checked)
        }
      >
        {t("preferences.autoloadLastMaterial")}
      </Checkbox>

      <Checkbox
        checked={autoCheckProfiles}
        onChange={(checked) =>
          void PrinterSelectionService.setAutoCheckProfiles(checked)
        }
      >
        {t("printer.profiles.autoCheck")}
      </Checkbox>

      {/* Online version (lot 174, Q20 A): no search for a new version */}
      {!isWeb() && (
        <Checkbox
          checked={autoCheckUpdates}
          onChange={(checked) => void UpdateService.setAutoCheck(checked)}
        >
          {t("preferences.autoCheckUpdates")}
        </Checkbox>
      )}
    </div>
  );
}

function PlatePage(): JSX.Element {
  const { t } = useTranslation();
  const objectGap = usePreferencesStore((state) => state.objectGap);

  return (
    <div className="space-y-3">
      <SettingField
        id="preferences-object-gap"
        label={t("preferences.objectGap")}
        unit="mm"
        value={objectGap}
        parse={parseObjectGap}
        help={t("preferences.objectGapHelp")}
        onCommit={(value) =>
          value === null
            ? Promise.resolve()
            : PreferencesService.setObjectGap(value)
        }
      />
    </div>
  );
}

function ProjectPage(): JSX.Element {
  const { t } = useTranslation();
  const autoSave = usePreferencesStore((state) => state.autoSave);
  const autoSaveInterval = usePreferencesStore(
    (state) => state.autoSaveInterval,
  );

  return (
    <div className="space-y-3">
      <Checkbox
        checked={autoSave}
        onChange={(checked) => void PreferencesService.setAutoSave(checked)}
      >
        {t("preferences.autoSave")}
      </Checkbox>

      <SettingField
        id="preferences-autosave-interval"
        label={t("preferences.autoSaveInterval")}
        unit="min"
        value={autoSaveInterval}
        display={(seconds) => seconds / 60}
        parse={parseAutoSaveMinutes}
        disabled={!autoSave}
        help={t("preferences.autoSaveHelp")}
        onCommit={(value) =>
          value === null
            ? Promise.resolve()
            : PreferencesService.setAutoSaveInterval(value)
        }
      />
    </div>
  );
}

const PAGES: Record<PreferencesPage, () => JSX.Element> = {
  general: GeneralPage,
  plate: PlatePage,
  costs: CostPage,
  project: ProjectPage,
};

export default function PreferencesDialog(): JSX.Element {
  const { t } = useTranslation();
  const open = usePreferencesDialogStore((state) => state.open);
  const page = usePreferencesDialogStore((state) => state.page);
  const Page = PAGES[page];

  // The values saved, read again at each opening
  useEffect(() => {
    if (open) {
      void PreferencesService.load();
    }
  }, [open]);

  const close = (): void => {
    usePreferencesDialogStore.setState({ open: false });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
    >
      <DialogContent
        closeLabel={t("action.close")}
        data-preferences=""
        className="grid max-h-[90vh] grid-rows-[auto_minmax(0,1fr)_auto] text-xs sm:max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle>{t("preferences.title")}</DialogTitle>
          <DialogDescription>{t("preferences.description")}</DialogDescription>
        </DialogHeader>

        <div className="grid min-h-[16rem] grid-cols-[10rem_minmax(0,1fr)] gap-4">
          <nav aria-label={t("preferences.pages")}>
            <ul className="space-y-0.5">
              {PREFERENCES_PAGES.map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    aria-current={item === page ? "page" : undefined}
                    data-preferences-page={item}
                    onClick={() =>
                      usePreferencesDialogStore.setState({ page: item })
                    }
                    className="w-full truncate rounded px-2 py-1 text-start hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:font-medium"
                  >
                    {t(PAGE_TITLE_KEYS[item])}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <section
            aria-label={t(PAGE_TITLE_KEYS[page])}
            className="min-h-0 overflow-y-auto pe-1"
          >
            <h3 className="mb-3 font-medium text-foreground">
              {t(PAGE_TITLE_KEYS[page])}
            </h3>
            <Page />
          </section>
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={close}>
            {t("action.close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
