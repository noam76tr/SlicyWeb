/**
 * SlicyWeb
 * Slicer Export Manager
 *
 * Orchestrates the export to the target slicer (SLICER_EXPORT_SPEC.md
 * 2.1.0, Architecture): reads and validates the mapping files (EXP_005),
 * checks the Validation Rules (ExportValidator), maps the settings
 * (SettingsMapper), builds the files of the slicer family
 * (BambuFamilyExporter) and writes them in the folder chosen by the user.
 *
 * Writing (EXP_006): every file is first written as a temporary file of
 * the same folder, then renamed; a failure removes the temporary files
 * and no file is left half written.
 *
 * Main process only (Node.js file system), without Electron (KI-024 B):
 * the Save dialog is opened by ExportIPC. An export never changes the
 * project, the profiles or the installation of the slicer.
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.1.0
 * - ERROR_CODES_SPEC.md 2.10.0 (Export Errors)
 * - SECURITY_SPEC.md (Slicer Export Security)
 */

import { randomUUID } from "node:crypto";
import { promises as fs, readFileSync } from "node:fs";
import path from "node:path";

import {
  BambuMappingSchema,
  type BambuMapping,
} from "../schemas/SlicerMappingSchema";
import type {
  ExportFile,
  ExportIssue,
  ExportReport,
  ExportRequest,
  MappedPlate,
} from "../types/SlicerExport";

import { BambuFamilyExporter, bambuFileNames, presetName } from "./BambuFamilyExporter";
import { ExportError } from "./ExportError";
import { ExportReportBuilder } from "./ExportReportBuilder";
import { ExportValidator } from "./ExportValidator";
import { SettingsMapper } from "./SettingsMapper";

/** Mapping file of the Bambu family, in the templates folder */
export const BAMBU_MAPPING_FILE = path.join("bambu_family", "mapping.json");

/** Extension of the file chosen in the Save dialog */
export const MODEL_EXTENSION = ".3mf";

/** Result of a check: what stops the export, and the warnings */
export interface ExportCheck {
  errors: ExportIssue[];
  warnings: ExportIssue[];
  /** Versions of the slicer the files are made for */
  versions: string[];
  printerProfile: string | null;
  filamentProfile: string | null;
}

/** Base name of the export: the file chosen without .3mf */
export function exportBaseName(filePath: string): string {
  const base = path.basename(filePath);

  return base.toLowerCase().endsWith(MODEL_EXTENSION)
    ? base.slice(0, -MODEL_EXTENSION.length)
    : base;
}

export class SlicerExportManager {
  private mapping: BambuMapping | null = null;

  public constructor(private readonly templatesFolder: string) {}

  /** The mapping file of the Bambu family, read once (EXP_005) */
  public loadMapping(): BambuMapping {
    if (this.mapping) {
      return this.mapping;
    }

    const filePath = path.join(this.templatesFolder, BAMBU_MAPPING_FILE);
    let parsed: unknown;

    try {
      parsed = JSON.parse(readFileSync(filePath, "utf8"));
    } catch (error) {
      throw new ExportError(
        "EXP_005",
        `The mapping file cannot be read: ${filePath}`,
        {},
        { cause: error },
      );
    }

    const result = BambuMappingSchema.safeParse(parsed);

    if (!result.success) {
      const issue = result.error.issues[0];

      throw new ExportError(
        "EXP_005",
        `Invalid mapping file ${filePath} at '${issue.path.join(".")}': ${issue.message}`,
      );
    }

    this.mapping = result.data;

    return this.mapping;
  }

  /** The Validation Rules and the warnings, without writing anything */
  public check(request: ExportRequest): ExportCheck {
    const errors = new ExportValidator().validate(request);

    if (errors.some((issue) => issue.code === "EXP_001")) {
      return {
        errors,
        warnings: [],
        versions: [],
        printerProfile: null,
        filamentProfile: null,
      };
    }

    const mapping = this.loadMapping();
    const target = mapping.slicers[request.slicer as "orcaslicer" | "bambustudio"];

    // The settings are mapped only when every object has a recommendation
    const plate: MappedPlate | null = errors.some(
      (issue) => issue.code === "EXP_003",
    )
      ? null
      : new SettingsMapper(mapping).map(request);

    return {
      errors,
      warnings: plate?.warnings ?? [],
      versions: [...target.versions],
      printerProfile: plate?.printerProfile ?? null,
      filamentProfile: plate?.filament ? plate.filamentProfile : null,
    };
  }

  /** The names of the files an export to this path writes */
  public fileNames(filePath: string): string[] {
    const names = bambuFileNames(exportBaseName(filePath));

    return [names.model, names.filament, names.process];
  }

  /**
   * Exports the plate to the file chosen (<name>.3mf) and the profiles
   * next to it. Throws EXP_001, EXP_005, EXP_006; returns the errors of
   * the Validation Rules instead of a report when one fails.
   */
  public async export(
    request: ExportRequest,
    filePath: string,
  ): Promise<{ errors: ExportIssue[] } | { report: ExportReport }> {
    const errors = new ExportValidator().validate(request);

    if (errors.length > 0) {
      return { errors };
    }

    const mapping = this.loadMapping();
    const slicer = request.slicer as "orcaslicer" | "bambustudio";
    const target = mapping.slicers[slicer];
    const plate = new SettingsMapper(mapping).map(request);
    const name = exportBaseName(filePath);
    const folder = path.dirname(filePath);
    const files = new BambuFamilyExporter(target).build(request, plate, name);

    await this.write(folder, files);

    return {
      report: ExportReportBuilder.build(
        request,
        target,
        plate,
        files,
        folder,
        presetName(name),
      ),
    };
  }

  /** Writes the files: temporary files first, then renamed (EXP_006) */
  public async write(folder: string, files: ExportFile[]): Promise<void> {
    const written: { temporary: string; final: string }[] = [];

    try {
      for (const file of files) {
        const final = path.join(folder, file.name);
        const temporary = path.join(folder, `.${file.name}.${randomUUID()}.tmp`);

        written.push({ temporary, final });
        await fs.writeFile(temporary, file.bytes);
      }

      for (const { temporary, final } of written) {
        await fs.rename(temporary, final);
      }
    } catch (error) {
      await Promise.all(
        written.map(({ temporary }) =>
          fs.rm(temporary, { force: true }).catch(() => undefined),
        ),
      );

      throw new ExportError(
        "EXP_006",
        `The export files could not be written in ${folder} (${
          error instanceof Error ? error.message : "Unknown error"
        })`,
        { folder },
        { cause: error },
      );
    }
  }
}

export default SlicerExportManager;
