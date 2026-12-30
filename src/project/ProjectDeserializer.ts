/**
 * SlicyWeb
 * Project Deserializer
 *
 * Responsible for:
 * - Project deserialization
 * - JSON parsing
 *
 * Structure validation is performed by ProjectValidator. Text that is
 * not a JSON object: PROJ_002 (lot 111).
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

import { SLOT_1_COLOR } from "../constants/FilamentSlotConstants";
import { VASE_PRESET_CATEGORY } from "../constants/PresetConstants";
import { defaultPrintSettings } from "../schemas/PrintSettingsSchema";
import type { Project } from "../types/Project";

import { ProjectError } from "./ProjectError";

export class ProjectDeserializer {
  public deserialize(content: string): Project {
    let parsed: unknown;

    try {
      parsed = JSON.parse(content);
    } catch (error) {
      throw new ProjectError(
        "PROJ_002",
        `Failed to deserialize project: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
        {},
        { cause: error }
      );
    }

    return this.fromObject(parsed);
  }

  /**
   * The project of a JSON value already parsed (the WYPROJ container,
   * lot 111): PROJ_002 when it is not an object
   */
  public fromObject(parsed: unknown): Project {
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      throw new ProjectError("PROJ_002", "Invalid project structure.");
    }

    return parsed as Project;
  }

  /**
   * The fields added after 3.16.0, for a project validated that was
   * written without them (DATA_SCHEMA.md 3.19.0; WYPROJ stays 3.0.0):
   * targetSlicer null, and the vaseMode of each recommendation given by
   * its preset (true for Vase).
   */
  public static withDefaults(project: Project): Project {
    const recommendations: Project["recommendations"] = {};

    for (const [objectId, recommendation] of Object.entries(
      project.recommendations,
    )) {
      const profile = recommendation.recommendedProfile;

      recommendations[objectId] =
        typeof profile.vaseMode === "boolean"
          ? recommendation
          : {
              ...recommendation,
              recommendedProfile: {
                ...profile,
                vaseMode: profile.preset.category === VASE_PRESET_CATEGORY,
              },
            };
    }

    return {
      ...project,
      // DATA_SCHEMA.md 3.22.0 (lot 123): an object without printSettings
      // is read as Automatic, no value changed
      scene: {
        ...project.scene,
        objects: project.scene.objects.map((object) =>
          object.printSettings
            ? object
            : { ...object, printSettings: defaultPrintSettings() },
        ),
      },
      recommendations,
      targetSlicer: project.targetSlicer ?? null,
      // DATA_SCHEMA.md 3.33.0 (lot 190): a project written before 3.2.0
      // has one slot, its material and its filament
      filamentSlots: project.filamentSlots ?? [
        {
          color: SLOT_1_COLOR,
          colorName: null,
          material: project.material,
          filament: project.filament,
        },
      ],
    };
  }
}
