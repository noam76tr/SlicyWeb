/**
 * SlicyWeb
 * Time And Material Window
 *
 * "Optimize Time And Material" (Phase 15, lot 123; ADR-041; decision 135
 * of Noam, answers to lot 122, Q16 to Q24 A): for the selected object,
 * the current settings first, then the proposals that gain at least 5 %
 * of time or of material (8 at most, the largest gain of time first),
 * each with its time, weight and cost (≈), its gains, and whether the
 * surface and the strength change. The user chooses a row and clicks
 * Apply, or Close. Never started by itself.
 *
 * Opened by Tools > Optimize Time And Material…, the button Optimize… of
 * the Estimation section and the context menu of an object (Q20 A).
 * In Hebrew the window is mirrored; each number stays at the left of its
 * unit (Q26 A).
 *
 * No business logic: the proposals come from PrintSettingsService.
 *
 * Based on:
 * - GUI_SPEC.md 2.5.0 (Time And Material Window)
 * - AI_ENGINE_SPEC.md 1.2.0 (Rules Of Version 1.2.0)
 * - DECISIONS.md (ADR-041)
 */

import { useState } from "react";
import { create } from "zustand";

import { formatQuantity, isolateValue } from "../../i18n/NumberFormatter";
import type { SupportedLanguage } from "../../i18n/LanguageManager";
import type {
  OptimizerResult,
  Proposal,
  ProposalKind,
} from "../../optimization_engine/PrintSettingsOptimizer";
import {
  LAYER_STEP,
  PrintSettingsService,
} from "../../services/PrintSettingsService";
import { useCostSettingsStore } from "../../state/costSettingsStore";
import { useExportStore } from "../../state/exportStore";
import { useObjectStore } from "../../state/objectStore";
import { useRecommendationStore } from "../../state/recommendationStore";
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
import { presetKey } from "../sidebar/RecommendationSection";
import {
  aboutDuration,
  aboutMoney,
  aboutWeight,
} from "../sidebar/estimationFormat";
import { getDisplayNames } from "../sidebar/objectNames";

interface WindowState {
  objectId: string | null;
  result: OptimizerResult | null;
}

const useWindowStore = create<WindowState>(() => ({
  objectId: null,
  result: null,
}));

/** The command can run: one object selected, its recommendation up to date */
export function canOptimizePrintSettings(): boolean {
  const { selectedObjectIds } = useObjectStore.getState();

  return (
    selectedObjectIds.length === 1 &&
    PrintSettingsService.canOptimize(selectedObjectIds[0])
  );
}

/** Opens the window for the selected object (Q21 A) */
export function openPrintOptimization(): void {
  const { selectedObjectIds } = useObjectStore.getState();

  if (selectedObjectIds.length !== 1) {
    return;
  }

  const objectId = selectedObjectIds[0];

  useWindowStore.setState({
    objectId,
    result: PrintSettingsService.propose(objectId),
  });
}

/** Hook: the command can run now (menus and buttons follow the stores) */
export function useCanOptimizePrintSettings(): boolean {
  const selected = useObjectStore((state) =>
    state.selectedObjectIds.length === 1 ? state.selectedObjectIds[0] : null,
  );
  // Follows the recommendation of the selected object
  useRecommendationStore((state) =>
    selected ? state.recommendations[selected] : undefined,
  );

  return selected !== null && PrintSettingsService.canOptimize(selected);
}

function close(): void {
  useWindowStore.setState({ objectId: null, result: null });
}

/** Dictionary key and values of the name of a proposal */
export function proposalName(
  kind: ProposalKind,
  t: (key: string, values?: Record<string, string>) => string,
  language: SupportedLanguage,
): string {
  switch (kind.type) {
    case "current":
      return t("timeMaterial.current");
    case "preset":
      return t(presetKey(kind.preset));
    case "layerUp":
      return t("timeMaterial.layerUp", {
        value: formatQuantity(LAYER_STEP, "mm", language),
      });
    case "wallLess":
      return t("timeMaterial.wallLess");
    case "infillLess":
      return t("timeMaterial.infillLess");
  }
}

const NONE = "—";

export default function PrintOptimizationDialog(): JSX.Element {
  const { t, language } = useTranslation();
  const { objectId, result } = useWindowStore();
  const currency = useCostSettingsStore((state) => state.settings.currency);
  const targetSlicer = useExportStore((state) => state.targetSlicer);
  const objects = useObjectStore((state) => state.objects);
  const recommendations = useRecommendationStore(
    (state) => state.recommendations,
  );
  const [chosen, setChosen] = useState<number>(-1);

  const name = objectId
    ? (getDisplayNames(objects).get(objectId) ?? "")
    : "";

  const gain = (value: number | null): string =>
    value === null || value === 0
      ? NONE
      : isolateValue(
          `${value > 0 ? "−" : "+"}${formatQuantity(Math.abs(value), "%", language)}`,
          language,
        );

  // Cura and PrusaSlicer: one layer height for the plate (Q23 A)
  const plateLayer =
    targetSlicer === "cura" || targetSlicer === "prusaslicer";
  const otherLayers = new Set(
    objects
      .filter((object) => object.visible && object.objectId !== objectId)
      .map(
        (object) =>
          recommendations[object.objectId]?.recommendedProfile.quality
            .layerHeight,
      )
      .filter((value): value is number => value !== undefined),
  );
  const layerNote = (proposal: Proposal): boolean =>
    plateLayer &&
    otherLayers.size > 0 &&
    [...otherLayers].some(
      (layer) =>
        Math.abs(
          layer -
            proposal.recommendation.recommendedProfile.quality.layerHeight,
        ) > 1e-9,
    );

  const rows: Proposal[] = result
    ? [result.current, ...result.proposals]
    : [];

  return (
    <Dialog
      open={objectId !== null}
      onOpenChange={(next) => {
        if (!next) {
          close();
          setChosen(-1);
        }
      }}
    >
      <DialogContent
        className="sm:max-w-2xl"
        closeLabel={t("action.close")}
        data-time-material-window=""
      >
        <DialogHeader>
          <DialogTitle>{t("timeMaterial.title")}</DialogTitle>
          <DialogDescription>
            {t("timeMaterial.description", { name })}
          </DialogDescription>
        </DialogHeader>

        {!result ? (
          <p className="text-xs" data-time-material="none">
            {t("timeMaterial.unavailable")}
          </p>
        ) : (
          <div className="max-h-[60vh] overflow-auto">
            <table className="w-full text-xs" data-time-material="list">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="px-1 py-1 text-start font-normal">
                    {t("timeMaterial.proposal")}
                  </th>
                  <th className="px-1 py-1 text-end font-normal">
                    {t("estimation.printTime")}
                  </th>
                  <th className="px-1 py-1 text-end font-normal">
                    {t("timeMaterial.weight")}
                  </th>
                  <th className="px-1 py-1 text-end font-normal">
                    {t("estimation.total")}
                  </th>
                  <th className="px-1 py-1 text-start font-normal">
                    {t("timeMaterial.quality")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((proposal, index) => {
                  const current = index === 0;
                  const selected = index - 1 === chosen;
                  const { figures } = proposal;
                  const id = `time-material-${index}`;

                  return (
                    <tr
                      key={id}
                      data-proposal={
                        current
                          ? "current"
                          : proposal.kind.type === "preset"
                            ? proposal.kind.preset
                            : proposal.kind.type
                      }
                      data-time-reduction={proposal.timeReduction}
                      data-material-reduction={proposal.materialReduction}
                      className={`border-t border-border align-top ${
                        selected ? "bg-accent" : ""
                      }`}
                      onClick={() => {
                        if (!current) setChosen(index - 1);
                      }}
                    >
                      <td className="px-1 py-1.5">
                        <label className="flex items-start gap-1.5">
                          {current ? (
                            <span className="inline-block w-3.5" />
                          ) : (
                            <input
                              type="radio"
                              name="time-material"
                              id={id}
                              checked={selected}
                              onChange={() => setChosen(index - 1)}
                            />
                          )}
                          <span>
                            <span className={current ? "font-medium" : ""}>
                              {proposalName(proposal.kind, t, language)}
                            </span>
                            {layerNote(proposal) && (
                              <span
                                className="block text-muted-foreground"
                                data-plate-layer=""
                              >
                                {t(`timeMaterial.plateLayer.${targetSlicer}`)}
                              </span>
                            )}
                          </span>
                        </label>
                      </td>
                      <td className="px-1 py-1.5 text-end tabular-nums">
                        <span className="block">
                          {aboutDuration(figures.printTime, language)}
                        </span>
                        {!current && (
                          <span className="block text-muted-foreground">
                            {gain(proposal.timeReduction)}
                          </span>
                        )}
                      </td>
                      <td className="px-1 py-1.5 text-end tabular-nums">
                        <span className="block">
                          {figures.filamentWeight === null
                            ? NONE
                            : aboutWeight(figures.filamentWeight, language)}
                        </span>
                        {!current && (
                          <span className="block text-muted-foreground">
                            {gain(proposal.materialReduction)}
                          </span>
                        )}
                      </td>
                      <td className="px-1 py-1.5 text-end tabular-nums">
                        <span className="block">
                          {figures.totalCost === null
                            ? NONE
                            : aboutMoney(figures.totalCost, currency, language)}
                        </span>
                        {!current && (
                          <span className="block text-muted-foreground">
                            {gain(proposal.costReduction)}
                          </span>
                        )}
                      </td>
                      <td className="px-1 py-1.5">
                        {!current && (
                          <>
                            <span className="block">
                              {t(`timeMaterial.surface.${proposal.surface}`)}
                            </span>
                            <span className="block">
                              {t(`timeMaterial.strength.${proposal.strength}`)}
                            </span>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {result.proposals.length === 0 && (
              <p className="mt-2 text-xs" data-time-material="empty">
                {t("timeMaterial.noProposal")}
              </p>
            )}

            <p className="mt-2 text-xs text-muted-foreground">
              {t("timeMaterial.note")}
            </p>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              close();
              setChosen(-1);
            }}
          >
            {t("action.close")}
          </Button>
          <Button
            size="sm"
            disabled={!result || chosen < 0 || chosen >= result.proposals.length}
            onClick={() => {
              const proposal = result?.proposals[chosen];
              const id = objectId;

              close();
              setChosen(-1);

              if (proposal && id) {
                PrintSettingsService.apply(id, proposal);
              }
            }}
          >
            {t("timeMaterial.apply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
