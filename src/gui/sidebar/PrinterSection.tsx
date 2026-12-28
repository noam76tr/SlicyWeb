/**
 * SlicyWeb
 * Printer Section Component
 *
 * Printer section of the Properties Panel (GUI_SPEC.md, Printer Section,
 * Printer Selector):
 * - the selector lists the printers by brand, then by model
 *   (Brand └─ Models), with "No printer" first; the printers entered by
 *   the user come before the brands, in the group "My printers"
 *   (Phase 7 lot 61); the printer of the project opened, when it is not
 *   in the list, comes first in the group "This project" (lot 111, Q3 A);
 * - "Manage…" opens the Printer Manager (PrinterManagerDialog);
 * - under it, the origin and the tag of the Official profiles (SlicyWeb
 *   profile repository or copy of the application), then the message of
 *   the last check (Printer > Refresh Profiles; Phase 7 lot 62). The
 *   setting "Check for profile updates automatically" is in the
 *   Preferences window since lot 114 (Q8 A);
 * - the selected printer shows its Brand, Model, Build Volume, Nozzle,
 *   Filaments (Phase 20, ADR-050, Q6 A: "Up to 16 filaments with AMS
 *   (accessory)", FilamentCapacity) and Printer Limits. A limit not published by the manufacturer
 *   (null) is shown as "Not published", never as 0 (DATA_SCHEMA.md 3.5.0).
 *
 * The choice goes through PrinterSelectionService, which saves it as the
 * last printer. Printer > Select Printer (menu) moves the focus to the
 * selector (PRINTER_SELECTOR_ID).
 *
 * No business logic.
 *
 * Based on:
 * - GUI_SPEC.md (Printer Section, Printer Selector, Printer Manager)
 * - DATA_SCHEMA.md (Printer Schema)
 * - DECISIONS.md (ADR-032, D8)
 */

import { useMemo } from "react";

import { formatQuantities, formatQuantity } from "../../i18n/NumberFormatter";
import {
  filamentCapacity,
  type FilamentCapacity,
} from "../../services/FilamentCapacity";
import { PrinterSelectionService } from "../../services/PrinterSelectionService";
import { usePrinterStore } from "../../state/printerStore";
import type { Printer } from "../../types/Printer";
import { Button } from "../components/ui/button";
import { openPrinterManager } from "../dialogs/PrinterManagerDialog";
import { useTranslation } from "../hooks/useTranslation";

export const PRINTER_SELECTOR_ID = "printer-selector";

const NONE = "";

/** Printers grouped by brand, in the order of the store */
function groupByBrand(printers: Printer[]): [string, Printer[]][] {
  const groups = new Map<string, Printer[]>();

  for (const printer of printers) {
    groups.set(printer.brand, [...(groups.get(printer.brand) ?? []), printer]);
  }

  return [...groups.entries()];
}

interface RowProps {
  label: string;
  value: string;
  testId?: string;
}

function Row({ label, value, testId }: RowProps): JSX.Element {
  return (
    <div className="flex justify-between gap-2" data-testid={testId}>
      <dt>{label}</dt>
      <dd className="text-end text-foreground tabular-nums">{value}</dd>
    </div>
  );
}

/** Text of the line Filaments */
function capacityText(
  capacity: FilamentCapacity,
  t: (key: string, params?: Record<string, string | number>) => string,
): string {
  switch (capacity.kind) {
    case "single":
      return t("printer.filaments.single");
    case "toolheads":
      return t("printer.filaments.toolheads", {
        count: capacity.limit,
        heads: capacity.toolheads,
      });
    case "notPublished":
      return t("printer.filaments.notPublished", { system: capacity.system });
    case "system": {
      const text = t(
        capacity.requiresAccessory
          ? "printer.filaments.withAccessory"
          : "printer.filaments.included",
        { count: capacity.limit, system: capacity.system },
      );

      return capacity.withoutAccessory === null
        ? text
        : `${text} · ${t("printer.filaments.withoutAccessory", {
            count: capacity.withoutAccessory,
            system: capacity.system,
          })}`;
    }
  }
}

export default function PrinterSection(): JSX.Element {
  const { t, language } = useTranslation();

  const printers = usePrinterStore((state) => state.printers);
  const userPrinterIds = usePrinterStore((state) => state.userPrinterIds);
  const selected = usePrinterStore((state) => state.selectedPrinter);
  const projectPrinter = usePrinterStore((state) => state.projectPrinter);
  const profiles = usePrinterStore((state) => state.profiles);
  const profilesMessage = usePrinterStore((state) => state.profilesMessage);
  const filamentSystems = usePrinterStore((state) => state.filamentSystems);
  const userPrinters = useMemo(
    () => printers.filter((printer) => userPrinterIds.includes(printer.id)),
    [printers, userPrinterIds],
  );
  const groups = useMemo(
    () =>
      groupByBrand(
        printers.filter((printer) => !userPrinterIds.includes(printer.id)),
      ),
    [printers, userPrinterIds],
  );

  const limit = (value: number | null, unit: string): string =>
    value === null
      ? t("printer.notPublished")
      : formatQuantity(value, unit, language);

  return (
    <div className="space-y-3">
      <label className="block space-y-1">
        <span className="font-medium text-foreground">
          {t("printer.selector")}
        </span>
        <select
          id={PRINTER_SELECTOR_ID}
          value={selected?.id ?? NONE}
          onChange={(event) => {
            const value = event.target.value;
            void PrinterSelectionService.select(value === NONE ? null : value);
          }}
          className="h-7 w-full rounded border border-input bg-background px-1.5 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <option value={NONE}>{t("printer.none")}</option>
          {projectPrinter && (
            <optgroup label={t("project.thisProject")}>
              <option value={projectPrinter.id}>
                {projectPrinter.brand} {projectPrinter.model}
              </option>
            </optgroup>
          )}
          {userPrinters.length > 0 && (
            <optgroup label={t("printer.myPrinters")}>
              {userPrinters.map((printer) => (
                <option key={printer.id} value={printer.id}>
                  {printer.brand} {printer.model}
                </option>
              ))}
            </optgroup>
          )}
          {groups.map(([brand, models]) => (
            <optgroup key={brand} label={brand}>
              {models.map((printer) => (
                <option key={printer.id} value={printer.id}>
                  {printer.model}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      <Button variant="outline" size="xs" onClick={openPrinterManager}>
        {t("printer.manageButton")}
      </Button>

      {profiles && (
        <p className="text-muted-foreground">
          {profiles.origin === "repository"
            ? t("printer.profiles.repository", { tag: profiles.tag ?? "" })
            : profiles.tag
              ? t("printer.profiles.applicationTag", { tag: profiles.tag })
              : t("printer.profiles.application")}
          {profilesMessage && (
            <span role="status" className="block">
              {t(profilesMessage.key, { tag: profilesMessage.tag ?? "" })}
            </span>
          )}
        </p>
      )}

      {selected ? (
        <>
          <dl className="space-y-1">
            <Row label={t("printer.brand")} value={selected.brand} />
            <Row label={t("printer.model")} value={selected.model} />
            <Row
              label={t("printer.buildVolume")}
              value={formatQuantities(
                [
                  selected.buildVolume.x,
                  selected.buildVolume.y,
                  selected.buildVolume.z,
                ],
                " × ",
                "mm",
                language,
              )}
            />
            <Row
              label={t("printer.nozzle")}
              value={formatQuantity(selected.defaultNozzle, "mm", language)}
            />
            <Row
              label={t("printer.supportedNozzles")}
              value={formatQuantities(
                selected.supportedNozzles,
                " · ",
                "mm",
                language,
              )}
            />
            <Row
              label={t("printer.filaments")}
              value={capacityText(
                filamentCapacity(selected, filamentSystems[selected.id]),
                t,
              )}
              testId="printer-filaments"
            />
          </dl>

          <div className="space-y-1">
            <h4 className="font-medium text-foreground">
              {t("printer.limits")}
            </h4>
            <dl className="space-y-1">
              <Row
                label={t("printer.maxPrintSpeed")}
                value={limit(selected.motion.maxPrintSpeed, "mm/s")}
              />
              <Row
                label={t("printer.maxTravelSpeed")}
                value={limit(selected.motion.maxTravelSpeed, "mm/s")}
              />
              <Row
                label={t("printer.maxAcceleration")}
                value={limit(selected.motion.maxAcceleration, "mm/s²")}
              />
              <Row
                label={t("printer.maxJerk")}
                value={limit(selected.motion.maxJerk, "mm/s")}
              />
              <Row
                label={t("printer.maxNozzleTemp")}
                value={limit(selected.thermal.maxNozzleTemp, "°C")}
              />
              <Row
                label={t("printer.maxBedTemp")}
                value={limit(selected.thermal.maxBedTemp, "°C")}
              />
              <Row
                label={t("printer.maxChamberTemp")}
                value={limit(selected.thermal.maxChamberTemp, "°C")}
              />
            </dl>
          </div>
        </>
      ) : (
        <p>{t("printer.noSelection")}</p>
      )}
    </div>
  );
}
