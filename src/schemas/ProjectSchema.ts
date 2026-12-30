/**
 * SlicyWeb
 * Project Schema
 *
 * Runtime validation schema.
 *
 * Validates:
 * - The project (Project Schema)
 * - The WYPROJ file container (Project File Schema)
 * - The objects of the scene in full (Object Schema, Transform Schema,
 *   Model Geometry Schema, Mesh Statistics Schema, meshData; lot 111)
 * - Object Reference Rules 3, 4 and 5 (ADR-026)
 * - The copies of the printer, the material and the filament
 *   (PrinterSchema, MaterialSchema, FilamentSchema; lot 111, Q3 A)
 *
 * Analysis and recommendation entries are validated in full
 * with AnalysisSchema and RecommendationSchema (KI-003).
 *
 * The triangles of meshData are decoded and checked by MeshDataCodec
 * (ProjectValidator): here, only the text (base64) and its length.
 *
 * Phase 13 (lot 111, decision 119 of Noam, Q1 to Q22 A): the scene holds
 * its objects only, the selections are those of the project (Q4 A), preset
 * is null and settings is {} (Q4 A); unknown fields are refused (SECURITY_
 * SPEC.md, Project Rejection Conditions).
 *
 * Based on:
 * - DATA_SCHEMA.md 3.16.0
 * - API_SPEC.md
 * - DECISIONS.md (ADR-026, ADR-038)
 */

import { z } from "zod";

import {
  MAX_COLOR_NAME_LENGTH,
  MAX_FILAMENT_SLOTS,
  MAX_OBJECT_PARTS,
  MAX_PAINT_CODE_LENGTH,
  PAINT_CODE_PATTERN,
  SLOT_COLOR_PATTERN,
} from "../constants/FilamentSlotConstants";
import { MAX_NAME_LENGTH } from "../constants/ObjectConstants";
import { AnalysisSchema, ResultStatusSchema } from "./AnalysisSchema";
import { FilamentSchema } from "./FilamentSchema";
import { MaterialSchema } from "./MaterialSchema";
import { PrinterSchema } from "./PrinterSchema";
import { PrintSettingsSchema } from "./PrintSettingsSchema";
import { MAX_USER_PRESETS, UserPresetSchema } from "./UserPresetSchema";
import { RecommendationSchema } from "./RecommendationSchema";
import { TargetSlicerSchema } from "./SlicerMappingSchema";

export { ResultStatusSchema };

/** Bytes of one triangle in meshData: 9 numbers of 4 bytes */
export const MESH_BYTES_PER_TRIANGLE = 36;

/** Largest number of triangles of one object (as the 3MF import) */
export const MAX_PROJECT_TRIANGLES = 20_000_000;

const finite = z.number().finite();

const VectorSchema = z
  .object({ x: finite, y: finite, z: finite })
  .strict();

const ScaleSchema = z
  .object({
    x: finite.positive(),
    y: finite.positive(),
    z: finite.positive(),
  })
  .strict();

export const TransformSchema = z
  .object({
    position: VectorSchema,
    rotation: VectorSchema,
    scale: ScaleSchema,
  })
  .strict();

const GeometrySchema = z
  .object({
    width: finite.min(0),
    depth: finite.min(0),
    height: finite.min(0),
    volume: finite,
    surfaceArea: finite.min(0),
  })
  .strict();

const MeshStatisticsSchema = z
  .object({
    vertices: z.number().int().min(0),
    triangles: z.number().int().min(1).max(MAX_PROJECT_TRIANGLES),
  })
  .strict();

/**
 * Text of base64 (RFC 4648), padded: read character by character (a
 * regular expression overflows the stack on a text of millions of
 * characters, as the triangles of a large object)
 */
export function isBase64(text: string): boolean {
  const length = text.length;

  if (length % 4 !== 0) {
    return false;
  }

  for (let index = 0; index < length; index += 1) {
    const code = text.charCodeAt(index);

    if (
      (code >= 65 && code <= 90) || // A-Z
      (code >= 97 && code <= 122) || // a-z
      (code >= 48 && code <= 57) || // 0-9
      code === 43 || // +
      code === 47 // /
    ) {
      continue;
    }

    // "=" only as the padding: the last character, or the last two
    if (
      code === 61 &&
      (index === length - 1 ||
        (index === length - 2 && text.charCodeAt(length - 1) === 61))
    ) {
      continue;
    }

    return false;
  }

  return true;
}

/** Length of the base64 text of n bytes */
export function base64Length(bytes: number): number {
  return Math.ceil(bytes / 3) * 4;
}

/** Keys of zones of support changed by the user, at most (lot 182) */
export const MAX_SUPPORT_EDITS = 10_000;

const ZoneKeysSchema = z
  .array(z.number().int().min(0).max(3 * MAX_PROJECT_TRIANGLES))
  .max(MAX_SUPPORT_EDITS);

/**
 * Zones of support changed by the user (DATA_SCHEMA.md 3.31.0, lot 182):
 * keys added and removed, and the rotation, scale and height they were
 * found with
 */
export const SupportEditsSchema = z
  .object({
    added: ZoneKeysSchema,
    removed: ZoneKeysSchema,
    basis: z
      .object({
        rotation: VectorSchema,
        scale: ScaleSchema,
        z: finite,
      })
      .strict(),
  })
  .strict();

/** Number of a slot of the filaments of the project (lot 190), from 1 */
export const FilamentSlotNumberSchema = z
  .number()
  .int()
  .min(1)
  .max(MAX_FILAMENT_SLOTS);

/**
 * A part of an object of a 3MF file (DATA_SCHEMA.md 3.33.0, Object Part
 * Schema; lot 190, ADR-050, Q20 A)
 */
export const ObjectPartSchema = z
  .object({
    name: z
      .string()
      .min(1)
      .refine(
        (name) =>
          name === name.trim() && [...name].length <= MAX_NAME_LENGTH,
        "Invalid name",
      )
      .nullable(),
    triangleStart: z.number().int().min(0).max(MAX_PROJECT_TRIANGLES),
    triangleCount: z.number().int().min(1).max(MAX_PROJECT_TRIANGLES),
    filamentSlot: FilamentSlotNumberSchema,
  })
  .strict();

/**
 * The painted colors of an object (DATA_SCHEMA.md 3.34.0, Object Paint
 * Schema; lot 191, ADR-050, Q22 A to Q24 A): the triangles painted, in
 * ascending order, and the text of each (PaintCodec.ts)
 */
export const ObjectPaintSchema = z
  .object({
    triangles: z.array(z.number().int().min(0).max(MAX_PROJECT_TRIANGLES)).min(1),
    codes: z.array(
      z.string().min(1).max(MAX_PAINT_CODE_LENGTH).regex(PAINT_CODE_PATTERN),
    ),
  })
  .strict()
  .refine(
    (paint) =>
      paint.codes.length === paint.triangles.length &&
      paint.triangles.every((triangle, index) => index === 0 || triangle > paint.triangles[index - 1]),
    "One text per triangle painted, the triangles in ascending order.",
  );

/**
 * The parts of an object: two or more, one after the other from the
 * first triangle (each starts where the one before ends)
 */
export function partsAreContiguous(
  parts: readonly { triangleStart: number; triangleCount: number }[],
): boolean {
  let next = 0;

  for (const part of parts) {
    if (part.triangleStart !== next) {
      return false;
    }

    next += part.triangleCount;
  }

  return true;
}

/**
 * Object of the scene (DATA_SCHEMA.md 3.16.0, Object Schema): its
 * fields, its transform, its geometry and its mesh statistics (the object
 * of the window, Object3D).
 */
export const ProjectObjectFieldsSchema = z
  .object({
    objectId: z.string().min(1).max(200),
    fileName: z.string().min(1).max(1000),
    name: z
      .string()
      .min(1)
      .refine(
        (name) =>
          name === name.trim() && [...name].length <= MAX_NAME_LENGTH,
        "Invalid name",
      )
      .nullable(),
    fileType: z.enum(["stl", "3mf"]),
    visible: z.boolean(),
    locked: z.boolean(),
    // DATA_SCHEMA.md 3.22.0 (lot 123, ADR-041): optional (a project
    // written before has none: read as Automatic, no value changed)
    printSettings: PrintSettingsSchema.optional(),
    // DATA_SCHEMA.md 3.31.0 (lot 182, ADR-049): zones of support changed
    // by the user; optional
    supportEdits: SupportEditsSchema.optional(),
    // DATA_SCHEMA.md 3.33.0 (lot 190, ADR-050, Q16 A, Q20 A): the slot of
    // the filaments of the object, and its parts; optional
    filamentSlot: FilamentSlotNumberSchema.optional(),
    parts: z
      .array(ObjectPartSchema)
      .min(2)
      .max(MAX_OBJECT_PARTS)
      .refine(partsAreContiguous, "The parts must follow each other.")
      .optional(),
    // DATA_SCHEMA.md 3.34.0 (lot 191, Q22 A): its painted colors; optional
    paint: ObjectPaintSchema.optional(),
    transform: TransformSchema,
    geometry: GeometrySchema,
    mesh: MeshStatisticsSchema,
  })
  .strict();

/** Object of a project file: its fields and its triangles (meshData) */
export const ProjectObjectSchema = ProjectObjectFieldsSchema.extend({
  meshData: z.string(),
})
  .strict()
  .superRefine((object, context) => {
    if (
      object.meshData.length !==
        base64Length(object.mesh.triangles * MESH_BYTES_PER_TRIANGLE) ||
      !isBase64(object.meshData)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["meshData"],
        message: "meshData does not hold the triangles of the object.",
      });
    }

    // Lot 190: the parts hold all the triangles of the object
    const parts = object.parts;

    if (
      parts &&
      parts[parts.length - 1].triangleStart +
        parts[parts.length - 1].triangleCount !==
        object.mesh.triangles
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["parts"],
        message: "The parts must hold all the triangles of the object.",
      });
    }

    // Lot 191: the triangles painted are triangles of the object
    const painted = object.paint?.triangles;

    if (painted && painted[painted.length - 1] >= object.mesh.triangles) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["paint"],
        message: "A triangle painted is not a triangle of the object.",
      });
    }
  });

/**
 * A slot of the filaments of the project (DATA_SCHEMA.md 3.33.0,
 * Filament Slot Schema; lot 190, ADR-050, Q16 A, Q18 A)
 */
export const FilamentSlotSchema = z
  .object({
    color: z.string().regex(SLOT_COLOR_PATTERN),
    colorName: z
      .string()
      .min(1)
      .refine(
        (name) =>
          name === name.trim() && [...name].length <= MAX_COLOR_NAME_LENGTH,
        "Invalid name",
      )
      .nullable(),
    material: MaterialSchema.nullable(),
    filament: FilamentSchema.nullable(),
  })
  .strict();

export const ProjectSceneSchema = z
  .object({
    objects: z.array(ProjectObjectSchema),
  })
  .strict();

export const ProjectSchema = z
  .object({
    projectId: z.string().min(1),
    projectName: z.string(),
    projectFormat: z.literal("WYPROJ"),
    createdAt: z.string().min(1),
    updatedAt: z.string().min(1),
    version: z.string().min(1),
    scene: ProjectSceneSchema,
    settings: z.object({}).strict(),
    analysis: z.record(z.string(), AnalysisSchema),
    recommendations: z.record(
      z.string(),
      RecommendationSchema,
    ),
    preset: z.null(),
    printer: PrinterSchema.nullable(),
    material: MaterialSchema.nullable(),
    filament: FilamentSchema.nullable(),
    // DATA_SCHEMA.md 3.19.0: optional (a project of 3.16.0 or 3.17.0 has
    // none); any other value refuses the file (PROJ_002)
    targetSlicer: TargetSlicerSchema.nullable().optional(),
    // DATA_SCHEMA.md 3.23.0 (lot 126, ADR-042): copies of the presets of
    // the user the objects use; optional
    userPresets: z.array(UserPresetSchema).max(MAX_USER_PRESETS).optional(),
    // DATA_SCHEMA.md 3.33.0 (lot 190, ADR-050, Q16 A): the slots of the
    // filaments, slot 1 first; optional (one slot when missing)
    filamentSlots: z
      .array(FilamentSlotSchema)
      .min(1)
      .max(MAX_FILAMENT_SLOTS)
      .optional(),
  })
  .strict()
  .superRefine((project, context) => {
    const sceneObjectIds = new Set<string>();

    project.scene.objects.forEach((object, index) => {
      // Each objectId is unique in the scene (Object Reference Rule 1)
      if (sceneObjectIds.has(object.objectId)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["scene", "objects", index, "objectId"],
          message: "objectId must be unique in the scene.",
        });
      }

      sceneObjectIds.add(object.objectId);
    });

    // Each copy of a preset of the user has its own id (lot 126)
    const presetIds = new Set<string>();

    (project.userPresets ?? []).forEach((preset, index) => {
      if (presetIds.has(preset.id)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["userPresets", index, "id"],
          message: "The id of a preset of the user must be unique.",
        });
      }

      presetIds.add(preset.id);
    });

    // A filament belongs to the family of the material (ADR-033, D9)
    if (
      project.filament &&
      project.material &&
      project.filament.material !== project.material.category
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["filament", "material"],
        message: "The filament must belong to the family of the material.",
      });
    }

    // Lot 190: slot 1 is the material and the filament of the project;
    // each filament belongs to the family of the material of its slot
    const slots = project.filamentSlots;

    if (
      slots &&
      (JSON.stringify(slots[0].material) !== JSON.stringify(project.material) ||
        JSON.stringify(slots[0].filament) !== JSON.stringify(project.filament))
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["filamentSlots", 0],
        message: "Slot 1 must hold the material and the filament of the project.",
      });
    }

    (slots ?? []).forEach((slot, index) => {
      if (
        slot.filament &&
        (!slot.material || slot.filament.material !== slot.material.category)
      ) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["filamentSlots", index, "filament", "material"],
          message: "The filament must belong to the family of the material.",
        });
      }
    });

    // Lot 190: each object and each part points to a slot of the project
    const slotCount = slots?.length ?? 1;

    project.scene.objects.forEach((object, index) => {
      const numbers = [
        object.filamentSlot ?? 1,
        ...(object.parts ?? []).map((part) => part.filamentSlot),
      ];

      if (numbers.some((slot) => slot > slotCount)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["scene", "objects", index, "filamentSlot"],
          message: "An object or a part points to a slot that does not exist.",
        });
      }
    });

    for (const [key, entry] of Object.entries(project.analysis)) {
      // Rule 3: the key equals the objectId of the entry.
      if (entry.objectId !== key) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["analysis", key, "objectId"],
          message: "Analysis key must equal its objectId.",
        });
      }

      // Rule 4: the objectId exists in scene.objects.
      if (!sceneObjectIds.has(key)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["analysis", key],
          message: "Analysis objectId must exist in scene.objects.",
        });
      }
    }

    for (const [key, entry] of Object.entries(project.recommendations)) {
      // Rule 3: the key equals the objectId of the entry.
      if (entry.objectId !== key) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["recommendations", key, "objectId"],
          message: "Recommendation key must equal its objectId.",
        });
      }

      // Rule 4: the objectId exists in scene.objects.
      if (!sceneObjectIds.has(key)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["recommendations", key],
          message: "Recommendation objectId must exist in scene.objects.",
        });
      }

      // Rule 5: analysisId references the analysis of the same object.
      if (project.analysis[key]?.analysisId !== entry.analysisId) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["recommendations", key, "analysisId"],
          message:
            "Recommendation analysisId must reference the analysis of the same object.",
        });
      }
    }
  });

/**
 * metadata of the file (IMPORT_EXPORT_SPEC.md 3.2.0): application;
 * author is never written (Q21 A) but accepted when a file has it.
 */
export const ProjectMetadataSchema = z
  .object({
    application: z.string(),
    author: z.string().optional(),
  })
  .strict();

export const ProjectFileSchema = z
  .object({
    format: z.literal("WYPROJ"),
    version: z.string().min(1),
    project: ProjectSchema,
    metadata: ProjectMetadataSchema,
  })
  .strict();

export type ProjectSchemaType = z.infer<typeof ProjectSchema>;
export type ProjectFileSchemaType = z.infer<typeof ProjectFileSchema>;
