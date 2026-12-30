/**
 * SlicyWeb
 * Import Manager
 *
 * Responsible for:
 * - Import workflow (IMPORT_EXPORT_SPEC.md, Import Workflow):
 *   file validation, format detection, parser selection, geometry
 *   extraction and mesh validation, scene integration
 * - Import errors with their code (ImportError)
 *
 * Formats (IMPORT_EXPORT_SPEC.md, Supported Import Formats): STL and
 * 3MF. Each build item of a 3MF file becomes one object; the objects
 * keep their layout (ADR-030).
 *
 * Plates of Bambu Studio and OrcaSlicer (lot 135, ADR-044; decision 145
 * of Noam, answers to lot 134, Q1 to Q19 A; KI-019): when two plates or
 * more have objects, the chooser of the caller asks which plates to
 * import (Q8 A); each plate chosen keeps its layout and is placed at the
 * free place nearest to the center, one after the other (Q9 A). No
 * plate chosen or Cancel: nothing is imported (Q11 A). Plates that
 * cannot be read: all the objects together, warning MF_005 (Q6 A).
 *
 * Domain: Import. Depends on the Scene Domain (scene integration),
 * called by the Service Domain (ImportService), DOMAINS_DEPENDENCY_MATRIX.md.
 *
 * No AI logic.
 * No rendering logic.
 *
 * Based on:
 * - IMPORT_EXPORT_SPEC.md
 * - SECURITY_SPEC.md (File Import Security)
 * - DECISIONS.md (ADR-029, ADR-030)
 */

import { normalizeName } from "../constants/ObjectConstants";
import {
  registerImportedObject,
  registerImportedObjects,
  selectImportedObject,
} from "../scene/SceneIntegration";

import { FileValidator } from "./FileValidator";
import { ImportCancelledError, ImportError } from "./ImportError";
import { READ_SHARE, type ImportProgress } from "./ImportRunner";
import { STLImporter } from "./STLImporter";
import { ThreeMFImporter } from "./ThreeMFImporter";
import type { FileFilament } from "./ThreeMFColors";
import type { ThreeMFObject } from "./ThreeMFParser";

export type ImportPhase = "reading" | "analyzing";

/** Progress of an import: phase and fraction from 0 to 1 */
export type ImportProgressListener = (
  phase: ImportPhase,
  fraction: number,
) => void;

/** A plate of a 3MF file, shown in the window of the plates (Q8 A) */
export interface PlateChoice {
  /** Number of the plate in the slicer */
  number: number;
  /** Name given in the slicer; null when none */
  name: string | null;
  /** Names of its objects (name in the file, otherwise the file name) */
  objectNames: string[];
}

/**
 * Asks the user which plates to import: the numbers of the plates
 * chosen, or null for Cancel (Q11 A)
 */
export type PlateChooser = (request: {
  fileName: string;
  plates: PlateChoice[];
}) => Promise<number[] | null>;

/** Warning of a file imported (ERROR_CODES_SPEC.md) */
/**
 * MF_005: plates not read (lot 135); MF_006: parts not printed left out;
 * MF_007: more filaments in the file than the printer accepts (lot 190)
 */
export type ImportWarningCode = "MF_005" | "MF_006" | "MF_007";

/** The extruders of an object of a 3MF file (lot 190, Q20 A) */
export interface ImportedFilaments {
  objectId: string;
  /** Extruder of the object (from 1), or null */
  extruder: number | null;
  /** Extruder of each part, or null (the one of the object); null: no parts */
  parts: (number | null)[] | null;
  /**
   * Its painted triangles (lot 191, Q22 A): a state n is the filament n of
   * the file; null: none
   */
  paint: { triangles: number[]; codes: string[] } | null;
}

export interface ImportOutcome {
  /** objectId of each object imported */
  objectIds: string[];
  /** Warning shown with the success; null when none */
  warningCode: ImportWarningCode | null;
  /** The extruders given by the file (lot 190); empty for an STL */
  filaments: ImportedFilaments[];
  /**
   * The filaments the file names, filament 1 first, with their color and
   * material when given (lot 191, Q23 A); null: none (an STL)
   */
  fileFilaments: FileFilament[] | null;
}

/** The extruders of the objects registered, in the same order */
function filamentsOf(
  objectIds: string[],
  objects: ThreeMFObject[],
): ImportedFilaments[] {
  return objectIds.map((objectId, index) => ({
    objectId,
    extruder: objects[index]?.extruder ?? null,
    parts: objects[index]?.parts?.map((part) => part.extruder) ?? null,
    paint: objects[index]?.paint ?? null,
  }));
}

export class ImportManager {
  private readonly fileValidator =
    new FileValidator();

  private readonly stlImporter =
    new STLImporter();

  private readonly threeMFImporter =
    new ThreeMFImporter();

  /**
   * Imports a file and registers its objects in the scene.
   * Returns the objectId of each imported object, and its warning.
   * Throws an ImportError when the file is refused, and
   * ImportCancelledError when the signal or the chooser of the plates
   * cancels the import (nothing is added to the scene).
   */
  public async importFile(
    file: File,
    onProgress: ImportProgressListener = () => {},
    signal?: AbortSignal,
    choosePlates?: PlateChooser,
  ): Promise<ImportOutcome> {
    const fileType = this.fileValidator.getExtension(file.name);

    if (!this.fileValidator.validateExtension(file)) {
      throw new ImportError(
        "IMP_001",
        `Unsupported file extension: ${fileType || "(none)"}`,
      );
    }

    if (file.size === 0) {
      throw new ImportError(
        fileType === "stl" ? "STL_002" : "MF_002",
        "Empty file.",
      );
    }

    if (!this.fileValidator.validateSize(file)) {
      throw new ImportError(
        "IMP_002",
        `File larger than ${FileValidator.getMaxFileSize()} bytes.`,
      );
    }

    const progress: ImportProgress = (fraction) => {
      onProgress(fraction < READ_SHARE ? "reading" : "analyzing", fraction);
    };

    if (fileType === "3mf") {
      const result = await this.threeMFImporter.import(file, progress, signal);
      const warningCode = result.platesUnread
        ? "MF_005"
        : result.partsSkipped > 0
          ? "MF_006"
          : null;

      if (!result.plates || !choosePlates) {
        const objectIds = registerImportedObjects(file.name, fileType, result.objects);

        return {
          objectIds,
          warningCode,
          filaments: filamentsOf(objectIds, result.objects),
          fileFilaments: result.filaments,
        };
      }

      const chosen = await choosePlates({
        fileName: file.name,
        plates: result.plates.map((plate) => ({
          number: plate.number,
          name: plate.name,
          objectNames: plate.objectIndexes.map((index) => {
            const name = result.objects[index]?.name;
            return (name ? normalizeName(name, file.name) : null) ?? file.name;
          }),
        })),
      });

      if (signal?.aborted || chosen === null || chosen.length === 0) {
        throw new ImportCancelledError();
      }

      // One plate after the other, each at the free place nearest to the
      // center (Q9 A)
      const objectIds: string[] = [];
      const filaments: ImportedFilaments[] = [];

      for (const plate of result.plates) {
        if (chosen.includes(plate.number)) {
          const objects = plate.objectIndexes.flatMap((index) => {
            const object = result.objects[index];
            return object ? [object] : [];
          });
          const ids = registerImportedObjects(file.name, fileType, objects);

          objectIds.push(...ids);
          filaments.push(...filamentsOf(ids, objects));
        }
      }

      selectImportedObject(objectIds[0]);

      return { objectIds, warningCode, filaments, fileFilaments: result.filaments };
    }

    const result = await this.stlImporter.import(file, progress, signal);

    return {
      objectIds: [registerImportedObject(file.name, fileType, result)],
      warningCode: null,
      filaments: [],
      fileFilaments: null,
    };
  }

  /**
   * Returns whether a format is supported.
   */
  public isSupportedFormat(
    fileType: string,
  ): boolean {
    return this.fileValidator
      .getSupportedFormats()
      .includes(fileType.toLowerCase());
  }
}
