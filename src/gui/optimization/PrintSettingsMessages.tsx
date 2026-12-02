/**
 * SlicyWeb
 * Print Settings Messages
 *
 * Messages over the 3D viewport about the print settings (Phase 15, lot
 * 123; ADR-041; decision 135 of Noam):
 * - "Temperatures, fan and retraction set again for the new material"
 *   (Q11 A), with the names of the objects;
 * - "<name>: Draft applied: −47 % time, −31 % material" (Q25 A);
 * - "Temperatures, fan and retraction not applied: preset made for PLA"
 *   (lot 126, decision 138, Q5 A).
 *
 * Each message has a Close button. In Hebrew the percentages stay at the
 * left of their sign (NumberFormatter).
 *
 * No business logic: the messages come from printSettingsMessageStore.
 *
 * Based on:
 * - GUI_SPEC.md 2.5.0 (Error Handling UI, Time And Material Window)
 * - DECISIONS.md (ADR-041)
 */

import { X } from "lucide-react";
import { useMemo } from "react";

import { formatQuantity } from "../../i18n/NumberFormatter";
import {
  usePrintSettingsMessageStore,
  type PrintSettingsMessage,
} from "../../state/printSettingsMessageStore";
import { useObjectStore } from "../../state/objectStore";
import { proposalName } from "../dialogs/PrintOptimizationDialog";
import { useTranslation } from "../hooks/useTranslation";
import { getDisplayNames } from "../sidebar/objectNames";

export default function PrintSettingsMessages(): JSX.Element | null {
  const { t, language } = useTranslation();
  const messages = usePrintSettingsMessageStore((state) => state.messages);
  const objects = useObjectStore((state) => state.objects);
  const names = useMemo(() => getDisplayNames(objects), [objects]);

  if (messages.length === 0) {
    return null;
  }

  const percent = (value: number): string =>
    formatQuantity(Math.abs(value), "%", language);

  const text = (message: PrintSettingsMessage): string => {
    if (message.kind === "materialReset") {
      return t("printSettings.materialReset", {
        names: message.objectIds
          .map((objectId) => names.get(objectId) ?? "")
          .filter((name) => name !== "")
          .join(", "),
      });
    }

    if (message.kind === "presetMaterialSkipped") {
      return t("presetLibrary.materialSkipped", { family: message.family });
    }

    const name = names.get(message.objectId) ?? "";
    const proposal = proposalName(message.proposal, t, language);
    const sign = (value: number): string => (value >= 0 ? "−" : "+");

    return t("timeMaterial.applied", {
      name,
      proposal,
      time: `${sign(message.timeReduction)}${percent(message.timeReduction)}`,
      material: `${sign(message.materialReduction)}${percent(message.materialReduction)}`,
    });
  };

  return (
    <ul className="pointer-events-none flex flex-col gap-2" aria-live="polite">
      {messages.map((message) => (
        <li
          key={message.messageId}
          role="status"
          data-print-settings-message={message.kind}
          className="rounded-md border border-primary bg-card px-3 py-2 text-xs shadow-md"
        >
          <div className="flex items-start gap-2">
            <p className="min-w-0 flex-1 break-words">{text(message)}</p>
            <button
              type="button"
              className="pointer-events-auto shrink-0 text-muted-foreground hover:text-foreground"
              aria-label={t("import.dismiss")}
              title={t("import.dismiss")}
              onClick={() =>
                usePrintSettingsMessageStore
                  .getState()
                  .dismiss(message.messageId)
              }
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
