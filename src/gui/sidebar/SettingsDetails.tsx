/**
 * SlicyWeb
 * Settings Details
 *
 * "Details" of the Recommendation section (Phase 10 lot 88, read only
 * until Phase 15): since lot 123 (ADR-041; decision 135 of Noam, Q7 to
 * Q11 A), each value that the export writes can be changed by the user:
 * layer, walls, top and bottom layers, infill and its pattern, supports
 * and their type, adhesion (no raft), nozzle and bed temperatures, fan,
 * minimum layer time, speeds (outer wall, inner walls, infill, travel;
 * the print speed stays shown only) and retraction. A value changed is
 * marked, with ↺; "Back to the recommendation" removes every value of the
 * object.
 *
 * No business logic: the values are kept by PrintSettingsService; the
 * recommendation is generated again with them.
 *
 * Based on:
 * - GUI_SPEC.md 2.5.0 (Recommendation Section, Values Of The User)
 * - RECOMMENDATION_RULES.md 1.3.0 (Values Of The User)
 * - DECISIONS.md (ADR-041)
 */

import { formatQuantity } from "../../i18n/NumberFormatter";
import {
  USER_VALUE_OPTIONS,
  profileValueOf,
  userValueOf,
  type UserValueField,
} from "../../recommendation_engine/UserValues";
import { PrintSettingsService } from "../../services/PrintSettingsService";
import type { Recommendation } from "../../types/Recommendation";
import type { PrintSettingValues } from "../../types/PrintSettings";
import { useTranslation } from "../hooks/useTranslation";

import ValueField from "./ValueField";
import { ProfileRow } from "./profileRows";

/** Unit of each number field */
const UNITS: Partial<Record<UserValueField, string>> = {
  layerHeight: "mm",
  wallCount: "",
  topLayers: "",
  bottomLayers: "",
  infillDensity: "%",
  nozzleTemperature: "°C",
  bedTemperature: "°C",
  fanSpeed: "%",
  minimumLayerTime: "s",
  outerWallSpeed: "mm/s",
  innerWallSpeed: "mm/s",
  infillSpeed: "mm/s",
  travelSpeed: "mm/s",
  retractionDistance: "mm",
  retractionSpeed: "mm/s",
};

/** Dictionary key of the label of each field */
const LABELS: Record<UserValueField, string> = {
  layerHeight: "recommendation.layerHeight",
  wallCount: "recommendation.walls",
  topLayers: "printSettings.topLayers",
  bottomLayers: "printSettings.bottomLayers",
  infillDensity: "printSettings.infillDensity",
  infillPattern: "printSettings.infillPattern",
  supportsEnabled: "recommendation.supports",
  supportType: "printSettings.supportType",
  adhesion: "recommendation.adhesion",
  nozzleTemperature: "recommendation.nozzleTemperature",
  bedTemperature: "recommendation.bedTemperature",
  fanSpeed: "recommendation.fan",
  minimumLayerTime: "printSettings.minimumLayerTime",
  outerWallSpeed: "recommendation.speed.outerWall",
  innerWallSpeed: "recommendation.speed.innerWall",
  infillSpeed: "recommendation.speed.infill",
  travelSpeed: "recommendation.speed.travel",
  retractionDistance: "printSettings.retractionDistance",
  retractionSpeed: "printSettings.retractionSpeed",
};

interface SettingsDetailsProps {
  objectId: string;
  recommendation: Recommendation;
  values: PrintSettingValues;
  /** No value can be changed now (recommendation outdated) */
  disabled: boolean;
}

export default function SettingsDetails({
  objectId,
  recommendation,
  values,
  disabled,
}: SettingsDetailsProps): JSX.Element {
  const { t, language } = useTranslation();
  const profile = recommendation.recommendedProfile;

  const field = (name: UserValueField): JSX.Element => {
    const typed = userValueOf(values, name);
    const used = profileValueOf(profile, name);
    const common = {
      field: name,
      label: t(LABELS[name]),
      changed: typed !== undefined,
      disabled,
      onReset: () => {
        PrintSettingsService.resetValue(objectId, name);
      },
    };

    if (name === "supportsEnabled") {
      return (
        <ValueField
          {...common}
          kind="list"
          value={used ? "yes" : "no"}
          options={[
            { value: "yes", label: t("printSettings.yes") },
            { value: "no", label: t("printSettings.no") },
          ]}
          onCommit={(value) => {
            PrintSettingsService.setValue(objectId, name, value === "yes");
          }}
        />
      );
    }

    if (
      name === "infillPattern" ||
      name === "supportType" ||
      name === "adhesion"
    ) {
      const options: readonly string[] = USER_VALUE_OPTIONS[name];
      const key =
        name === "infillPattern"
          ? "recommendation.pattern"
          : name === "supportType"
            ? "recommendation.supportType"
            : "recommendation.adhesionType";
      const current = String(used);
      // A value of the recommendation that the user cannot choose (a
      // raft, another pattern) is shown first, as it is
      const all = options.includes(current) ? options : [current, ...options];

      return (
        <ValueField
          {...common}
          kind="list"
          value={current}
          options={all.map((value) => ({
            value,
            label: t(`${key}.${value}`),
          }))}
          onCommit={(value) => {
            PrintSettingsService.setValue(objectId, name, value);
          }}
        />
      );
    }

    return (
      <ValueField
        {...common}
        kind="number"
        unit={UNITS[name] ?? ""}
        value={used as number}
        typed={
          typeof typed === "number" && typed !== used ? typed : undefined
        }
        onCommit={(value) => {
          PrintSettingsService.setValue(objectId, name, value);
        }}
      />
    );
  };

  const hasValues = Object.keys(values).length > 0;

  return (
    <div className="mt-1 space-y-1" data-settings-details="">
      {field("layerHeight")}
      {field("wallCount")}
      {field("topLayers")}
      {field("bottomLayers")}
      {field("infillDensity")}
      {field("infillPattern")}
      {field("supportsEnabled")}
      {profile.supports.enabled && field("supportType")}
      {field("adhesion")}
      {field("nozzleTemperature")}
      {field("bedTemperature")}
      {field("fanSpeed")}
      {field("minimumLayerTime")}

      <p className="mt-2 font-medium text-foreground">
        {t("recommendation.speeds")}
      </p>

      <dl>
        <ProfileRow
          label={t("recommendation.speed.print")}
          value={formatQuantity(profile.speed.print, "mm/s", language)}
        />
      </dl>
      {field("outerWallSpeed")}
      {field("innerWallSpeed")}
      {field("infillSpeed")}
      {field("travelSpeed")}

      <p className="mt-2 font-medium text-foreground">
        {t("recommendation.retraction")}
      </p>
      {field("retractionDistance")}
      {field("retractionSpeed")}

      {hasValues && (
        <button
          type="button"
          className="mt-2 rounded border border-input px-2 py-1 text-xs hover:bg-accent disabled:opacity-50"
          disabled={disabled}
          data-reset-values=""
          onClick={() => {
            PrintSettingsService.resetValues(objectId);
          }}
        >
          {t("printSettings.resetValues")}
        </button>
      )}

    </div>
  );
}
