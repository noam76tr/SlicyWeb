/**
 * SlicyWeb
 * Print Preset Section
 *
 * Settings tab of the Properties Panel (Phase 10 lot 88: the preset of the
 * recommendation, display only). Since lot 123 (Phase 15, ADR-041;
 * decision 135 of Noam, Q4 A), a list: "Automatic (<preset>)" first (the
 * preset of the type of the object), then the 11 shipped presets. The
 * choice belongs to the object; its recommendation is generated again at
 * once. When values were changed (Custom), "Custom (from <preset>)" is
 * written under the list. "—" when no object or several objects are
 * selected (Q6 A: several objects through the context menu).
 *
 * No business logic: the preset is chosen through PrintSettingsService.
 *
 * Based on:
 * - GUI_SPEC.md 2.5.0 (Print Preset Section)
 * - PRINT_PRESETS_SPEC.md 1.4.0 (Manual Choice)
 * - DECISIONS.md (ADR-041)
 */

import { CHOSEN_PRESET_CATEGORIES } from "../../constants/PresetConstants";
import {
  PrintSettingsService,
  automaticPresetOf,
} from "../../services/PrintSettingsService";
import { useAnalysisStore } from "../../state/analysisStore";
import { useObjectStore } from "../../state/objectStore";
import { usePresetStore } from "../../state/presetStore";
import { useRecommendationStore } from "../../state/recommendationStore";
import type { ChosenPresetCategory } from "../../types/PrintSettings";
import { useTranslation } from "../hooks/useTranslation";

import { presetKey } from "./RecommendationSection";
import { SELECT_CLASS } from "./profileRows";

/** Id of the list Print preset */
export const PRESET_SELECTOR_ID = "preset-selector";

/** Value of "Automatic" in the list */
const AUTOMATIC = "";

interface PresetSectionProps {
  objectIds: string[];
}

export default function PresetSection({
  objectIds,
}: PresetSectionProps): JSX.Element {
  const { t } = useTranslation();
  const objectId = objectIds.length === 1 ? objectIds[0] : null;
  const printSettings = useObjectStore((state) =>
    objectId
      ? state.objects.find((object) => object.objectId === objectId)
          ?.printSettings
      : undefined,
  );
  // The automatic preset follows the classification and the presets
  useAnalysisStore((state) =>
    objectId ? state.analysis[objectId]?.classification : undefined,
  );
  usePresetStore((state) => state.presets);
  const custom = useRecommendationStore((state) =>
    objectId
      ? state.recommendations[objectId]?.preset.category === "custom"
      : false,
  );

  if (!objectId || !printSettings) {
    return <p>—</p>;
  }

  const automatic = automaticPresetOf(objectId);
  const base = printSettings.preset ?? automatic;

  return (
    <div className="space-y-1">
      <label className="block space-y-1">
        <span className="sr-only">{t("preset.title")}</span>
        <select
          id={PRESET_SELECTOR_ID}
          aria-label={t("preset.title")}
          value={printSettings.preset ?? AUTOMATIC}
          onChange={(event) => {
            const value = event.target.value;

            PrintSettingsService.choosePreset(
              [objectId],
              value === AUTOMATIC ? null : (value as ChosenPresetCategory),
            );
          }}
          className={SELECT_CLASS}
        >
          <option value={AUTOMATIC}>
            {automatic
              ? t("preset.automatic", { preset: t(presetKey(automatic)) })
              : t("preset.automaticNone")}
          </option>
          {CHOSEN_PRESET_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {t(presetKey(category))}
            </option>
          ))}
        </select>
      </label>

      {custom && base && (
        <p className="text-muted-foreground" data-preset-custom="">
          {t("preset.customFrom", { preset: t(presetKey(base)) })}
        </p>
      )}
    </div>
  );
}
