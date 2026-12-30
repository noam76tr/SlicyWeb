/**
 * SlicyWeb
 * 3MF Parts
 *
 * The parts of the objects of a 3MF file and their filament (Phase 20,
 * subject 2, ADR-050; decision 199 of Noam, Q20 A), read from the
 * settings the slicers write next to the model:
 * - OrcaSlicer and Bambu Studio, Metadata/model_settings.config (read in
 *   bbs_3mf.cpp of OrcaSlicer 2.5.2 and Bambu Studio, _handle_start_
 *   config_volume): <object id> (the object of a build item) with
 *   <metadata key="extruder" value>, then one <part id subtype> per part,
 *   id the object of the component, with <metadata key="name"> and
 *   <metadata key="extruder">; a part of an older file gives firstid and
 *   lastid (triangles of the mesh of the object) instead;
 * - PrusaSlicer, Metadata/Slic3r_PE_model.config (3mf.cpp of
 *   PrusaSlicer 2.9.2): <object id> with <metadata type="object"
 *   key="extruder">, then <volume firstid lastid> with <metadata
 *   type="volume" key="name" | "extruder" | "volume_type" | "modifier">.
 *
 * Only the parts to print are kept: subtype normal_part (OrcaSlicer,
 * Bambu Studio) or volume_type ModelPart (PrusaSlicer). Modifiers,
 * support blockers and enforcers, negative parts and seam marks are left
 * out, with the warning MF_006. An extruder 0 is the extruder of the
 * object. A part of settings that cannot be read is ignored: the object
 * is imported as one part, as before.
 *
 * Based on:
 * - IMPORT_EXPORT_SPEC.md (Parts Of A 3MF Object, 3.11.0)
 * - DECISIONS.md (ADR-050)
 */

/** File of the parts of PrusaSlicer, lowercase (parts of the archive) */
export const PRUSA_PARTS_PART = "metadata/slic3r_pe_model.config";

/** Largest extruder number read (64 slots at most) */
const MAX_EXTRUDER = 64;

/** A part of an object, as the settings give it */
export interface PartSetting {
  /** Id of the object of the component (OrcaSlicer, Bambu Studio) */
  id: string | null;
  /** Triangles of the mesh of the object (PrusaSlicer, old files) */
  first: number | null;
  last: number | null;
  /** The part is printed (not a modifier, a blocker, an enforcer…) */
  printed: boolean;
  name: string | null;
  /** Extruder of the part, from 1; null: the extruder of the object */
  extruder: number | null;
}

/** The settings of one object of a build item */
export interface ObjectSetting {
  extruder: number | null;
  parts: PartSetting[];
}

type TagHandler = (tag: string, attrs: Record<string, string> | undefined) => void;

/** Extruder from 1; 0, empty or not a number: null (the default) */
export function extruderNumber(value: string | undefined): number | null {
  if (value === undefined || !/^\d{1,3}$/.test(value.trim())) {
    return null;
  }

  const number = Number(value.trim());

  return number >= 1 && number <= MAX_EXTRUDER ? number : null;
}

function triangleIndex(value: string | undefined): number | null {
  return value !== undefined && /^\d{1,9}$/.test(value.trim())
    ? Number(value.trim())
    : null;
}

/** The parts printed (Q20 A): normal parts only */
function printedSubtype(subtype: string | undefined): boolean {
  return subtype === undefined || subtype === "" || subtype === "normal_part";
}

/**
 * Reads the tags of model_settings.config (OrcaSlicer, Bambu Studio) or
 * of Slic3r_PE_model.config (PrusaSlicer) into the settings of each
 * object, by the id of the object of the build item
 */
export function collectObjectSettings(
  read: (handler: TagHandler) => void,
): Map<string, ObjectSetting> {
  const objects = new Map<string, ObjectSetting>();
  let object: ObjectSetting | null = null;
  let part: PartSetting | null = null;

  read((tag, attrs) => {
    switch (tag) {
      case "object": {
        const id = attrs?.id;

        object = { extruder: null, parts: [] };
        part = null;

        if (id !== undefined) {
          objects.set(id, object);
        }
        return;
      }
      case "plate":
      case "assemble":
        object = null;
        part = null;
        return;
      case "part":
      case "volume":
        if (!object) {
          return;
        }

        part = {
          id: tag === "part" ? (attrs?.id ?? null) : null,
          first: triangleIndex(attrs?.firstid),
          last: triangleIndex(attrs?.lastid),
          printed: tag === "part" ? printedSubtype(attrs?.subtype) : true,
          name: null,
          extruder: null,
        };
        object.parts.push(part);
        return;
      case "metadata": {
        if (!object || !attrs) {
          return;
        }

        const key = attrs.key;
        const value = attrs.value ?? "";
        // PrusaSlicer gives the type of the metadata; the others do not
        const forPart = attrs.type ? attrs.type === "volume" : part !== null;

        if (forPart && part) {
          switch (key) {
            case "name":
              part.name = value.trim() === "" ? null : value;
              return;
            case "extruder":
              part.extruder = extruderNumber(value);
              return;
            case "volume_type":
              part.printed = value === "ModelPart";
              return;
            case "modifier":
              if (value === "1") part.printed = false;
              return;
          }
        } else if (!forPart && key === "extruder") {
          object.extruder = extruderNumber(value);
        }
      }
    }
  });

  return objects;
}

/** A range of triangles of a mesh to emit, with its part */
export interface PartRange {
  /** First triangle of the mesh, and the one after the last */
  from: number;
  to: number;
  name: string | null;
  extruder: number | null;
}

/**
 * The triangles of one mesh of an object to emit (ownerId: the object
 * that holds the mesh; triangleCount: its triangles), and the number of
 * parts left out. Without settings: the whole mesh, one part.
 */
export function partRanges(
  setting: ObjectSetting | undefined,
  ownerId: string,
  objectId: string,
  triangleCount: number,
  ownerName: string | null,
): { ranges: PartRange[]; skipped: number } {
  const whole = {
    ranges: [{ from: 0, to: triangleCount, name: ownerName, extruder: null }],
    skipped: 0,
  };

  if (!setting || setting.parts.length === 0) {
    return whole;
  }

  // Parts given by their object (components of OrcaSlicer, Bambu Studio)
  const byId = setting.parts.find((part) => part.id !== null && part.id === ownerId);

  if (byId && byId.first === null) {
    return byId.printed
      ? {
          ranges: [
            {
              from: 0,
              to: triangleCount,
              name: byId.name ?? ownerName,
              extruder: byId.extruder,
            },
          ],
          skipped: 0,
        }
      : { ranges: [], skipped: 1 };
  }

  // Parts given by their triangles (PrusaSlicer, old files): only for
  // the mesh of the object itself, and only when they are coherent
  const ranged = setting.parts.filter(
    (part) => part.first !== null && part.last !== null,
  );

  if (ownerId !== objectId || ranged.length !== setting.parts.length) {
    return whole;
  }

  let next = 0;

  for (const part of ranged) {
    if (part.first !== next || (part.last as number) < next) {
      return whole;
    }

    next = (part.last as number) + 1;
  }

  if (next !== triangleCount) {
    return whole;
  }

  return {
    ranges: ranged
      .filter((part) => part.printed)
      .map((part) => ({
        from: part.first as number,
        to: (part.last as number) + 1,
        name: part.name,
        extruder: part.extruder,
      })),
    skipped: ranged.filter((part) => !part.printed).length,
  };
}
