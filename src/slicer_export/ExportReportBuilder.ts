/**
 * SlicyWeb
 * Export Report Builder
 *
 * The export report (SLICER_EXPORT_SPEC.md 2.1.0, Export Window): the
 * files written (names and folder), the exported objects with their main
 * settings and their preset (the name of the preset of the user, lot
 * 126), the hidden objects not exported, the profiles of the slicer
 * named, the warnings. The window shows it and what to do in the slicer;
 * it is never stored (lot 115, Q25 A).
 *
 * Without Electron (KI-024 B).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.1.0
 */

import type {
  ExportedFilamentSlot,
  ExportFile,
  ExportReport,
  ExportRequest,
  MappedPlate,
} from "../types/SlicerExport";

import { allVariableLayers, expertPlanOf, writtenCodes } from "./ExpertSettings";
import { supportsOf } from "./SettingsMapper";

/** Name of the Custom preset without a preset of the user */
const CUSTOM_PRESET_NAME = "Custom";

/**
 * The slots of the filaments to choose in the slicer (lot 190, Q27 A):
 * none with one slot, or for Cura when the plate is printed with one
 * filament (EXP_019)
 */
export function filamentSlotsOf(
  request: ExportRequest,
  plate: MappedPlate,
): ExportedFilamentSlot[] {
  const slots = request.filamentSlots;

  if (!slots || slots.length < 2 || (request.slicer === "cura" && !plate.extruders)) {
    return [];
  }

  return slots.map((slot, index) => ({
    slot: index + 1,
    material: slot.filament
      ? `${slot.filament.brand} ${slot.filament.name}`
      : (slot.material?.name ?? ""),
    color: slot.color,
    colorName: slot.colorName,
    profile: plate.filaments?.[index]?.profile ?? null,
  }));
}

export const ExportReportBuilder = {
  build(
    request: ExportRequest,
    versions: string[],
    plate: MappedPlate,
    files: ExportFile[],
    folder: string,
    presetName: string,
    cutDepths: ReadonlyMap<string, number> = new Map(),
  ): ExportReport {
    const hasProfiles = files.length > 1;
    // Lot 181 (Q22 A): the stable profile of Cura
    const preset = plate.profileName ?? presetName;
    const material = request.filament
      ? `${request.filament.brand} ${request.filament.name}`
      : request.material.name;

    const plans = request.objects.map((object) =>
      expertPlanOf(object, request.printer.defaultNozzle),
    );
    const allVariable = allVariableLayers(plans);

    return {
      slicer: request.slicer,
      versions: [...versions],
      files: files.map((file) => file.name),
      folder,
      objects: request.objects.map((object, index) => {
        const profile = object.recommendation!.recommendedProfile;
        const supports = supportsOf(object);

        return {
          name: object.name,
          layerHeight: profile.quality.layerHeight,
          wallCount: profile.quality.wallCount,
          infillDensity: profile.infillDensity,
          supports: supports.enabled ? supports.type : "none",
          adhesion: profile.adhesion,
          // Lot 126 (Q19 A): the preset of each object
          presetCategory: profile.preset.category,
          userPresetName:
            profile.preset.category === "custom" &&
            profile.preset.name !== CUSTOM_PRESET_NAME
              ? profile.preset.name
              : null,
          // Lot 139 (Q17 A): the part cut under the plate
          cutDepth: cutDepths.get(object.objectId) ?? null,
          // Lot 183: the expert settings written for this slicer
          expert: writtenCodes(
            request.slicer,
            plans[index],
            allVariable,
            supports.enabled && supports.type === "tree",
          ),
        };
      }),
      hiddenCount: request.hiddenCount,
      printerProfile: plate.printerProfile,
      // Lot 181 (Q21 A): for OrcaSlicer and Bambu Studio, the process of
      // the slicer to choose (no process profile is written)
      processProfile: plate.processProfile,
      filamentProfile: plate.filament ? plate.filamentProfile : null,
      presetName: hasProfiles ? preset : null,
      profileFingerprint:
        hasProfiles && plate.profileFingerprint ? plate.profileFingerprint : null,
      // Lot 181 (Q23 A): what to choose in PrusaSlicer
      printer: `${request.printer.brand} ${request.printer.model}`,
      material,
      manualSettings: plate.manual ? [...plate.manual] : [],
      filamentSlots: filamentSlotsOf(request, plate),
      warnings: plate.warnings,
    };
  },
};

export default ExportReportBuilder;
