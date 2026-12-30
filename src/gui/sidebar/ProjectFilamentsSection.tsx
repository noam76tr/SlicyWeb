/**
 * SlicyWeb
 * Project Filaments Section
 *
 * Section "Filaments of the project" of the Printer tab (Phase 20,
 * subject 2, ADR-050; decision 199 of Noam, Q6 A, Q7 A, Q17 A, Q18 A):
 * one row per slot (number, color, material, filament, Remove) and "Add a
 * filament" up to the number of filaments of the printer.
 * - Slot 1 is the material and the filament chosen above (Material and
 *   Filament sections); only its color is chosen here.
 * - The color: the palette of the system, and a free name (empty: the
 *   name of the color of SlicyWeb).
 * - "Add a filament" is greyed, with the reason, without a printer, for a
 *   printer of one filament at a time, and when the slots are full (Q7 A).
 * - More slots than the printer accepts (another printer chosen): a line
 *   says so; nothing is removed.
 * Business logic in FilamentSlotService.
 *
 * Based on:
 * - GUI_SPEC.md (Filaments Of The Project)
 * - DECISIONS.md (ADR-050)
 */

import { useMemo } from "react";

import { defaultColorKey } from "../../constants/FilamentSlotConstants";
import { formatNumber } from "../../i18n/NumberFormatter";
import { FilamentSlotService } from "../../services/FilamentSlotService";
import { useFilamentSlotStore } from "../../state/filamentSlotStore";
import { useFilamentStore } from "../../state/filamentStore";
import { useMaterialStore } from "../../state/materialStore";
import { usePrinterStore } from "../../state/printerStore";
import type { FilamentSlot } from "../../types/FilamentSlot";
import type { Material } from "../../types/Material";
import { Button } from "../components/ui/button";
import { useTranslation } from "../hooks/useTranslation";

import { SELECT_CLASS } from "./profileRows";

const NONE = "";

/** Name of the color of a slot: the name given, or the one of SlicyWeb */
export function useSlotColorName(): (slot: FilamentSlot) => string {
  const { t } = useTranslation();

  return (slot) => {
    if (slot.colorName) {
      return slot.colorName;
    }

    const key = defaultColorKey(slot.color);

    return key ? t(`filamentSlots.color.${key}`) : slot.color;
  };
}

/** Text of a slot: number, material, color ("2 · PETG · Blue") */
export function useSlotLabel(): (slot: FilamentSlot, number: number) => string {
  const { t, language } = useTranslation();
  const colorName = useSlotColorName();

  return (slot, number) =>
    [
      formatNumber(number, language),
      slot.material?.name ?? t("filamentSlots.noMaterial"),
      colorName(slot),
    ].join(" · ");
}

/** The slots with slot 1 filled from the Material and Filament sections */
export function useProjectSlots(): FilamentSlot[] {
  const slots = useFilamentSlotStore((state) => state.slots);
  const material = useMaterialStore((state) => state.selectedMaterial);
  const filament = useFilamentStore((state) => state.selectedFilament);

  return useMemo(
    () =>
      slots.map((slot, index) =>
        index === 0 ? { ...slot, material, filament } : slot,
      ),
    [slots, material, filament],
  );
}

/** Dot of the color of a slot */
export function SlotDot({ color }: { color: string }): JSX.Element {
  return (
    <span
      aria-hidden="true"
      data-slot-dot={color}
      className="inline-block size-3 shrink-0 rounded-full border border-border"
      style={{ backgroundColor: color }}
    />
  );
}

function SlotRow({
  slot,
  number,
  materials,
}: {
  slot: FilamentSlot;
  number: number;
  materials: Material[];
}): JSX.Element {
  const { t, language } = useTranslation();
  const colorName = useSlotColorName();
  const filaments = useFilamentStore((state) => state.filaments);
  const listed = useMemo(
    () =>
      slot.material
        ? filaments.filter((filament) => filament.material === slot.material?.category)
        : [],
    [filaments, slot.material],
  );
  const materialListed = slot.material
    ? materials.some((material) => material.id === slot.material?.id)
    : true;
  const filamentListed = slot.filament
    ? listed.some((filament) => filament.id === slot.filament?.id)
    : true;
  const numberText = formatNumber(number, language);

  return (
    <li
      className="space-y-1 rounded-md border border-border p-2"
      data-filament-slot={number}
    >
      <div className="flex items-center gap-2">
        <span className="w-4 text-center font-medium tabular-nums">{numberText}</span>
        <input
          type="color"
          value={slot.color.toLowerCase()}
          aria-label={t("filamentSlots.colorOf", { number: numberText })}
          data-slot-color=""
          className="h-6 w-8 shrink-0 cursor-pointer rounded border border-border bg-transparent p-0"
          onChange={(event) => {
            FilamentSlotService.setColor(number, event.target.value);
          }}
        />
        <input
          type="text"
          defaultValue={slot.colorName ?? ""}
          key={`${number}-${slot.colorName ?? ""}`}
          placeholder={colorName({ ...slot, colorName: null })}
          aria-label={t("filamentSlots.colorNameOf", { number: numberText })}
          data-slot-color-name=""
          maxLength={40}
          dir="auto"
          className="h-6 min-w-0 flex-1 rounded border border-border bg-background px-1 text-xs"
          onBlur={(event) => {
            FilamentSlotService.setColorName(number, event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              FilamentSlotService.setColorName(number, event.currentTarget.value);
            }
          }}
        />
        {number > 1 && (
          <Button
            variant="outline"
            size="xs"
            data-slot-remove=""
            aria-label={t("filamentSlots.removeOf", { number: numberText })}
            onClick={() => {
              FilamentSlotService.remove(number);
            }}
          >
            {t("filamentSlots.remove")}
          </Button>
        )}
      </div>

      {number === 1 ? (
        <p className="text-muted-foreground" data-slot-first="">
          {slot.material
            ? `${slot.material.name}${slot.filament ? ` · ${slot.filament.brand} ${slot.filament.name}` : ""}`
            : t("filamentSlots.noMaterial")}
          {" — "}
          {t("filamentSlots.firstSlot")}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-1">
          <select
            value={slot.material?.id ?? NONE}
            aria-label={t("filamentSlots.materialOf", { number: numberText })}
            data-slot-material=""
            className={SELECT_CLASS}
            onChange={(event) => {
              const id = event.target.value;
              const material =
                materials.find((item) => item.id === id) ??
                (slot.material?.id === id ? slot.material : null);

              FilamentSlotService.setMaterial(number, material);
            }}
          >
            <option value={NONE}>{t("material.none")}</option>
            {!materialListed && slot.material && (
              <option value={slot.material.id}>{slot.material.name}</option>
            )}
            {materials.map((material) => (
              <option key={material.id} value={material.id}>
                {material.name}
              </option>
            ))}
          </select>
          <select
            value={slot.filament?.id ?? NONE}
            aria-label={t("filamentSlots.filamentOf", { number: numberText })}
            data-slot-filament=""
            disabled={!slot.material}
            className={SELECT_CLASS}
            onChange={(event) => {
              const id = event.target.value;
              const filament =
                listed.find((item) => item.id === id) ??
                (slot.filament?.id === id ? slot.filament : null);

              FilamentSlotService.setFilament(number, filament);
            }}
          >
            <option value={NONE}>{t("filament.none")}</option>
            {!filamentListed && slot.filament && (
              <option value={slot.filament.id}>
                {slot.filament.brand} {slot.filament.name}
              </option>
            )}
            {listed.map((filament) => (
              <option key={filament.id} value={filament.id}>
                {filament.brand} {filament.name}
              </option>
            ))}
          </select>
        </div>
      )}
    </li>
  );
}

export default function ProjectFilamentsSection(): JSX.Element {
  const { t, language } = useTranslation();
  const slots = useProjectSlots();
  const materials = useMaterialStore((state) => state.materials);
  // Read again when the printer or its number of filaments changes
  usePrinterStore((state) => state.selectedPrinter);
  usePrinterStore((state) => state.filamentSystems);
  const block = FilamentSlotService.addBlock();
  const limit = FilamentSlotService.limit();

  return (
    <div className="space-y-2" data-project-filaments="">
      <ul className="space-y-2">
        {slots.map((slot, index) => (
          <SlotRow
            key={index}
            slot={slot}
            number={index + 1}
            materials={materials}
          />
        ))}
      </ul>

      {slots.length > limit && block !== "noPrinter" && (
        <p className="text-warning" data-slots-over-limit="">
          {t("filamentSlots.overLimit", { count: formatNumber(limit, language) })}
        </p>
      )}

      <div className="space-y-1">
        <Button
          variant="outline"
          size="xs"
          data-slot-add=""
          disabled={block !== null}
          onClick={() => {
            FilamentSlotService.add();
          }}
        >
          {t("filamentSlots.add")}
        </Button>
        {block !== null && (
          <p className="text-muted-foreground" data-slot-add-reason={block}>
            {t(`filamentSlots.addBlocked.${block}`, {
              count: formatNumber(limit, language),
            })}
          </p>
        )}
      </div>
    </div>
  );
}
