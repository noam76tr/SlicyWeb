/**
 * SlicyWeb
 * Support Zones Row
 *
 * Line "Supports" of the Recommendation section (Phase 19, lot 182;
 * decision 187 of Noam, Q24, Q25 A; GUI_SPEC.md, Support Display): the
 * type of the supports, the number of zones that will be supported and
 * their area ("tree, 3 zones, 420 mm²"), as they will be exported; "No"
 * when the user chose no support or nothing needs one.
 * - while the Support Display is on: a click on a zone adds or removes it
 *   (said by a line of help);
 * - "Back to the zones of SlicyWeb" when the user changed a zone;
 * - after a rotation, a scale or a sink, the changes no longer apply: a
 *   line says so (Q25 A).
 * The type itself is chosen under Details (Supports, Type of supports).
 *
 * No business logic: the plan of the zones is given by SupportZoneService.
 *
 * Based on:
 * - GUI_SPEC.md (Recommendation Section, Support Display)
 * - CLAUDE.md (Internationalization Rule)
 */

import { formatNumber, formatQuantity } from "../../i18n/NumberFormatter";
import { SupportZoneService } from "../../services/SupportZoneService";
import { useAnalysisTaskStore } from "../../state/analysisTaskStore";
import { useObjectStore } from "../../state/objectStore";
import { useViewportStore } from "../../state/viewportStore";
import type { Recommendation } from "../../types/Recommendation";
import { useTranslation } from "../hooks/useTranslation";

import { ProfileRow } from "./profileRows";

interface SupportZonesRowProps {
  objectId: string;
  recommendation: Recommendation;
  disabled: boolean;
}

export default function SupportZonesRow({
  objectId,
  recommendation,
  disabled,
}: SupportZonesRowProps): JSX.Element | null {
  const { t, language } = useTranslation();
  // Read again when the object (its changes, its settings, its turn) or
  // its zones change
  const object = useObjectStore((state) =>
    state.objects.find((item) => item.objectId === objectId),
  );
  const zones = useAnalysisTaskStore((state) => state.supportZones[objectId]);
  const showSupports = useViewportStore((state) => state.showSupports);

  if (!object || !zones) {
    return null;
  }

  const plan = SupportZoneService.planOf(objectId);

  if (!plan) {
    return null;
  }

  const profile = recommendation.recommendedProfile;
  const shown =
    plan.enabled && profile.supports.type !== "none" && !profile.vaseMode;
  const value = shown
    ? t("supports.summary", {
        type: t(`recommendation.supportType.${profile.supports.type}`),
        count: formatNumber(plan.count, language),
        area: formatQuantity(Math.round(plan.area), "mm²", language),
      })
    : t("recommendation.supportsNo");

  return (
    <div className="space-y-1" data-support-zones={shown ? plan.count : 0}>
      <dl>
        <ProfileRow label={t("recommendation.supports")} value={value} />
      </dl>

      {plan.stale && (
        <p className="text-muted-foreground" data-support-stale="">
          {t("supports.stale")}
        </p>
      )}

      {showSupports && plan.zones.length > 0 && (
        <p className="text-muted-foreground">{t("supports.hint")}</p>
      )}

      {(plan.changed || plan.stale) && (
        <button
          type="button"
          className="rounded border border-input px-2 py-1 text-xs hover:bg-accent disabled:opacity-50"
          disabled={disabled}
          data-reset-support-zones=""
          onClick={() => {
            SupportZoneService.reset(objectId);
          }}
        >
          {t("supports.reset")}
        </button>
      )}
    </div>
  );
}
