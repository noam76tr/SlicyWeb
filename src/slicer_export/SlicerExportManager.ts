/**
 * SlicyWeb
 * Slicer Export Manager
 *
 * Orchestrates the export to the target slicer (SLICER_EXPORT_SPEC.md
 * 2.3.0, Architecture): reads and validates the mapping file of the family
 * of the slicer (EXP_005), checks the Validation Rules (ExportValidator),
 * maps the settings (SettingsMapper for OrcaSlicer and Bambu Studio,
 * CuraSettingsMapper for Cura, PrusaSettingsMapper for PrusaSlicer),
 * builds the files of the family (BambuFamilyExporter, CuraFamilyExporter,
 * PrusaFamilyExporter) and writes them in the folder
 * chosen by the user.
 *
 * Sunk objects (lot 139, ADR-045, Q16 A, Q18 A): before the mapping,
 * every object sunk under the plate is cut at Z = 0 and the cut is closed
 * (MeshCut): the slicer receives the printed part only, standing on the
 * plate. A cut that cannot be closed stops the export (EXP_018). The
 * Validation Rules see the whole object, as the Plate Check does (Q14 A).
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
 * - SLICER_EXPORT_SPEC.md 2.3.0
 * - ERROR_CODES_SPEC.md 2.10.0 (Export Errors)
 * - SECURITY_SPEC.md (Slicer Export Security)
 */

import { randomUUID } from "node:crypto";
import { promises as fs, readFileSync } from "node:fs";
import path from "node:path";

import type { z } from "zod";

import { cutAtPlate } from "../scene/MeshCut";
import {
  BambuMappingSchema,
  CuraMappingSchema,
  PrusaMappingSchema,
  type BambuMapping,
  type CuraMapping,
  type PrusaMapping,
} from "../schemas/SlicerMappingSchema";
import type {
  ExportFile,
  ExportIssue,
  ExportReport,
  ExportRequest,
  MappedPlate,
} from "../types/SlicerExport";

import { BambuFamilyExporter, bambuFileNames, presetName } from "./BambuFamilyExporter";
import { CuraFamilyExporter, curaFileNames } from "./CuraFamilyExporter";
import { CuraSettingsMapper } from "./CuraSettingsMapper";
import { ExportError } from "./ExportError";
import { ExportReportBuilder } from "./ExportReportBuilder";
import { ExportValidator } from "./ExportValidator";
import { PrusaFamilyExporter, prusaFileNames } from "./PrusaFamilyExporter";
import { PrusaSettingsMapper } from "./PrusaSettingsMapper";
import { SettingsMapper } from "./SettingsMapper";

/** Mapping file of the Bambu family, in the templates folder */
export const BAMBU_MAPPING_FILE = path.join("bambu_family", "mapping.json");

/** Mapping file of the Cura family, in the templates folder (lot 118) */
export const CURA_MAPPING_FILE = path.join("cura_family", "mapping.json");

/** Mapping file of the Prusa family, in the templates folder (lot 119) */
export const PRUSA_MAPPING_FILE = path.join("prusa_family", "mapping.json");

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

/**
 * The request with every sunk object cut at the plate (lot 139): the
 * blocking issues of the cuts that cannot be closed (EXP_018) and the
 * depth cut from each object.
 */
export function cutSunkObjects(request: ExportRequest): {
  request: ExportRequest;
  errors: ExportIssue[];
  cutDepths: Map<string, number>;
} {
  const errors: ExportIssue[] = [];
  const cutDepths = new Map<string, number>();
  const objects = request.objects.map((object) => {
    const cut = cutAtPlate(object.transform, object.positions);

    if (!cut) {
      return object;
    }

    if (!cut.closed || cut.positions.length === 0) {
      errors.push({
        code: "EXP_018",
        severity: "error",
        key: "export.issue.cutNotClosed",
        params: { object: object.name },
      });
      return object;
    }

    cutDepths.set(object.objectId, cut.depth);

    return { ...object, transform: cut.transform, positions: cut.positions };
  });

  return { request: { ...request, objects }, errors, cutDepths };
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
  private curaMapping: CuraMapping | null = null;
  private prusaMapping: PrusaMapping | null = null;

  public constructor(private readonly templatesFolder: string) {}

  /** The mapping file of the Bambu family, read once (EXP_005) */
  public loadMapping(): BambuMapping {
    this.mapping ??= this.read(BAMBU_MAPPING_FILE, BambuMappingSchema);

    return this.mapping;
  }

  /** The mapping file of the Cura family, read once (EXP_005) */
  public loadCuraMapping(): CuraMapping {
    this.curaMapping ??= this.read(CURA_MAPPING_FILE, CuraMappingSchema);

    return this.curaMapping;
  }

  /** The mapping file of the Prusa family, read once (EXP_005) */
  public loadPrusaMapping(): PrusaMapping {
    this.prusaMapping ??= this.read(PRUSA_MAPPING_FILE, PrusaMappingSchema);

    return this.prusaMapping;
  }

  /** Reads and validates one mapping file (EXP_005) */
  private read<T>(file: string, schema: z.ZodType<T>): T {
    const filePath = path.join(this.templatesFolder, file);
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

    const result = schema.safeParse(parsed);

    if (!result.success) {
      const issue = result.error.issues[0];

      throw new ExportError(
        "EXP_005",
        `Invalid mapping file ${filePath} at '${issue.path.join(".")}': ${issue.message}`,
      );
    }

    return result.data;
  }

  /** The versions and the settings of the plate for the slicer */
  private plan(request: ExportRequest): {
    versions: string[];
    map: () => MappedPlate;
  } {
    if (request.slicer === "cura") {
      const mapping = this.loadCuraMapping();

      return {
        versions: [...mapping.slicers.cura.versions],
        map: () => new CuraSettingsMapper(mapping).map(request),
      };
    }

    if (request.slicer === "prusaslicer") {
      const mapping = this.loadPrusaMapping();

      return {
        versions: [...mapping.slicers.prusaslicer.versions],
        map: () => new PrusaSettingsMapper(mapping).map(request),
      };
    }

    const mapping = this.loadMapping();
    const target = mapping.slicers[request.slicer as "orcaslicer" | "bambustudio"];

    return {
      versions: [...target.versions],
      map: () => new SettingsMapper(mapping).map(request),
    };
  }

  /** The Validation Rules and the warnings, without writing anything */
  public check(request: ExportRequest): ExportCheck {
    const errors = new ExportValidator().validate(request);

    if (!errors.some((issue) => issue.code === "EXP_001")) {
      errors.push(...cutSunkObjects(request).errors);
    }

    if (errors.some((issue) => issue.code === "EXP_001")) {
      return {
        errors,
        warnings: [],
        versions: [],
        printerProfile: null,
        filamentProfile: null,
      };
    }

    const plan = this.plan(request);

    // The settings are mapped only when every object has a recommendation
    const plate: MappedPlate | null = errors.some(
      (issue) => issue.code === "EXP_003",
    )
      ? null
      : plan.map();

    return {
      errors,
      warnings: plate?.warnings ?? [],
      versions: plan.versions,
      printerProfile: plate?.printerProfile ?? null,
      filamentProfile: plate?.filament ? plate.filamentProfile : null,
    };
  }

  /** The names of the files an export to this path writes */
  public fileNames(filePath: string, slicer?: ExportRequest["slicer"]): string[] {
    if (slicer === "cura") {
      const names = curaFileNames(exportBaseName(filePath));

      return [names.model, names.profile];
    }

    if (slicer === "prusaslicer") {
      return [prusaFileNames(exportBaseName(filePath)).model];
    }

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
    const cut = cutSunkObjects(request);

    errors.push(...cut.errors);

    if (errors.length > 0) {
      return { errors };
    }

    const plan = this.plan(cut.request);
    const plate = plan.map();
    const name = exportBaseName(filePath);
    const folder = path.dirname(filePath);
    const files = this.build(cut.request, plate, name);

    await this.write(folder, files);

    return {
      report: ExportReportBuilder.build(
        cut.request,
        plan.versions,
        plate,
        files,
        folder,
        presetName(name),
        cut.cutDepths,
      ),
    };
  }

  /** The files of the family of the slicer */
  private build(
    request: ExportRequest,
    plate: MappedPlate,
    name: string,
  ): ExportFile[] {
    if (request.slicer === "cura") {
      return new CuraFamilyExporter(this.loadCuraMapping().slicers.cura).build(
        request,
        plate,
        name,
      );
    }

    if (request.slicer === "prusaslicer") {
      return new PrusaFamilyExporter(
        this.loadPrusaMapping().slicers.prusaslicer,
      ).build(request, plate, name);
    }

    return new BambuFamilyExporter(
      this.loadMapping().slicers[request.slicer as "orcaslicer" | "bambustudio"],
    ).build(request, plate, name);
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
