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
 * Since lot 126 (Preset Library, ADR-042; decision 138 of Noam, Q9, Q10,
 * Q13 and Q17 A): the presets of the user under the 11 shipped presets,
 * in the group "My presets" (by name), and the copies of the project
 * opened in the group "This project"; a preset of the user is shown by
 * its name, "Custom (from <name>)" when values were changed over it. The
 * button "Manage…" opens the window Manage Presets.
 *
 * No business logic: the preset is chosen through PrintSettingsService.
 *
 * Based on:
 * - GUI_SPEC.md 2.6.0 (Print Preset Section, Preset Library)
 * - PRINT_PRESETS_SPEC.md 1.5.0 (Manual Choice, Preset Library)
 * - DECISIONS.md (ADR-041, ADR-042)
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
import { Button } from "../components/ui/button";
import { openPresetManager } from "../dialogs/PresetManagerDialog";
import { useTranslation } from "../hooks/useTranslation";

import { presetKey } from "./RecommendationSection";
import { SELECT_CLASS } from "./profileRows";
import {
  presetText,
  userPresetGroups,
  userPresetIdOf,
  userPresetValue,
} from "./userPresets";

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
  const { t, language } = useTranslation();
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
  const userPresets = usePresetStore((state) => state.userPresets);
  const projectPresets = usePresetStore((state) => state.projectPresets);
  const recommendation = useRecommendationStore((state) =>
    objectId ? state.recommendations[objectId] : undefined,
  );
  const custom = recommendation?.preset.category === "custom";

  const manage = (
    <Button
      variant="outline"
      size="xs"
      aria-label={t("preset.manage")}
      onClick={openPresetManager}
    >
      {t("preset.manageButton")}
    </Button>
  );

  if (!objectId || !printSettings) {
    return (
      <div className="space-y-1">
        <p>—</p>
        {manage}
      </div>
    );
  }

  const automatic = automaticPresetOf(objectId);
  const groups = userPresetGroups(userPresets, projectPresets);
  const linked = [...groups.mine, ...groups.project].find(
    (preset) => preset.id === printSettings.userPresetId,
  );
  const value = linked
    ? userPresetValue(linked.id)
    : (printSettings.preset ?? AUTOMATIC);
  const description =
    custom && recommendation
      ? PrintSettingsService.describePreset(objectId)
      : null;
  const ownValues = Object.keys(printSettings.values).length > 0;

  return (
    <div className="space-y-1">
      <label className="block space-y-1">
        <span className="sr-only">{t("preset.title")}</span>
        <select
          id={PRESET_SELECTOR_ID}
          aria-label={t("preset.title")}
          value={value}
          onChange={(event) => {
            const chosen = event.target.value;
            const presetId = userPresetIdOf(chosen);

            if (presetId !== null) {
              PrintSettingsService.chooseUserPreset([objectId], presetId);
              return;
            }

            PrintSettingsService.choosePreset(
              [objectId],
              chosen === AUTOMATIC ? null : (chosen as ChosenPresetCategory),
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
          {groups.mine.length > 0 && (
            <optgroup label={t("preset.myPresets")} data-user-presets="">
              {groups.mine.map((preset) => (
                <option key={preset.id} value={userPresetValue(preset.id)}>
                  {preset.name}
                </option>
              ))}
            </optgroup>
          )}
          {groups.project.length > 0 && (
            <optgroup label={t("project.thisProject")} data-project-presets="">
              {groups.project.map((preset) => (
                <option key={preset.id} value={userPresetValue(preset.id)}>
                  {preset.name}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </label>

      {description && (description.kind !== "user" || ownValues) && (
        <p
          className="text-muted-foreground"
          data-preset-custom=""
          dir="auto"
        >
          {presetText(description, t, language)}
        </p>
      )}

      {manage}
    </div>
  );
}
