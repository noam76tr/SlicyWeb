/**
 * SlicyWeb
 * Filament Capacity
 *
 * How many filaments a printer can use in one print, for the Printer
 * section (Phase 20, subject 1, ADR-050; decision 199 of Noam, Q6 A,
 * Q7 A, Q10 A, Q11 A):
 * - a filament system with a name and a number: "toolheads" when it has
 *   no name (several toolheads, Q10 A), otherwise "system", with or
 *   without its accessory and the number without the accessory (H2C);
 * - a system whose number is not published: "notPublished" (one
 *   filament at a time until a number is published);
 * - no system: the number of toolheads of the printer when it has more
 *   than one (printers of the user, Local Custom), otherwise "single".
 * limit is the most filaments of one print, 1 when no number is known.
 *
 * No dependency on the window: the Printer section shows the result.
 *
 * Based on:
 * - DECISIONS.md (ADR-050)
 * - DATA_SCHEMA.md (Filament System Schema)
 * - GUI_SPEC.md (Printer Section)
 */

import type { FilamentSystem } from "../types/FilamentSystem";
import type { Printer } from "../types/Printer";

export type FilamentCapacity =
  | { kind: "single"; limit: 1 }
  | { kind: "toolheads"; limit: number; toolheads: number }
  | {
      kind: "system";
      limit: number;
      system: string;
      requiresAccessory: boolean;
      withoutAccessory: number | null;
    }
  | { kind: "notPublished"; limit: 1; system: string };

/** The filament capacity of a printer, from its filament system */
export function filamentCapacity(
  printer: Pick<Printer, "extruder">,
  system: FilamentSystem | undefined,
): FilamentCapacity {
  const toolheads = printer.extruder.count;

  if (system?.name) {
    return system.maxFilaments === null
      ? { kind: "notPublished", limit: 1, system: system.name }
      : {
          kind: "system",
          limit: system.maxFilaments,
          system: system.name,
          requiresAccessory: system.requiresAccessory,
          withoutAccessory: system.maxFilamentsWithoutAccessory,
        };
  }

  const count = system?.maxFilaments ?? toolheads;

  return count > 1
    ? { kind: "toolheads", limit: count, toolheads }
    : { kind: "single", limit: 1 };
}
