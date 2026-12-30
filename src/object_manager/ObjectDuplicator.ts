/**
 * SlicyWeb
 * Object Duplicator Definition
 *
 * Copy of an object (Object Reference Rule 7): a new objectId, the same
 * description and transform; no analysis and no recommendation (they are
 * kept outside the object). The copy keeps the file name of the original
 * (lot 100, Q3): the Object Panel shows "cube (1)", "cube (2)"
 * (IMPORT_EXPORT_SPEC.md, Duplicate Names); no text of a language is
 * written in the project. Lot 106 (decision 112 of Noam): the copy keeps
 * the name given by the user (Q5 A), is not locked (Q13 A) and is shown.
 *
 * Based on:
 * - ARCHITECTURE.md
 * - DATA_SCHEMA.md
 * - PROJECT_SPEC.md
 */

import type { Object3D } from "../types/Object3D";

export class ObjectDuplicator {
  public duplicate(
    object: Object3D
  ): Object3D {
    return {
      ...object,

      objectId: crypto.randomUUID(),

      fileName: object.fileName,

      // Lot 106: the copy keeps the name given (Q5 A); it is never locked
      // (Q13 A) and always shown, so that it can be seen where it is put
      name: object.name,

      visible: true,

      locked: false,

      // Lot 123 (decision 135, Q13 A): the copy keeps the preset chosen
      // and the values changed (Object Reference Rules, rule 7)
      printSettings: structuredClone(object.printSettings),

      // Lot 182: the same triangles, turned the same way: the same zones
      ...(object.supportEdits
        ? { supportEdits: structuredClone(object.supportEdits) }
        : {}),

      // Lot 190 (Q16 A, Q20 A): the same filament, the same parts
      ...(object.filamentSlot !== undefined
        ? { filamentSlot: object.filamentSlot }
        : {}),
      ...(object.parts ? { parts: structuredClone(object.parts) } : {}),
      // Lot 191 (Q22 A): the same painted colors (never changed in place)
      ...(object.paint ? { paint: object.paint } : {}),

      transform: {
        position: {
          ...object.transform.position
        },

        rotation: {
          ...object.transform.rotation
        },

        scale: {
          ...object.transform.scale
        }
      },

      geometry: {
        ...object.geometry
      },

      mesh: {
        ...object.mesh
      }
    };
  }
}
