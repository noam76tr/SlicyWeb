/**
 * SlicyWeb
 * 3MF Plates
 *
 * The build plates of a 3MF file of Bambu Studio or OrcaSlicer (Phase 15,
 * subject 4, lot 135, ADR-044; decision 145 of Noam, answers to lot 134,
 * Q3 to Q6 A; KI-019). Pure code without DOM: it runs in the import Web
 * Worker and in tests.
 *
 * Metadata/model_settings.config holds one <plate> per build plate:
 * - <metadata key="plater_id" value="1"/>: the number of the plate;
 * - <metadata key="plater_name" value="…"/>: its name (may be empty);
 * - <model_instance> with <metadata key="object_id"/> (id of the object of
 *   a build item of the root model) and <metadata key="instance_id"/>
 *   (0 for the first build item of this object, 1 for the second…).
 * The other data of a plate (type of plate, print sequence, settings) are
 * not read (Q7 A).
 *
 * Rules:
 * - an object placed on no plate goes with the first plate (Q4 A);
 * - only the plates with objects count; one plate or none: no plates,
 *   the file is imported as before (Q5 A);
 * - a plate number not valid or twice, an object or an instance unknown,
 *   or one instance on two plates: the plates are not read (MF_005, Q6 A).
 *
 * Based on:
 * - IMPORT_EXPORT_SPEC.md 3.10.0 (3MF Reading, Plates Of Bambu Studio And
 *   OrcaSlicer)
 * - ERROR_CODES_SPEC.md 2.15.0 (MF_005)
 * - DECISIONS.md (ADR-030, ADR-044)
 */

/** Part of the plates of Bambu Studio and OrcaSlicer */
export const PLATES_PART = "metadata/model_settings.config";

/** Most plates read; more: the plates are not read */
export const MAX_PLATES = 1000;

/** Longest name of a plate kept, in characters */
export const MAX_PLATE_NAME_LENGTH = 100;

/** A plate of the file as written: values not checked yet */
export interface RawPlate {
  number: string | null;
  name: string | null;
  instances: { objectId: string | null; instanceId: string | null }[];
}

/** A build item of the root model, and its object once built */
export interface PlateItem {
  objectId: string;
  /** Index in the objects of the result; null: no triangle */
  objectIndex: number | null;
}

/** A plate with objects */
export interface ThreeMFPlate {
  /** Number of the plate in the slicer (1, 2…) */
  number: number;
  /** Name given in the slicer; null when none */
  name: string | null;
  /** Indexes of its objects in the objects of the result */
  objectIndexes: number[];
}

export interface PlateReading {
  /** Two plates with objects or more; null otherwise */
  plates: ThreeMFPlate[] | null;
  /** The plates of the file could not be read (MF_005) */
  unread: boolean;
}

type TagHandler = (tag: string, attrs: Record<string, string> | undefined) => void;

/**
 * Reads the tags of model_settings.config into raw plates: the tags of a
 * plate are those after its <plate> tag, until the next <plate>,
 * <object> or <assemble> tag.
 */
export function collectPlates(
  read: (handler: TagHandler) => void,
): RawPlate[] {
  const plates: RawPlate[] = [];
  let plate: RawPlate | null = null;
  let instance: RawPlate["instances"][number] | null = null;

  read((tag, attrs) => {
    switch (tag) {
      case "plate":
        plate = { number: null, name: null, instances: [] };
        instance = null;
        plates.push(plate);
        return;
      case "object":
      case "assemble":
        plate = null;
        instance = null;
        return;
      case "model_instance":
        if (plate) {
          instance = { objectId: null, instanceId: null };
          plate.instances.push(instance);
        }
        return;
      case "metadata": {
        if (!plate || !attrs) {
          return;
        }

        const value = attrs.value ?? "";

        switch (attrs.key) {
          case "plater_id":
            plate.number = value;
            return;
          case "plater_name":
            plate.name = value;
            return;
          case "object_id":
            if (instance) instance.objectId = value;
            return;
          case "instance_id":
            if (instance) instance.instanceId = value;
            return;
        }
      }
    }
  });

  return plates;
}

function wholeNumber(value: string | null, min: number): number | null {
  if (value === null || !/^\d{1,9}$/.test(value.trim())) {
    return null;
  }

  const number = Number(value.trim());

  return number >= min ? number : null;
}

function plateName(value: string | null): string | null {
  const name = [...(value ?? "").trim()]
    .slice(0, MAX_PLATE_NAME_LENGTH)
    .join("")
    .trim();

  return name === "" ? null : name;
}

const UNREAD: PlateReading = { plates: null, unread: true };

/** The plate of each object of the file (Q4 to Q6 A) */
export function assignPlates(
  raw: RawPlate[],
  items: PlateItem[],
): PlateReading {
  if (raw.length === 0) {
    return { plates: null, unread: false };
  }

  if (raw.length > MAX_PLATES) {
    return UNREAD;
  }

  // Build items of each object, in their order: instance 0, 1…
  const itemsOfObject = new Map<string, number[]>();
  items.forEach((item, index) => {
    const list = itemsOfObject.get(item.objectId) ?? [];
    list.push(index);
    itemsOfObject.set(item.objectId, list);
  });

  const plateOfItem = new Map<number, number>();
  const numbers = new Set<number>();
  const plates: { number: number; name: string | null; items: number[] }[] = [];

  for (const plate of raw) {
    const number = wholeNumber(plate.number, 1);

    if (number === null || numbers.has(number)) {
      return UNREAD;
    }

    numbers.add(number);
    const entry = { number, name: plateName(plate.name), items: [] as number[] };

    for (const instance of plate.instances) {
      const objectItems =
        instance.objectId === null
          ? undefined
          : itemsOfObject.get(instance.objectId.trim());
      const instanceId =
        instance.instanceId === null ? 0 : wholeNumber(instance.instanceId, 0);
      const item =
        objectItems && instanceId !== null ? objectItems[instanceId] : undefined;

      if (item === undefined || plateOfItem.has(item)) {
        return UNREAD;
      }

      plateOfItem.set(item, number);
      entry.items.push(item);
    }

    plates.push(entry);
  }

  plates.sort((a, b) => a.number - b.number);

  // An object on no plate goes with the first plate (Q4 A)
  const first = plates[0];
  items.forEach((_item, index) => {
    if (first && !plateOfItem.has(index)) {
      first.items.push(index);
    }
  });

  const withObjects = plates
    .map((plate) => ({
      number: plate.number,
      name: plate.name,
      objectIndexes: [...plate.items]
        .sort((a, b) => a - b)
        .map((index) => items[index]?.objectIndex ?? null)
        .filter((index): index is number => index !== null),
    }))
    .filter((plate) => plate.objectIndexes.length > 0);

  return {
    plates: withObjects.length > 1 ? withObjects : null,
    unread: false,
  };
}
