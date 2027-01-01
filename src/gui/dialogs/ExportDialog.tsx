/**
 * SlicyWeb
 * Export Dialog
 *
 * The Export window (Phase 14, lot 117; SLICER_EXPORT_SPEC.md 2.2.0, Export
 * Window; GUI_SPEC.md, Export Window; lot 115 Q23 to Q26 A):
 * - the target slicer (OrcaSlicer, Bambu Studio, Cura, lot 118,
 *   PrusaSlicer, lot 119), and the versions the files are made for;
 * - while analyses run: "Waiting…" and Cancel (Q19 A);
 * - the exported objects with their main settings, the rest under
 *   Details; the hidden objects not exported; what blocks (in red), the
 *   critical warnings of the recommendations (in red, they do not block,
 *   Q22 A), the warnings of the export;
 * - Export…: the Save dialog of Windows (main process);
 * - the report in the same window: the files written, their folder and
 *   "Show in folder", what was exported, the warnings, what to do in the
 *   slicer (the steps of Cura differ: printer, profile, Open File(s); for
 *   PrusaSlicer, the profiles to choose, then Import, lot 119); since
 *   lot 181 (decision 187), one filament file for OrcaSlicer and Bambu
 *   Studio, the stable profile of Cura imported again only when its
 *   values changed, no values to copy for PrusaSlicer; the
 *   preset of each object, by the name of the preset of the user (lot
 *   126, ADR-042, Q19 A).
 *
 * Presentation only: SlicerExportService does the work.
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.3.0
 * - GUI_SPEC.md (Export Window)
 */

import { ListChecks, ShieldCheck } from "lucide-react";
import { useEffect } from "react";

import { formatNumber, formatQuantity } from "../../i18n/NumberFormatter";
import {
  EXPORTED_SLICERS,
  SLICER_NAMES,
  type TargetSlicer,
} from "../../constants/SlicerExportConstants";
import {
  SlicerExportService,
  canExport,
  shownSlicer,
} from "../../services/SlicerExportService";
import { useExportStore } from "../../state/exportStore";
import { useObjectStore } from "../../state/objectStore";
import { useRecommendationStore } from "../../state/recommendationStore";
import type { ExportIssue, ManualSetting } from "../../types/SlicerExport";
import type { Object3D } from "../../types/Object3D";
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
import { useTranslation } from "../hooks/useTranslation";
import { getDisplayNames } from "../sidebar/objectNames";
import { useSlotColorName } from "../sidebar/ProjectFilamentsSection";
import { presetKey } from "../sidebar/RecommendationSection";
import { isolateName } from "../sidebar/userPresets";

/** Labels of the settings named by EXP_004 */
const SETTING_KEYS: Record<string, string> = {
  layerHeight: "recommendation.layerHeight",
  wallCount: "recommendation.walls",
  topLayers: "recommendation.topBottomLayers",
  bottomLayers: "recommendation.topBottomLayers",
  infillDensity: "recommendation.infill",
  printSpeed: "recommendation.speed.print",
  outerWallSpeed: "recommendation.speed.outerWall",
  innerWallSpeed: "recommendation.speed.innerWall",
  infillSpeed: "recommendation.speed.infill",
  travelSpeed: "recommendation.speed.travel",
  nozzleTemperature: "recommendation.nozzleTemperature",
  bedTemperature: "recommendation.bedTemperature",
  fanSpeed: "recommendation.fan",
  minimumLayerTime: "export.minimumLayerTime",
  retractionDistance: "recommendation.retraction",
  retractionSpeed: "recommendation.retraction",
};

/** Labels and units of the settings to set by hand (PrusaSlicer, lot 119) */
const MANUAL_SETTINGS: Record<
  ManualSetting["setting"],
  { label: string; unit: string | null }
> = {
  nozzleTemperature: { label: "recommendation.nozzleTemperature", unit: "°C" },
  bedTemperature: { label: "recommendation.bedTemperature", unit: "°C" },
  fanSpeed: { label: "recommendation.fan", unit: "%" },
  minimumLayerTime: { label: "export.minimumLayerTime", unit: "s" },
  retractionDistance: { label: "export.retractionDistance", unit: "mm" },
  retractionSpeed: { label: "export.retractionSpeed", unit: "mm/s" },
  travelSpeed: { label: "recommendation.speed.travel", unit: "mm/s" },
  skirt: { label: "recommendation.adhesionType.skirt", unit: null },
  vaseMode: { label: "export.vaseMode", unit: null },
};

function namesOf(objects: Object3D[]): (objectId: string) => string {
  const names = getDisplayNames(objects);

  return (objectId) => names.get(objectId) ?? objectId;
}

/** Opens the Export window (File > Export To Slicer, Ctrl+E, Export) */
export function openExport(): void {
  SlicerExportService.openWindow(namesOf(useObjectStore.getState().objects));
}

/** The Export window may be opened */
export { canExport };

function IssueList({
  issues,
  tone,
  label,
}: {
  issues: ExportIssue[];
  tone: "error" | "warning";
  label: string;
}): JSX.Element | null {
  const { t } = useTranslation();

  if (issues.length === 0) {
    return null;
  }

  const text = (issue: ExportIssue): string => {
    const params: Record<string, string> = { ...issue.params };

    if (params.setting) {
      params.setting = t(SETTING_KEYS[params.setting] ?? params.setting);
    }

    return t(issue.key, params);
  };

  return (
    <section aria-label={label} className="space-y-1">
      <h3 className="font-medium text-foreground">{label}</h3>
      <ul className="space-y-0.5">
        {issues.map((issue, index) => (
          <li
            key={`${issue.code}-${index}`}
            data-export-issue={issue.code}
            className={
              tone === "error" ? "text-destructive font-medium" : "text-warning"
            }
          >
            <span dir="auto">{text(issue)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The objects exported and their main settings, the rest under Details */
function PlateSettings(): JSX.Element {
  const { t, language } = useTranslation();
  const objects = useObjectStore((state) => state.objects);
  const recommendations = useRecommendationStore(
    (state) => state.recommendations,
  );
  const names = getDisplayNames(objects);
  const visible = objects.filter((object) => object.visible);
  const hidden = objects.length - visible.length;

  const cell = "px-2 py-1 text-start";

  return (
    <section aria-label={t("export.objects")} className="space-y-2">
      <h3 className="font-medium text-foreground">{t("export.objects")}</h3>
      <div className="max-h-48 overflow-auto rounded border border-border">
        <table className="w-full text-xs" data-export-objects>
          <thead className="bg-muted">
            <tr>
              <th className={cell}>{t("export.object")}</th>
              <th className={cell}>{t("recommendation.layerHeight")}</th>
              <th className={cell}>{t("recommendation.walls")}</th>
              <th className={cell}>{t("recommendation.infill")}</th>
              <th className={cell}>{t("recommendation.supports")}</th>
              <th className={cell}>{t("recommendation.adhesion")}</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((object) => {
              const profile =
                recommendations[object.objectId]?.recommendedProfile;

              return (
                <tr key={object.objectId} data-export-object={object.objectId}>
                  <td className={cell}>
                    <span dir="auto">{names.get(object.objectId)}</span>
                  </td>
                  {profile ? (
                    <>
                      <td className={cell}>
                        {formatQuantity(profile.quality.layerHeight, "mm", language)}
                      </td>
                      <td className={cell}>{profile.quality.wallCount}</td>
                      <td className={cell}>
                        {formatQuantity(profile.infillDensity, "%", language)}
                      </td>
                      <td className={cell}>
                        {profile.supports.enabled &&
                        profile.supports.type !== "none"
                          ? t("recommendation.supportsYes", {
                              type: t(
                                `recommendation.supportType.${profile.supports.type}`,
                              ),
                            })
                          : t("recommendation.supportsNo")}
                      </td>
                      <td className={cell}>
                        {profile.vaseMode
                          ? t("export.vaseMode")
                          : t(`recommendation.adhesionType.${profile.adhesion}`)}
                      </td>
                    </>
                  ) : (
                    <td className={cell} colSpan={5}>
                      {t("export.noRecommendation")}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {hidden > 0 && (
        <p data-export-hidden>{t("export.hidden", { count: hidden })}</p>
      )}

      <details>
        <summary className="cursor-pointer">{t("recommendation.details")}</summary>
        <div className="mt-1 max-h-40 overflow-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted">
              <tr>
                <th className={cell}>{t("export.object")}</th>
                <th className={cell}>{t("recommendation.topBottomLayers")}</th>
                <th className={cell}>{t("recommendation.speeds")}</th>
                <th className={cell}>{t("recommendation.nozzleTemperature")}</th>
                <th className={cell}>{t("recommendation.bedTemperature")}</th>
                <th className={cell}>{t("recommendation.fan")}</th>
                <th className={cell}>{t("recommendation.retraction")}</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((object) => {
                const profile =
                  recommendations[object.objectId]?.recommendedProfile;

                return profile ? (
                  <tr key={object.objectId}>
                    <td className={cell}>
                      <span dir="auto">{names.get(object.objectId)}</span>
                    </td>
                    <td className={cell}>
                      {profile.quality.topLayers} / {profile.quality.bottomLayers}
                    </td>
                    <td className={cell}>
                      {[
                        profile.speed.outerWall,
                        profile.speed.innerWall,
                        profile.speed.infill,
                        profile.speed.travel,
                      ]
                        .map((speed) => formatQuantity(speed, "mm/s", language))
                        .join(" · ")}
                    </td>
                    <td className={cell}>
                      {formatQuantity(profile.temperature.nozzle, "°C", language)}
                    </td>
                    <td className={cell}>
                      {formatQuantity(profile.temperature.bed, "°C", language)}
                    </td>
                    <td className={cell}>
                      {formatQuantity(profile.cooling.fanSpeed, "%", language)}
                    </td>
                    <td className={cell}>
                      {formatQuantity(profile.retraction.distance, "mm", language)}
                      {" · "}
                      {formatQuantity(profile.retraction.speed, "mm/s", language)}
                    </td>
                  </tr>
                ) : null;
              })}
            </tbody>
          </table>
          <p className="mt-1 text-muted-foreground">{t("export.speedsOrder")}</p>
        </div>
      </details>
    </section>
  );
}

/** Critical warnings of the recommendations: in red, they do not block */
function CriticalWarnings(): JSX.Element | null {
  const { t } = useTranslation();
  const objects = useObjectStore((state) => state.objects);
  const recommendations = useRecommendationStore(
    (state) => state.recommendations,
  );
  const names = getDisplayNames(objects);
  const lines = objects
    .filter((object) => object.visible)
    .flatMap((object) =>
      (recommendations[object.objectId]?.warnings ?? [])
        .filter((warning) => warning.severity === "critical")
        .map((warning) => ({
          objectId: object.objectId,
          code: warning.code,
          text: t("export.criticalWarning", {
            object: names.get(object.objectId) ?? "",
            warning: t(`warning.${warning.code}`),
          }),
        })),
    );

  if (lines.length === 0) {
    return null;
  }

  return (
    <ul className="space-y-0.5" aria-label={t("recommendation.warnings")}>
      {lines.map((line) => (
        <li
          key={`${line.objectId}-${line.code}`}
          data-export-critical={line.code}
          className="font-medium text-destructive"
        >
          <span dir="auto">{line.text}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Where to save the settings of each slicer before the import (lot 183,
 * Noam: menus read in the code of OrcaSlicer 2.5.2, Bambu Studio,
 * PrusaSlicer 2.9.2 and Cura 5.13)
 */
const BACKUP_MENUS: Record<TargetSlicer, string> = {
  orcaslicer: "export.safety.menu.bambu",
  bambustudio: "export.safety.menu.bambu",
  prusaslicer: "export.safety.menu.prusa",
  cura: "export.safety.menu.cura",
};

/**
 * Lot 183 (Noam): before the import, the settings of the user are not
 * changed. Checked in the code of the slicers: OrcaSlicer and Bambu Studio
 * never replace a profile of the slicer and ask before replacing a profile
 * of the user with the same name (a previous export of SlicyWeb); Cura
 * never replaces a profile (it adds "#2"); PrusaSlicer imports no profile
 */
function SafetyNote({
  slicer,
  presetName,
}: {
  slicer: TargetSlicer;
  presetName: string | null;
}): JSX.Element {
  const { t, language } = useTranslation();
  const name = SLICER_NAMES[slicer];
  let text: string;

  if (slicer === "prusaslicer" || !presetName) {
    text = t("export.safety.noProfile", { slicer: name });
  } else if (slicer === "cura") {
    text = t("export.safety.curaProfile", {
      name: isolateName(presetName, language),
    });
  } else {
    text = t("export.safety.filamentProfile", {
      slicer: name,
      name: isolateName(presetName, language),
    });
  }

  return (
    <section
      aria-label={t("export.safety.title")}
      className="flex gap-3 rounded-md border-2 border-emerald-600/60 bg-emerald-50 p-3 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-50"
      data-export-safety={slicer}
    >
      <ShieldCheck aria-hidden className="mt-0.5 size-6 shrink-0 text-emerald-600" />
      <div className="space-y-1">
        <h3 className="font-semibold">{t("export.safety.title")}</h3>
        {/* The direction of the page: the text may start with "SlicyWeb" */}
        <p data-export-safety-text>
          {text}
        </p>
        <p data-export-safety-backup>
          {t("export.safety.backup", {
            slicer: name,
            menu: isolateName(t(BACKUP_MENUS[slicer]), language),
          })}
        </p>
      </div>
    </section>
  );
}

function Report(): JSX.Element | null {
  const { t, language } = useTranslation();
  const report = useExportStore((state) => state.report);
  const profileStatus = useExportStore((state) => state.profileStatus);

  if (!report) {
    return null;
  }

  const slicer = SLICER_NAMES[report.slicer];
  const model = report.files[0];
  const steps: string[] = [];
  // Lot 190 (Q27 A): one line per slot of the filaments
  const slotSteps = (key: string): string[] =>
    report.filamentSlots.map((slot) =>
      t(slot.profile ? `${key}Profile` : key, {
        number: formatNumber(slot.slot, language),
        material: slot.material,
        color: slot.colorName,
        profile: slot.profile ?? "",
        slicer,
      }),
    );

  if (report.slicer === "prusaslicer") {
    // PrusaSlicer (lot 119): the profiles of PrusaSlicer, then the 3MF
    // imported (not opened as a project). Lot 181 (decision 187, Q23 A):
    // no values to copy, only the vase mode when every object is a vase
    steps.push(
      t("export.step.prusaChoose", {
        printer: report.printer,
        material: report.material,
      }),
    );

    if (report.filamentSlots.length > 0) {
      steps.push(
        t("export.step.prusaSlots", {
          count: formatNumber(report.filamentSlots.length, language),
        }),
        ...slotSteps("export.step.slot"),
      );
    }

    if (report.manualSettings.length > 0) {
      steps.push(t("export.step.prusaManual"));
    }

    steps.push(t("export.step.prusaImport", { file: model }));
  } else if (report.slicer === "cura") {
    // Cura (lot 118): the printer active, the profile imported, the 3MF
    if (report.printerProfile) {
      steps.push(
        t("export.step.curaAddPrinter", { printer: report.printerProfile }),
      );
    } else {
      steps.push(t("export.step.curaChoosePrinter"));
    }

    if (report.presetName && report.files.length > 1) {
      // Lot 181 (Q22 A): the stable profile, imported again only when
      // its values changed
      const profile = { name: report.presetName, file: report.files[1] };

      if (profileStatus === "unchanged") {
        steps.push(t("export.step.curaProfileUnchanged", profile));
      } else if (profileStatus === "changed") {
        steps.push(t("export.step.curaProfileChanged", profile));
      } else {
        steps.push(t("export.step.curaImportProfile", profile));
      }

      steps.push(t("export.step.curaSelectProfile", profile));
    }

    steps.push(...slotSteps("export.step.curaSlot"));

    steps.push(t("export.step.curaOpenFile", { file: model }));
  } else {
    // OrcaSlicer, Bambu Studio. Lot 181 (decision 187, Q21 A): one file to
    // import (the filament), a process of the slicer chosen
    const process = report.processProfile ?? "";

    const filamentFiles = report.files.slice(1);
    // Lot 191 (decision 202): the slicer adds the filaments 2 and more when
    // the project is opened, so the profile of each slot (slot 1 too) is
    // chosen after it; a slot left on a profile of the slicer can give
    // the message of the plate quoted
    let slotsAfterOpen = false;

    if (report.presetName && report.printerProfile && filamentFiles.length > 1) {
      steps.push(
        t("export.step.addPrinter", { slicer, printer: report.printerProfile }),
        t("export.step.importConfigs", {
          count: formatNumber(filamentFiles.length, language),
          files: filamentFiles.join(", "),
        }),
        t("export.step.selectPrinterProcess", {
          printer: report.printerProfile,
          process,
        }),
      );
      slotsAfterOpen = true;
    } else if (report.presetName && report.printerProfile) {
      steps.push(
        t("export.step.addPrinter", { slicer, printer: report.printerProfile }),
        t("export.step.importConfig", { file: report.files[1] }),
        t("export.step.selectProfiles", {
          printer: report.printerProfile,
          name: report.presetName,
          process,
        }),
      );
    } else if (report.printerProfile) {
      steps.push(
        t("export.step.addPrinter", { slicer, printer: report.printerProfile }),
        t("export.step.selectProcess", {
          printer: report.printerProfile,
          process,
        }),
      );
    } else {
      steps.push(t("export.step.choosePrinter"));
    }

    steps.push(t("export.step.openProject", { file: model }));

    if (slotsAfterOpen) {
      steps.push(
        // Decision 203: the slicer gives the new lines its own colors
        // (no color can go in the 3MF without a whole project config)
        t("export.step.slotColors"),
        t("export.step.slotsAfterOpen", {
          count: formatNumber(report.filamentSlots.length, language),
        }),
        ...slotSteps("export.step.slot"),
        t("export.step.slotWrongProfile"),
      );
    } else if (report.filamentSlots.length > 0) {
      steps.push(...slotSteps("export.step.slot"));
    }

    if (report.slicer === "bambustudio" && report.filamentSlots.length > 0) {
      steps.push(t("export.step.bambuSync"));
    }
  }

  return (
    <div className="space-y-3" data-export-report>
      <p className="font-medium text-foreground" role="status">
        {t("export.done", { count: report.objects.length, slicer })}
      </p>

      <section aria-label={t("export.files")} className="space-y-1">
        <h3 className="font-medium text-foreground">{t("export.files")}</h3>
        <ul className="space-y-0.5">
          {report.files.map((file) => (
            <li key={file} data-export-file>
              <span dir="auto">{file}</span>
            </li>
          ))}
        </ul>
        {/* Online version (lot 172, Q14 A): downloaded, no folder */}
        {isWeb() ? (
          <p className="text-muted-foreground" data-export-downloaded>
            {t("export.downloaded")}
          </p>
        ) : (
          <>
            <p className="text-muted-foreground" data-export-folder>
              <span dir="auto">{report.folder}</span>
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void SlicerExportService.showInFolder()}
            >
              {t("export.showInFolder")}
            </Button>
          </>
        )}
      </section>

      {/* Lot 126 (Q19 A): the preset of each object */}
      <section aria-label={t("export.objectPresets")} className="space-y-1">
        <h3 className="font-medium text-foreground">
          {t("export.objectPresets")}
        </h3>
        <ul className="space-y-0.5" data-export-presets>
          {report.objects.map((object, index) => (
            <li key={`${index}-${object.name}`} data-export-preset>
              <span dir="auto">
                {t("export.objectPreset", {
                  name: isolateName(object.name, language),
                  preset: object.userPresetName
                    ? isolateName(object.userPresetName, language)
                    : t(presetKey(object.presetCategory)),
                })}
              </span>
              {/* Lot 183 (Q14 to Q19 A): the expert settings written */}
              {object.expert.length > 0 && (
                <span
                  className="block text-muted-foreground"
                  dir="auto"
                  data-export-expert={object.expert.join(" ")}
                >
                  {t("export.objectExpert", {
                    list: object.expert
                      .map((code) => t(`export.expert.${code}`))
                      .join(", "),
                  })}
                </span>
              )}
              {/* Lot 139 (Q17 A): the part cut under the plate */}
              {object.cutDepth !== null && (
                <span className="block text-muted-foreground" dir="auto" data-export-cut>
                  {t("export.objectCut", {
                    name: isolateName(object.name, language),
                    depth: formatQuantity(object.cutDepth, t("unit.mm"), language),
                  })}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {report.hiddenCount > 0 && (
        <p>{t("export.hiddenNotExported", { count: report.hiddenCount })}</p>
      )}

      <IssueList
        issues={report.warnings}
        tone="warning"
        label={t("recommendation.warnings")}
      />

      {/* Lot 183 (Noam): the settings of the user are not changed */}
      <SafetyNote slicer={report.slicer} presetName={report.presetName} />

      {/*
        Lot 183 (Noam): the steps in a box that catches the eye, the name
        of the slicer as its title, numbered steps (numbers drawn by a CSS
        counter, out of the text of each step)
      */}
      <section
        aria-label={t("export.inSlicer", { slicer })}
        className="space-y-2 rounded-md border-2 border-primary bg-primary/5 p-3"
        data-export-steps-box
      >
        <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
          <ListChecks aria-hidden className="size-6 shrink-0 text-primary" />
          <span dir="auto">{t("export.inSlicer", { slicer })}</span>
        </h3>
        <ol className="space-y-1.5 [counter-reset:step]" data-export-steps>
          {steps.map((step) => (
            <li
              key={step}
              className="flex gap-2 [counter-increment:step] before:flex before:size-6 before:shrink-0 before:items-center before:justify-center before:rounded-full before:bg-primary before:text-xs before:font-semibold before:text-primary-foreground before:content-[counter(step)]"
            >
              <span dir="auto" className="pt-0.5">
                {step}
              </span>
            </li>
          ))}
        </ol>
        <p className="text-muted-foreground">{t("export.otherSettings", { slicer })}</p>
      </section>

      {report.manualSettings.length > 0 && (
        <section aria-label={t("export.manual", { slicer })} className="space-y-1">
          <h3 className="font-medium text-foreground">
            {t("export.manual", { slicer })}
          </h3>
          <ul className="space-y-0.5" data-export-manual>
            {report.manualSettings.map((item) => {
              const { label, unit } = MANUAL_SETTINGS[item.setting];
              const value =
                typeof item.value === "boolean"
                  ? t(item.value ? "export.yes" : "export.no")
                  : formatQuantity(item.value, unit ?? "", language);

              return (
                <li key={item.setting} data-export-manual-setting={item.setting}>
                  <span dir="auto">
                    {t("export.manualValue", { setting: t(label), value })}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function ExportDialog(): JSX.Element {
  const { t } = useTranslation();
  const open = useExportStore((state) => state.open);
  const step = useExportStore((state) => state.step);
  const check = useExportStore((state) => state.check);
  const failure = useExportStore((state) => state.failure);
  // The slicer shown follows the project and the last choice
  useExportStore((state) => state.targetSlicer);
  useExportStore((state) => state.lastSlicer);
  const objects = useObjectStore((state) => state.objects);
  const slicer = shownSlicer();

  // The names of the Object Panel, read again when they change
  useEffect(() => {
    if (open) {
      SlicerExportService.setNames(namesOf(objects));
    }
  }, [open, objects]);

  // Lot 190: the names of the colors of the slots, in the language shown
  const colorName = useSlotColorName();

  useEffect(() => {
    SlicerExportService.setColorNames(colorName);
  }, [colorName]);

  const close = (): void => {
    SlicerExportService.closeWindow();
  };

  const busy = step === "exporting";
  const blocked = (check?.errors.length ?? 0) > 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) close();
      }}
    >
      <DialogContent
        closeLabel={t("action.close")}
        data-export-window=""
        className="grid max-h-[90vh] grid-rows-[auto_minmax(0,1fr)_auto] text-xs sm:max-w-3xl"
      >
        <DialogHeader>
          <DialogTitle>{t("export.title")}</DialogTitle>
          <DialogDescription>{t("export.description")}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 space-y-3 overflow-y-auto pe-1">
          <fieldset className="space-y-1" disabled={busy}>
            <legend className="font-medium text-foreground">
              {t("export.slicer")}
            </legend>
            <div className="flex flex-wrap gap-4" role="radiogroup">
              {EXPORTED_SLICERS.map((item) => (
                <label key={item} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="export-slicer"
                    value={item}
                    checked={item === slicer}
                    data-export-slicer={item}
                    onChange={() => void SlicerExportService.chooseSlicer(item)}
                  />
                  <span>{SLICER_NAMES[item]}</span>
                </label>
              ))}
            </div>
            {check && check.versions.length > 0 && step !== "done" && (
              <p className="text-muted-foreground">
                {t("export.versions", {
                  slicer: SLICER_NAMES[slicer],
                  versions: check.versions.join(", "),
                })}
              </p>
            )}
          </fieldset>

          {step === "waiting" && <p role="status">{t("export.waiting")}</p>}
          {step === "checking" && <p role="status">{t("export.checking")}</p>}
          {step === "failed" && failure && (
            <p className="font-medium text-destructive" role="alert" data-export-failure={failure}>
              {t(`export.error.${failure}`)}
            </p>
          )}

          {(step === "ready" || step === "exporting") && check && (
            <>
              <IssueList
                issues={check.errors}
                tone="error"
                label={t("export.blocked")}
              />
              <CriticalWarnings />
              <PlateSettings />
              {(check.printerProfile || check.filamentProfile) && (
                <p data-export-profiles>
                  {check.printerProfile &&
                    t("export.printerProfile", {
                      slicer: SLICER_NAMES[slicer],
                      printer: check.printerProfile,
                    })}
                  {check.filamentProfile && (
                    <>
                      {" "}
                      {t("export.filamentProfile", {
                        filament: check.filamentProfile,
                      })}
                    </>
                  )}
                </p>
              )}
              <IssueList
                issues={check.warnings}
                tone="warning"
                label={t("recommendation.warnings")}
              />
              <p className="text-muted-foreground">
                {t(
                  slicer === "cura"
                    ? "export.filesInfoCura"
                    : slicer === "prusaslicer"
                      ? "export.filesInfoPrusa"
                      : "export.filesInfo",
                )}
              </p>
            </>
          )}

          {step === "done" && <Report />}
        </div>

        <DialogFooter>
          {step === "done" ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => SlicerExportService.back()}
              >
                {t("export.again")}
              </Button>
              <Button size="sm" onClick={close}>
                {t("action.close")}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={close} disabled={busy}>
                {t("action.cancel")}
              </Button>
              <Button
                size="sm"
                data-export-confirm
                disabled={step !== "ready" || blocked || !canExport()}
                onClick={() =>
                  void SlicerExportService.exportPlate({
                    title: t("export.dialog.title"),
                    filterName: t("export.dialog.filterName"),
                  })
                }
              >
                {t("export.confirm")}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
