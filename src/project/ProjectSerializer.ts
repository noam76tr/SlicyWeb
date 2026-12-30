/**
 * SlicyWeb
 * Project Serializer
 *
 * Responsible for:
 * - Project serialization
 * - Project normalization
 * - JSON conversion
 *
 * No business logic.
 * No AI logic.
 * No rendering logic.
 *
 * Based on:
 * - ARCHITECTURE.md
 * - PROJECT_SPEC.md
 * - IMPORT_EXPORT_SPEC.md
 * - DATA_SCHEMA.md
 */

import type { Project } from "../types/Project";

export class ProjectSerializer {
  public serialize(project: Project): string {
    const normalizedProject = this.normalize(project);

    return JSON.stringify(normalizedProject, null, 2);
  }

  /**
   * Field order of the Project Schema and of the Object Schema
   * (DATA_SCHEMA.md 3.16.0); no other field is written.
   */
  public normalize(project: Project): Project {
    return {
      projectId: project.projectId,
      projectName: project.projectName,
      projectFormat: project.projectFormat,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      version: project.version,
      scene: {
        objects: project.scene.objects.map((object) => ({
          objectId: object.objectId,
          fileName: object.fileName,
          name: object.name,
          fileType: object.fileType,
          visible: object.visible,
          locked: object.locked,
          printSettings: object.printSettings,
          supportEdits: object.supportEdits,
          // DATA_SCHEMA.md 3.33.0 (lot 190): only when given
          ...(object.filamentSlot !== undefined
            ? { filamentSlot: object.filamentSlot }
            : {}),
          ...(object.parts ? { parts: object.parts } : {}),
          // DATA_SCHEMA.md 3.34.0 (lot 191): only when painted
          ...(object.paint ? { paint: object.paint } : {}),
          transform: object.transform,
          geometry: object.geometry,
          mesh: object.mesh,
          meshData: object.meshData,
        })),
      },
      settings: project.settings,
      analysis: project.analysis,
      recommendations: project.recommendations,
      preset: project.preset,
      printer: project.printer,
      material: project.material,
      filament: project.filament,
      targetSlicer: project.targetSlicer ?? null,
      // DATA_SCHEMA.md 3.23.0 (lot 126): only when an object uses one
      ...(project.userPresets && project.userPresets.length > 0
        ? { userPresets: project.userPresets }
        : {}),
      // DATA_SCHEMA.md 3.33.0 (lot 190)
      ...(project.filamentSlots ? { filamentSlots: project.filamentSlots } : {}),
    };
  }
}
