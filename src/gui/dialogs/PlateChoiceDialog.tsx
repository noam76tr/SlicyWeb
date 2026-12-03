/**
 * SlicyWeb
 * Window Of The Plates
 *
 * Phase 15, subject 4 (lot 135, ADR-044; decision 145 of Noam, answers to
 * lot 134, Q8 to Q12 A; KI-019): a 3MF file of Bambu Studio or OrcaSlicer
 * with two plates or more that have objects. Title "This file has N
 * plates"; one check box per plate, all checked at the opening: "Plate n"
 * and its name, the number of its objects, and their names in small text.
 * "Check all", "Uncheck all", "Import" (at least one plate checked) and
 * "Cancel" (nothing imported from this file; Escape and the close button
 * do the same).
 *
 * No business logic: the answer goes to ImportService.
 *
 * Based on:
 * - GUI_SPEC.md 2.8.0 (Window Of The Plates)
 * - IMPORT_EXPORT_SPEC.md 3.10.0 (3MF Reading, Plates Of Bambu Studio And
 *   OrcaSlicer)
 * - DECISIONS.md (ADR-044)
 */

import { useEffect, useState } from "react";

import { formatNumber } from "../../i18n/NumberFormatter";
import { ImportService } from "../../services/ImportService";
import { useImportStore } from "../../state/importStore";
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
import { isolateName } from "../sidebar/userPresets";

export default function PlateChoiceDialog(): JSX.Element {
  const { t, language } = useTranslation();
  const request = useImportStore((store) => store.plateChoice);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const plates = request?.plates ?? [];

  // Every plate checked at the opening (Q8 A)
  useEffect(() => {
    setChecked(new Set(request?.plates.map((plate) => plate.number) ?? []));
  }, [request]);

  const toggle = (number: number): void => {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(number)) {
        next.delete(number);
      } else {
        next.add(number);
      }
      return next;
    });
  };

  const chosen = plates
    .map((plate) => plate.number)
    .filter((number) => checked.has(number));

  return (
    <Dialog
      open={request !== null}
      onOpenChange={(next) => {
        if (!next) ImportService.answerPlates(null);
      }}
    >
      <DialogContent
        closeLabel={t("action.close")}
        className="grid max-h-[90vh] grid-rows-[auto_minmax(0,1fr)_auto] text-xs sm:max-w-lg"
        data-plate-choice=""
      >
        <DialogHeader>
          <DialogTitle>
            {t("import.plates.title", {
              count: formatNumber(plates.length, language),
            })}
          </DialogTitle>
          <DialogDescription>
            {t("import.plates.description", {
              name: isolateName(request?.fileName ?? "", language),
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 space-y-2 overflow-y-auto">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="xs"
              onClick={() =>
                setChecked(new Set(plates.map((plate) => plate.number)))
              }
            >
              {t("import.plates.checkAll")}
            </Button>
            <Button
              variant="outline"
              size="xs"
              onClick={() => setChecked(new Set())}
            >
              {t("import.plates.uncheckAll")}
            </Button>
          </div>

          <ul className="space-y-1">
            {plates.map((plate) => (
              <li key={plate.number}>
                <label
                  className="flex items-start gap-2 rounded px-1 py-1 hover:bg-muted"
                  data-plate={plate.number}
                >
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={checked.has(plate.number)}
                    onChange={() => toggle(plate.number)}
                    data-plate-check={plate.number}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-foreground">
                      {t("import.plates.plate", {
                        number: formatNumber(plate.number, language),
                      })}
                      {plate.name && (
                        <>
                          {" "}
                          <bdi data-plate-name="">{plate.name}</bdi>
                        </>
                      )}
                      <span className="ms-2 font-normal text-muted-foreground">
                        {t("import.plates.objectCount", {
                          count: formatNumber(plate.objectNames.length, language),
                        })}
                      </span>
                    </span>
                    <span
                      className="block break-words text-[11px] text-muted-foreground"
                      data-plate-objects=""
                    >
                      {plate.objectNames.map((name, index) => (
                        <span key={index}>
                          {index > 0 && ", "}
                          <bdi>{name}</bdi>
                        </span>
                      ))}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => ImportService.answerPlates(null)}
            data-plate-cancel=""
          >
            {t("action.cancel")}
          </Button>
          <Button
            size="sm"
            disabled={chosen.length === 0}
            onClick={() => ImportService.answerPlates(chosen)}
            data-plate-import=""
          >
            {t("import.plates.import")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
