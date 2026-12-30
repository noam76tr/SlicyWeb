/**
 * SlicyWeb
 * Filament Slot Service
 *
 * The slots of the filaments of the project and the filament of each
 * object and part (Phase 20, subject 2, ADR-050; decision 199 of Noam,
 * Q6 A, Q7 A, Q16 A to Q18 A, Q20 A):
 * - slots 1, 2, 3…, up to the number of filaments of the printer
 *   (FilamentCapacity, Q6 A); a printer that prints one filament at a
 *   time keeps one slot (Q7 A);
 * - slot 1 is the material and the filament of the project (Material and
 *   Filament sections); a new slot takes them, with the next color of
 *   SlicyWeb (Q18 A);
 * - removing a slot gives slot 1 to its objects and parts, and the slots
 *   after it move down by one; outside the history, like the choice of
 *   the material (UNDO_REDO_SPEC.md);
 * - the slot of objects or of one part: one action FILAMENT of the
 *   history (Undo / Redo).
 *
 * Based on:
 * - DATA_SCHEMA.md (Filament Slot Schema, Object Part Schema, 3.33.0)
 * - GUI_SPEC.md (Filaments Of The Project, Filament Of The Object)
 * - UNDO_REDO_SPEC.md (FILAMENT)
 * - DECISIONS.md (ADR-050)
 */

import {
  MAX_COLOR_NAME_LENGTH,
  MAX_FILAMENT_SLOTS,
  SLOT_COLOR_PATTERN,
  defaultSlotColor,
  usedSlot,
} from "../constants/FilamentSlotConstants";
import { useFilamentSlotStore, initialSlots } from "../state/filamentSlotStore";
import { useFilamentStore } from "../state/filamentStore";
import {
  useHistoryStore,
  type ObjectState,
} from "../state/historyStore";
import { useMaterialStore } from "../state/materialStore";
import { useObjectStore } from "../state/objectStore";
import { usePrinterStore } from "../state/printerStore";
import type { Filament } from "../types/Filament";
import type { FilamentSlot } from "../types/FilamentSlot";
import type { Material } from "../types/Material";
import type { Object3D, ObjectPaint } from "../types/Object3D";
import { mapPaintStates } from "../scene/PaintCodec";

import { filamentCapacity, type FilamentCapacity } from "./FilamentCapacity";
import { TransformService } from "./TransformService";

/** Why a slot cannot be added; null: it can */
export type AddBlock = "noPrinter" | "single" | "full" | null;

function slotsOf(): FilamentSlot[] {
  return useFilamentSlotStore.getState().slots;
}

function setSlots(slots: FilamentSlot[]): void {
  useFilamentSlotStore.getState().setSlots(slots);
}

/** The slot of an object, as used (a slot that no longer exists: 1) */
export function objectSlot(object: Object3D, slotCount: number): number {
  return usedSlot(object.filamentSlot, slotCount);
}

/** The slots used by an object: its own and those of its parts */
export function slotsUsedBy(object: Object3D, slotCount: number): number[] {
  const used = new Set<number>([objectSlot(object, slotCount)]);

  if (object.parts) {
    used.clear();

    for (const part of object.parts) {
      used.add(usedSlot(part.filamentSlot, slotCount));
    }
  }

  return [...used].sort((a, b) => a - b);
}

/**
 * The painted triangles once slot n is removed (lot 191): its triangles
 * take slot 1, the slots after it move down by one; undefined when none
 * is left painted
 */
function movedPaint(
  paint: ObjectPaint,
  removed: number,
  slotCount: number,
): ObjectPaint | undefined {
  const triangles: number[] = [];
  const codes: string[] = [];

  paint.triangles.forEach((triangle, index) => {
    const code = mapPaintStates(paint.codes[index], (state) => {
      const current = usedSlot(state, slotCount);

      return current === removed ? 1 : current > removed ? current - 1 : current;
    });

    if (code) {
      triangles.push(triangle);
      codes.push(code);
    }
  });

  return triangles.length > 0 ? { triangles, codes } : undefined;
}

/** The object with this slot, for the object and every part */
function withSlot(object: Object3D, slot: number): ObjectState {
  return {
    filamentSlot: slot,
    ...(object.parts
      ? { parts: object.parts.map((part) => ({ ...part, filamentSlot: slot })) }
      : {}),
  };
}

function record(
  before: Record<string, ObjectState>,
  after: Record<string, ObjectState>,
): void {
  useObjectStore.getState().updateObjectStates(after);
  useHistoryStore.getState().record({
    actionId: crypto.randomUUID(),
    type: "FILAMENT",
    timestamp: new Date().toISOString(),
    before,
    after,
  });
}

export const FilamentSlotService = {
  /**
   * The slots of the project, slot 1 first, with its material and its
   * filament (those of the project)
   */
  slots(): FilamentSlot[] {
    const [first, ...others] = slotsOf();

    return [
      {
        ...first,
        material: useMaterialStore.getState().selectedMaterial,
        filament: useFilamentStore.getState().selectedFilament,
      },
      ...others,
    ];
  },

  /** Number of slots of the project */
  count(): number {
    return slotsOf().length;
  },

  /** The number of filaments of the printer chosen; null: no printer */
  capacity(): FilamentCapacity | null {
    const { selectedPrinter, filamentSystems } = usePrinterStore.getState();

    return selectedPrinter
      ? filamentCapacity(selectedPrinter, filamentSystems[selectedPrinter.id])
      : null;
  },

  /** Most slots the printer chosen accepts (1 without a printer) */
  limit(): number {
    return Math.min(this.capacity()?.limit ?? 1, MAX_FILAMENT_SLOTS);
  },

  /** Why "Add a filament" is greyed (Q7 A); null: it is not */
  addBlock(): AddBlock {
    const capacity = this.capacity();

    if (!capacity) {
      return "noPrinter";
    }

    if (capacity.limit <= 1) {
      return "single";
    }

    return this.count() >= this.limit() ? "full" : null;
  },

  /**
   * Adds a slot: the material and the filament of slot 1, the next color
   * of SlicyWeb (Q18 A). Returns its number, or null when greyed.
   */
  add(): number | null {
    if (this.addBlock() !== null) {
      return null;
    }

    const slots = slotsOf();
    const number = slots.length + 1;

    setSlots([
      ...slots,
      {
        color: defaultSlotColor(number),
        colorName: null,
        material: useMaterialStore.getState().selectedMaterial,
        filament: useFilamentStore.getState().selectedFilament,
      },
    ]);

    return number;
  },

  /**
   * Removes slot n (from 2): its objects and parts take slot 1, the slots
   * after it move down by one
   */
  remove(slot: number): boolean {
    const slots = slotsOf();

    if (slot < 2 || slot > slots.length || TransformService.isGestureActive()) {
      return false;
    }

    const moved = (value: number | undefined): number => {
      const current = usedSlot(value, slots.length);

      return current === slot ? 1 : current > slot ? current - 1 : current;
    };

    const states: Record<string, ObjectState> = {};

    for (const object of useObjectStore.getState().objects) {
      const state: ObjectState = {};

      if (object.filamentSlot !== undefined && moved(object.filamentSlot) !== object.filamentSlot) {
        state.filamentSlot = moved(object.filamentSlot);
      }

      if (object.parts?.some((part) => moved(part.filamentSlot) !== part.filamentSlot)) {
        state.parts = object.parts.map((part) => ({
          ...part,
          filamentSlot: moved(part.filamentSlot),
        }));
      }

      // Lot 191 (Q22 A): the painted triangles follow their slot
      if (object.paint) {
        state.paint = movedPaint(object.paint, slot, slots.length);
      }

      if (Object.keys(state).length > 0) {
        states[object.objectId] = state;
      }
    }

    useObjectStore.getState().updateObjectStates(states);
    setSlots(slots.filter((_entry, index) => index !== slot - 1));

    return true;
  },

  /** The color of slot n ("#RRGGBB") */
  setColor(slot: number, color: string): boolean {
    const value = color.toUpperCase();

    if (!SLOT_COLOR_PATTERN.test(value)) {
      return false;
    }

    return this.update(slot, { color: value });
  },

  /** The name of the color of slot n (empty: the name of SlicyWeb) */
  setColorName(slot: number, text: string): boolean {
    const name = [...text.trim()].slice(0, MAX_COLOR_NAME_LENGTH).join("").trim();

    return this.update(slot, { colorName: name === "" ? null : name });
  },

  /**
   * The material of slot n (from 2); its filament is kept only when it
   * belongs to the family of the material
   */
  setMaterial(slot: number, material: Material | null): boolean {
    const current = slotsOf()[slot - 1];

    if (slot < 2 || !current) {
      return false;
    }

    return this.update(slot, {
      material,
      filament:
        current.filament && material && current.filament.material === material.category
          ? current.filament
          : null,
    });
  },

  /** The filament of slot n (from 2), of the family of its material */
  setFilament(slot: number, filament: Filament | null): boolean {
    const current = slotsOf()[slot - 1];

    if (
      slot < 2 ||
      !current ||
      (filament && filament.material !== current.material?.category)
    ) {
      return false;
    }

    return this.update(slot, { filament });
  },

  update(slot: number, change: Partial<FilamentSlot>): boolean {
    const slots = slotsOf();

    if (slot < 1 || slot > slots.length) {
      return false;
    }

    setSlots(
      slots.map((entry, index) =>
        index === slot - 1
          ? {
              ...entry,
              ...change,
              // Slot 1: its material and filament are those of the project
              ...(index === 0 ? { material: null, filament: null } : {}),
            }
          : entry,
      ),
    );

    return true;
  },

  /**
   * The slot of these objects, for the object and all its parts: one
   * action FILAMENT. Returns false when nothing changes.
   */
  assign(objectIds: string[], slot: number): boolean {
    if (slot < 1 || slot > this.count() || TransformService.isGestureActive()) {
      return false;
    }

    const wanted = new Set(objectIds);
    const before: Record<string, ObjectState> = {};
    const after: Record<string, ObjectState> = {};

    for (const object of useObjectStore.getState().objects) {
      if (!wanted.has(object.objectId)) {
        continue;
      }

      const next = withSlot(object, slot);
      const same =
        objectSlot(object, this.count()) === slot &&
        (object.parts ?? []).every((part) => part.filamentSlot === slot);

      if (!same) {
        before[object.objectId] = {
          filamentSlot: object.filamentSlot,
          ...(object.parts ? { parts: object.parts } : {}),
        };
        after[object.objectId] = next;
      }
    }

    if (Object.keys(after).length === 0) {
      return false;
    }

    record(before, after);

    return true;
  },

  /** The slot of one part of an object: one action FILAMENT */
  assignPart(objectId: string, partIndex: number, slot: number): boolean {
    if (slot < 1 || slot > this.count() || TransformService.isGestureActive()) {
      return false;
    }

    const object = useObjectStore
      .getState()
      .objects.find((item) => item.objectId === objectId);
    const part = object?.parts?.[partIndex];

    if (!object?.parts || !part || part.filamentSlot === slot) {
      return false;
    }

    record(
      { [objectId]: { parts: object.parts } },
      {
        [objectId]: {
          parts: object.parts.map((item, index) =>
            index === partIndex ? { ...item, filamentSlot: slot } : item,
          ),
        },
      },
    );

    return true;
  },

  /**
   * The slot of all these objects and their parts, when it is the same
   * (check mark of the menu, value of the list); null otherwise
   */
  commonSlot(objectIds: string[]): number | null {
    const wanted = new Set(objectIds);
    const count = this.count();
    const used = new Set<number>();

    for (const object of useObjectStore.getState().objects) {
      if (wanted.has(object.objectId)) {
        for (const slot of slotsUsedBy(object, count)) used.add(slot);
      }
    }

    return used.size === 1 ? [...used][0] : null;
  },

  /**
   * Slots for an import (lot 190, Q20 A): slots are added up to this
   * number, within the limit of the printer. Returns the number of slots
   * of the project after it.
   */
  ensure(count: number): number {
    while (this.count() < Math.min(count, this.limit()) && this.add() !== null) {
      // one slot more
    }

    return this.count();
  },

  /** A new project: one slot, with the color of SlicyWeb */
  reset(): void {
    setSlots(initialSlots());
  },

  /** The slots of a project opened (slot 1 first) */
  load(slots: FilamentSlot[] | undefined): void {
    if (!slots || slots.length === 0) {
      this.reset();
      return;
    }

    setSlots(
      slots.map((slot, index) =>
        index === 0 ? { ...slot, material: null, filament: null } : slot,
      ),
    );
  },
};

export default FilamentSlotService;
