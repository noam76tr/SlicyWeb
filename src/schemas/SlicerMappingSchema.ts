/**
 * SlicyWeb
 * Slicer Mapping Schema
 *
 * Zod schema of the mapping files of data/templates/ (SLICER_EXPORT_SPEC.md
 * 2.3.0, Template And Mapping Data; Rule V3: the mapping data is the only
 * place where the names of the slicer settings and of the slicer profiles
 * are written). A file refused by this schema gives EXP_005.
 *
 * bambu_family/mapping.json (lot 117): OrcaSlicer and Bambu Studio.
 * cura_family/mapping.json (lot 118): Cura.
 * prusa_family/mapping.json (lot 119): PrusaSlicer.
 *
 * Each file carries its format (lot 148, ADR-046 Q11 A): this version
 * reads only MAPPING_FORMAT. The same files are published in the folder
 * templates/ of the profile repository; MappingEnvelopeSchema reads the
 * family and the format of a downloaded file whatever its format.
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.3.0
 * - DATA_SCHEMA.md 3.21.0 (Slicer Mapping Schema, Target Slicer Values)
 * - ERROR_CODES_SPEC.md 2.10.0 (EXP_005)
 */

import { z } from "zod";

import {
  EXPORT_MATERIAL_FAMILIES,
  MAPPING_FAMILIES,
  MAPPING_FORMAT,
  TARGET_SLICERS,
} from "../constants/SlicerExportConstants";

export const TargetSlicerSchema = z.enum(TARGET_SLICERS);

/** A name of a slicer setting or profile: printable text */
const SlicerName = z
  .string()
  .min(1)
  .max(200)
  .refine(
    (value) => !/["<>&]/.test(value) && [...value].every((char) => char.charCodeAt(0) >= 32),
    "Printable text without \" < > &",
  );

const SettingName = z.string().regex(/^[a-z][a-z0-9_]*$/).max(80);

/** Profiles of the slicer for one SlicyWeb printer (Slicer Profile Names) */
export const SlicerPrinterNamesSchema = z
  .object({
    printer: SlicerName,
    process: SlicerName,
    /** Generic filament of each family; a family missing has none */
    filaments: z.partialRecord(z.enum(EXPORT_MATERIAL_FAMILIES), SlicerName),
  })
  .strict();

export const SlicerTargetSchema = z
  .object({
    /** Versions covered (Rule V2), as "2.5" (every 2.5.x) or "2" */
    versions: z.array(z.string().regex(/^\d+(\.\d+){0,2}$/)).min(1),
    /** Application mark of 3D/3dmodel.model (lot 115, Q8 A) */
    application: z.string().regex(/^(OrcaSlicer|BambuStudio)-[0-9.]+$/),
    /** version of the profiles written (a version the slicer reads) */
    presetVersion: z.string().regex(/^\d+\.\d+\.\d+\.\d+$/),
    /** Bed temperature settings: every plate type (lot 115, Q9 A) */
    bedTemperature: z.array(SettingName).min(1),
    /** By SlicyWeb printer id */
    printers: z.record(z.string().min(1).max(200), SlicerPrinterNamesSchema),
  })
  .strict();

export const BambuMappingSchema = z
  .object({
    family: z.literal("bambu"),
    /** Format of the file (lot 148): only MAPPING_FORMAT is read */
    format: z.literal(MAPPING_FORMAT),
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    settings: z
      .object({
        object: z
          .object({
            layerHeight: SettingName,
            wallCount: SettingName,
            topLayers: SettingName,
            bottomLayers: SettingName,
            infillDensity: SettingName,
            infillPattern: SettingName,
            supportEnabled: SettingName,
            supportType: SettingName,
            brim: SettingName,
            outerWallSpeed: SettingName,
            innerWallSpeed: SettingName,
            infillSpeed: SettingName,
          })
          .strict(),
        process: z
          .object({
            travelSpeed: SettingName,
            skirtLoops: SettingName,
            vaseMode: SettingName,
          })
          .strict(),
        filament: z
          .object({
            nozzleTemperature: z.array(SettingName).min(1),
            fanSpeed: z.array(SettingName).min(1),
            minimumLayerTime: z.array(SettingName).min(1),
            retractionDistance: z.array(SettingName).min(1),
            retractionSpeed: z.array(SettingName).min(1),
          })
          .strict(),
      })
      .strict(),
    values: z
      .object({
        /** Infill patterns of SlicyWeb and their names in the slicer */
        infillPattern: z.record(z.string().min(1), SettingName),
        supportType: z
          .object({ tree: SlicerName, standard: SlicerName })
          .strict(),
        brim: z
          .object({ none: SettingName, skirt: SettingName, brim: SettingName })
          .strict(),
        boolean: z.object({ true: z.string(), false: z.string() }).strict(),
      })
      .strict(),
    slicers: z
      .object({
        orcaslicer: SlicerTargetSchema,
        bambustudio: SlicerTargetSchema,
      })
      .strict(),
  })
  .strict();

export type BambuMapping = z.infer<typeof BambuMappingSchema>;

export type SlicerTarget = z.infer<typeof SlicerTargetSchema>;

/** Printer of Cura for one SlicyWeb printer (Slicer Profile Names, lot 118) */
export const CuraPrinterSchema = z
  .object({
    /** Name of the printer in Cura (its list of printers) */
    printer: SlicerName,
    /** Quality definition of the profile (definition of [general]) */
    definition: SettingName,
    /** Quality type of the profile, a quality of 0.2 mm of the printer */
    qualityType: z
      .string()
      .regex(/^[A-Za-z0-9_ ]+$/)
      .max(80),
    /**
     * The center of the plate of Cura is more than 2 mm away from the
     * center of the plate of SlicyWeb: the objects are shifted in Cura
     * (EXP_017, decision 130). A yes or no, never a size of Cura.
     */
    plateShifted: z.boolean(),
  })
  .strict();

export const CuraMappingSchema = z
  .object({
    family: z.literal("cura"),
    /** Format of the file (lot 148): only MAPPING_FORMAT is read */
    format: z.literal(MAPPING_FORMAT),
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    settings: z
      .object({
        object: z
          .object({
            wallCount: SettingName,
            topLayers: SettingName,
            bottomLayers: SettingName,
            infillDensity: SettingName,
            infillPattern: SettingName,
            supportEnabled: SettingName,
            printSpeed: SettingName,
            outerWallSpeed: SettingName,
            innerWallSpeed: SettingName,
            infillSpeed: SettingName,
          })
          .strict(),
        plate: z
          .object({
            layerHeight: SettingName,
            supportType: SettingName,
            adhesion: SettingName,
            skirtLines: SettingName,
            vaseMode: SettingName,
            travelSpeed: SettingName,
            nozzleTemperature: z.array(SettingName).min(1),
            bedTemperature: z.array(SettingName).min(1),
            fanSpeed: z.array(SettingName).min(1),
            minimumLayerTime: z.array(SettingName).min(1),
            retractionDistance: z.array(SettingName).min(1),
            retractionSpeed: z.array(SettingName).min(1),
          })
          .strict(),
      })
      .strict(),
    values: z
      .object({
        infillPattern: z.record(z.string().min(1), SettingName),
        supportType: z
          .object({ tree: SettingName, standard: SettingName })
          .strict(),
        adhesion: z
          .object({ none: SettingName, skirt: SettingName, brim: SettingName })
          .strict(),
        boolean: z.object({ true: z.string(), false: z.string() }).strict(),
      })
      .strict(),
    slicers: z
      .object({
        cura: z
          .object({
            versions: z.array(z.string().regex(/^\d+(\.\d+){0,2}$/)).min(1),
            /** setting_version of the profile (27 for Cura 5.13) */
            settingVersion: z.number().int().min(1).max(1000),
            /** By SlicyWeb printer id */
            printers: z.record(z.string().min(1).max(200), CuraPrinterSchema),
          })
          .strict(),
      })
      .strict(),
  })
  .strict();

export type CuraMapping = z.infer<typeof CuraMappingSchema>;

export type CuraTarget = CuraMapping["slicers"]["cura"];

export type CuraPrinter = z.infer<typeof CuraPrinterSchema>;

/** Mapping file of the Prusa family (lot 119): the 3MF only */
export const PrusaMappingSchema = z
  .object({
    family: z.literal("prusa"),
    /** Format of the file (lot 148): only MAPPING_FORMAT is read */
    format: z.literal(MAPPING_FORMAT),
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    settings: z
      .object({
        object: z
          .object({
            layerHeight: SettingName,
            wallCount: SettingName,
            topLayers: SettingName,
            bottomLayers: SettingName,
            infillDensity: SettingName,
            infillPattern: SettingName,
            supportEnabled: SettingName,
            supportType: SettingName,
            brim: SettingName,
            outerWallSpeed: SettingName,
            innerWallSpeed: SettingName,
            infillSpeed: SettingName,
          })
          .strict(),
      })
      .strict(),
    values: z
      .object({
        infillPattern: z.record(z.string().min(1), SettingName),
        supportType: z
          .object({ tree: SettingName, standard: SettingName })
          .strict(),
        brim: z
          .object({ none: SettingName, skirt: SettingName, brim: SettingName })
          .strict(),
        boolean: z.object({ true: z.string(), false: z.string() }).strict(),
      })
      .strict(),
    slicers: z
      .object({
        prusaslicer: z
          .object({
            versions: z.array(z.string().regex(/^\d+(\.\d+){0,2}$/)).min(1),
            /** slic3rpe:Version3mf written in the 3MF (1 for PrusaSlicer 2.9) */
            version3mf: z.number().int().min(1).max(2),
          })
          .strict(),
      })
      .strict(),
  })
  .strict();

export type PrusaMapping = z.infer<typeof PrusaMappingSchema>;

export type PrusaTarget = PrusaMapping["slicers"]["prusaslicer"];

/**
 * Family and format of a mapping file, whatever its format (lot 148):
 * a downloaded file of another format is kept but not read.
 */
export const MappingEnvelopeSchema = z.looseObject({
  family: z.enum(MAPPING_FAMILIES),
  format: z.number().int().min(1).max(1000),
});

/** The full schema of the mapping file of each family */
export const MAPPING_SCHEMAS = {
  bambu: BambuMappingSchema,
  cura: CuraMappingSchema,
  prusa: PrusaMappingSchema,
} as const;

/**
 * A mapping file downloaded from templates/ of the profile repository
 * (lot 148): its family and its format; a file of the format of this
 * version must also be valid with the full schema of its family (all or
 * nothing). A file of another format is accepted as it is (kept, not
 * read).
 */
export const DownloadedMappingSchema = MappingEnvelopeSchema.superRefine(
  (file, context) => {
    if (file.format !== MAPPING_FORMAT) return;

    const result = MAPPING_SCHEMAS[file.family].safeParse(file);
    if (!result.success) {
      for (const issue of result.error.issues) {
        context.addIssue({
          code: "custom",
          message: issue.message,
          path: issue.path,
        });
      }
    }
  },
);

export type DownloadedMapping = z.infer<typeof DownloadedMappingSchema>;
