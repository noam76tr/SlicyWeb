/**
 * SlicyWeb
 * Export Report Builder
 *
 * The export report (SLICER_EXPORT_SPEC.md 2.1.0, Export Window): the
 * files written (names and folder), the exported objects with their main
 * settings, the hidden objects not exported, the profiles of the slicer
 * named, the warnings. The window shows it and what to do in the slicer;
 * it is never stored (lot 115, Q25 A).
 *
 * Without Electron (KI-024 B).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.1.0
 */

import type { SlicerTarget } from "../schemas/SlicerMappingSchema";
import type {
  ExportFile,
  ExportReport,
  ExportRequest,
  MappedPlate,
} from "../types/SlicerExport";

export const ExportReportBuilder = {
  build(
    request: ExportRequest,
    target: SlicerTarget,
    plate: MappedPlate,
    files: ExportFile[],
    folder: string,
    presetName: string,
  ): ExportReport {
    const hasProfiles = files.length > 1;

    return {
      slicer: request.slicer,
      versions: [...target.versions],
      files: files.map((file) => file.name),
      folder,
      objects: request.objects.map((object) => {
        const profile = object.recommendation!.recommendedProfile;

        return {
          name: object.name,
          layerHeight: profile.quality.layerHeight,
          wallCount: profile.quality.wallCount,
          infillDensity: profile.infillDensity,
          supports:
            profile.supports.enabled && profile.supports.type !== "none"
              ? profile.supports.type
              : "none",
          adhesion: profile.adhesion,
        };
      }),
      hiddenCount: request.hiddenCount,
      printerProfile: plate.printerProfile,
      processProfile: plate.process ? plate.processProfile : null,
      filamentProfile: plate.filament ? plate.filamentProfile : null,
      presetName: hasProfiles ? presetName : null,
      warnings: plate.warnings,
    };
  },
};

export default ExportReportBuilder;
