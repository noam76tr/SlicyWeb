/**
 * SlicyWeb
 * Object Filament Section
 *
 * Section "Filament" of the Object tab (Phase 20, subject 2, ADR-050;
 * decision 199 of Noam, Q17 A, Q20 A): the slot of the filaments of the
 * object or objects selected, and, for one object of a 3MF file with
 * parts, the slot of each part. Each choice is one action FILAMENT of the
 * history. Business logic in FilamentSlotService.
 *
 * Based on:
 * - GUI_SPEC.md (Filament Of The Object)
 * - DECISIONS.md (ADR-050)
 */

import { usedSlot } from "../../constants/FilamentSlotConstants";
import { FilamentSlotService } from "../../services/FilamentSlotService";
import type { Object3D } from "../../types/Object3D";
import { useTranslation } from "../hooks/useTranslation";

import { SELECT_CLASS } from "./profileRows";
import { SlotDot, useProjectSlots, useSlotLabel } from "./ProjectFilamentsSection";

/** Value of the list when the objects have several slots */
const SEVERAL = "";

export default function ObjectFilamentSection({
  objects,
}: {
  objects: Object3D[];
}): JSX.Element {
  const { t } = useTranslation();
  const slots = useProjectSlots();
  const label = useSlotLabel();
  const objectIds = objects.map((object) => object.objectId);
  const common = FilamentSlotService.commonSlot(objectIds);
  const single = objects.length === 1 ? objects[0] : null;
  const options = slots.map((slot, index) => (
    <option key={index} value={String(index + 1)}>
      {label(slot, index + 1)}
    </option>
  ));

  return (
    <div className="space-y-2" data-object-filament="">
      <label className="block space-y-1">
        <span className="flex items-center gap-2 font-medium text-foreground">
          {common !== null && <SlotDot color={slots[common - 1]?.color ?? slots[0].color} />}
          {t("objectFilament.selector")}
        </span>
        <select
          value={common === null ? SEVERAL : String(common)}
          data-object-filament-select=""
          className={SELECT_CLASS}
          onChange={(event) => {
            const slot = Number(event.target.value);

            if (slot >= 1) {
              FilamentSlotService.assign(objectIds, slot);
            }
          }}
        >
          {common === null && (
            <option value={SEVERAL} disabled>
              {t("objectFilament.several")}
            </option>
          )}
          {options}
        </select>
      </label>

      {slots.length === 1 && (
        <p className="text-muted-foreground" data-object-filament-hint="">
          {t("objectFilament.addHint")}
        </p>
      )}

      {single?.parts && (
        <div className="space-y-1" data-object-parts="">
          <h4 className="font-medium text-foreground">{t("objectFilament.parts")}</h4>
          <ul className="space-y-1">
            {single.parts.map((part, index) => {
              const slot = usedSlot(part.filamentSlot, slots.length);
              const name = part.name ?? t("objectFilament.partNumber", { number: index + 1 });

              return (
                <li
                  key={index}
                  className="flex items-center gap-2"
                  data-object-part={index + 1}
                >
                  <SlotDot color={slots[slot - 1]?.color ?? slots[0].color} />
                  <span className="min-w-0 flex-1 truncate" dir="auto" title={name}>
                    {name}
                  </span>
                  <select
                    value={String(slot)}
                    aria-label={t("objectFilament.partOf", { part: name })}
                    data-object-part-select=""
                    className={`${SELECT_CLASS} w-auto max-w-[55%]`}
                    onChange={(event) => {
                      FilamentSlotService.assignPart(
                        single.objectId,
                        index,
                        Number(event.target.value),
                      );
                    }}
                  >
                    {options}
                  </select>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
