/**
 * SlicyWeb
 * Recommendation Section
 *
 * Recommendation of the selected object in the Properties Panel (Phase 10
 * lot 88; GUI_SPEC.md, Recommendation Section; ADR-035 D3, D12 option B):
 * - status: Up to date, Outdated or No recommendation;
 * - visible: Object type (list "Automatic (<category>)" then the 15
 *   categories, with the confidence level of the automatic
 *   classification), Preset, Warnings (translated text of each code, the
 *   most severe first, with the color of their severity: critical in
 *   red), Recommendation confidence (score out of 100 and its level);
 * - the zones of support (lot 182, SupportZonesRow);
 * - under "Details" (folded by default): quality, infill, supports,
 *   adhesion, temperatures, cooling, speeds, retraction.
 *
 * Values are read-only (the Custom preset comes in Phase 15). Several
 * selected objects: "Select a single object". No printer or no material:
 * "Select a printer and a material" (REC_002). The errors of the
 * generation (REC_001, REC_002) are shown here only. Numbers follow the
 * language (NumberFormatter); a value with its unit is kept left to right
 * in Hebrew (formatQuantity, isolateValue; lot 89).
 *
 * No business logic: values read from the stores; the object type is
 * chosen through RecommendationService.
 *
 * Based on:
 * - GUI_SPEC.md (Recommendation Section)
 * - OBJECT_CLASSIFICATION_SPEC.md 1.2.1 (User Choice, Confidence Levels)
 * - RECOMMENDATION_RULES.md 1.1.2 (Recommendation Warnings, Confidence)
 * - ERROR_CODES_SPEC.md (REC_001, REC_002)
 * - DECISIONS.md (ADR-035 D3, D9, D12)
 */

import { CLASSIFICATION_CATEGORIES } from "../../constants/AnalysisConstants";
import { RECOMMENDATION_CONFIDENCE_LEVELS } from "../../constants/RecommendationConstants";
import {
  formatNumber,
  formatQuantityRange,
} from "../../i18n/NumberFormatter";
import { PrintSettingsService } from "../../services/PrintSettingsService";
import {
  RecommendationService,
  automaticClassificationOf,
  classificationConfidenceLevel,
  effectivePrintSettingsOf,
  temperatureRangeOf,
} from "../../services/RecommendationService";
import { useAnalysisStore } from "../../state/analysisStore";
import { useFilamentStore } from "../../state/filamentStore";
import { useMaterialStore } from "../../state/materialStore";
import { useObjectStore } from "../../state/objectStore";
import { usePrinterStore } from "../../state/printerStore";
import { useRecommendationStore } from "../../state/recommendationStore";
import { useRecommendationTaskStore } from "../../state/recommendationTaskStore";
import type { ClassificationCategory } from "../../types/Classification";
import type { WarningSeverity } from "../../types/Warning";
import { useTranslation } from "../hooks/useTranslation";

import SettingsDetails from "./SettingsDetails";
import SupportZonesRow from "./SupportZonesRow";
import { presetText } from "./userPresets";
import { ProfileRow, SELECT_CLASS } from "./profileRows";

/** Id of the list Object type */
export const OBJECT_TYPE_SELECTOR_ID = "object-type-selector";

/** Value of "Automatic" in the list Object type */
const AUTOMATIC = "";

interface RecommendationSectionProps {
  /** Selected objects */
  objectIds: string[];
}

/** "mechanical_part" → "mechanicalPart" (keys of the dictionaries) */
function camel(value: string): string {
  return value.replace(/_([a-z])/g, (_, letter: string) =>
    letter.toUpperCase(),
  );
}

/** Dictionary key of a category of classification */
export function categoryKey(category: string): string {
  return `classification.${camel(category)}`;
}

/** Dictionary key of the name of a preset (preset.<category>) */
export function presetKey(category: string): string {
  return `preset.${camel(category)}`;
}

/** Dictionary key of the level of a recommendation confidence */
export function recommendationLevelKey(score: number): string {
  const found =
    RECOMMENDATION_CONFIDENCE_LEVELS.find(({ min }) => score >= min) ??
    RECOMMENDATION_CONFIDENCE_LEVELS[
      RECOMMENDATION_CONFIDENCE_LEVELS.length - 1
    ];

  return `recommendation.level.${found.level}`;
}

/** Color of a warning by its severity (critical in red) */
const SEVERITY_CLASS: Record<WarningSeverity, string> = {
  critical: "text-destructive font-medium",
  high: "text-warning",
  medium: "text-warning",
  low: "text-foreground",
  info: "text-muted-foreground",
};

export default function RecommendationSection({
  objectIds,
}: RecommendationSectionProps): JSX.Element {
  const { t, language } = useTranslation();
  const objectId = objectIds.length === 1 ? objectIds[0] : null;

  const classification = useAnalysisStore((state) =>
    objectId ? (state.analysis[objectId]?.classification ?? null) : null,
  );
  const recommendation = useRecommendationStore((state) =>
    objectId ? state.recommendations[objectId] : undefined,
  );
  const error = useRecommendationTaskStore((state) =>
    objectId ? state.errors[objectId] : undefined,
  );
  const hasPrinter = usePrinterStore((state) => state.selectedPrinter !== null);
  const material = useMaterialStore((state) => state.selectedMaterial);
  const hasMaterial = material !== null;
  const filament = useFilamentStore((state) => state.selectedFilament);
  const printSettings = useObjectStore((state) =>
    objectId
      ? state.objects.find((object) => object.objectId === objectId)
          ?.printSettings
      : undefined,
  );

  const number = (value: number): string => formatNumber(value, language);

  if (objectIds.length > 1) {
    return <p>{t("analysis.selectSingle")}</p>;
  }

  if (!objectId) {
    return <p>{t("object.noSelection")}</p>;
  }

  const status = recommendation
    ? t(`result.${recommendation.status}`)
    : t("recommendation.none");

  const automatic = classification
    ? automaticClassificationOf(classification)
    : null;

  const objectType = classification && automatic && (
    <div className="space-y-1">
      <label className="block space-y-1">
        <span className="font-medium text-foreground">
          {t("recommendation.objectType")}
        </span>
        <select
          id={OBJECT_TYPE_SELECTOR_ID}
          value={
            classification.source === "user"
              ? classification.category
              : AUTOMATIC
          }
          onChange={(event) => {
            const value = event.target.value;
            RecommendationService.chooseObjectType(
              objectId,
              value === AUTOMATIC ? null : (value as ClassificationCategory),
            );
          }}
          className={SELECT_CLASS}
        >
          <option value={AUTOMATIC}>
            {t("recommendation.automatic", {
              category: t(categoryKey(automatic.category)),
            })}
          </option>
          {CLASSIFICATION_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {t(categoryKey(category))}
            </option>
          ))}
        </select>
      </label>
      <dl>
        <ProfileRow
          label={t("recommendation.classificationConfidence")}
          value={t(
            `confidence.${camel(classificationConfidenceLevel(automatic.confidenceScore))}`,
          )}
        />
      </dl>
    </div>
  );

  const header = (
    <>
      <dl className="space-y-1">
        <ProfileRow label={t("recommendation.status")} value={status} />
      </dl>

      {objectType}

      {!(hasPrinter && hasMaterial) && (
        <p role="note">{t("recommendation.selectPrinterMaterial")}</p>
      )}

      {error && hasPrinter && hasMaterial && (
        <p
          role="note"
          className={error === "REC_001" ? "text-destructive" : ""}
        >
          {t(`recommendation.error.${error}`)}
        </p>
      )}
    </>
  );

  if (!recommendation) {
    return (
      <div className="space-y-2" data-recommendation-status="none">
        {header}
      </div>
    );
  }

  // Lot 126 (Q10, Q19 A): the name of the preset of the user; "Custom
  // (from …)" only with values changed on the object
  const description = PrintSettingsService.describePreset(objectId);
  const presetLabel = description
    ? presetText(description, t, language)
    : t(presetKey(recommendation.preset.category));
  const custom = Object.keys(printSettings?.values ?? {}).length > 0;

  /** Text of a warning; the range of the temperature for those of Q9 */
  const warningText = (code: string): string => {
    if (
      (code === "NOZZLE_OUT_OF_RANGE" || code === "BED_OUT_OF_RANGE") &&
      material
    ) {
      const range = temperatureRangeOf(
        code === "NOZZLE_OUT_OF_RANGE" ? "nozzle" : "bed",
        material,
        filament,
      );

      if (range) {
        return t(
          `warning.${code}.${range.source}`,
          {
            range: formatQuantityRange(range.min, range.max, "°C", language),
          },
        );
      }
    }

    return t(`warning.${code}`);
  };

  return (
    <div
      className="space-y-2"
      data-recommendation-status={recommendation.status}
    >
      {header}

      <dl className="space-y-1">
        <ProfileRow
          label={t("recommendation.preset")}
          value={presetLabel}
        />
      </dl>

      {/* Lot 182: the zones of support, as they will be exported */}
      <SupportZonesRow
        objectId={objectId}
        recommendation={recommendation}
        disabled={recommendation.status !== "generated"}
      />

      {custom && (
        <p className="text-muted-foreground" data-user-settings="">
          {t("printSettings.changedByYou")}
        </p>
      )}

      <p className="font-medium text-foreground">
        {t("recommendation.warnings")}
      </p>

      {recommendation.warnings.length > 0 ? (
        <ul className="space-y-0.5" aria-label={t("recommendation.warnings")}>
          {recommendation.warnings.map((warning) => (
            <li
              key={warning.code}
              data-severity={warning.severity}
              className={SEVERITY_CLASS[warning.severity]}
            >
              {warningText(warning.code)}
            </li>
          ))}
        </ul>
      ) : (
        <p>{t("recommendation.noWarnings")}</p>
      )}

      <dl className="space-y-1">
        <ProfileRow
          label={t("recommendation.confidence")}
          value={t("recommendation.confidenceValue", {
            score: number(recommendation.confidenceScore),
            level: t(recommendationLevelKey(recommendation.confidenceScore)),
          })}
        />
      </dl>

      <details>
        <summary className="cursor-default font-medium text-foreground">
          {t("recommendation.details")}
        </summary>

        <SettingsDetails
          objectId={objectId}
          recommendation={recommendation}
          values={printSettings?.values ?? {}}
          usedValues={
            printSettings
              ? effectivePrintSettingsOf(printSettings).printSettings.values
              : undefined
          }
          disabled={recommendation.status !== "generated"}
        />
      </details>
    </div>
  );
}
