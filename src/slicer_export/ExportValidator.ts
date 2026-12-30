/**
 * SlicyWeb
 * Export Validator
 *
 * The Validation Rules of SLICER_EXPORT_SPEC.md 2.2.0, checked again at
 * every export, before any file is written:
 * 1. the target slicer is exported by this version (EXP_001);
 * 2. the mapping file is valid (EXP_005; SlicerExportManager);
 * 3. every visible object has a recommendation up to date, for the
 *    printer, the material and the filament selected (EXP_003);
 * 4. every exported value is inside the limits of the printer and inside
 *    the ranges of the Recommended Profile Schema (EXP_004);
 * 5. every visible object is inside the build volume (EXP_013, the test
 *    of the Plate Check, SCN_001; lot 115 Q20 A);
 * 6. no two visible objects touch: their boxes seen from above do not
 *    overlap (EXP_014, the boxes of Arrange; lot 115 Q21 A).
 *
 * A critical warning of a recommendation (as TEMPERATURE_UNSUPPORTED)
 * does not stop the export (lot 115 Q22 A): the window shows it in red.
 *
 * Without Electron (KI-024 B).
 *
 * Based on:
 * - SLICER_EXPORT_SPEC.md 2.2.0 (Validation Rules)
 * - ERROR_CODES_SPEC.md 2.10.0 (Export Errors)
 * - DATA_SCHEMA.md 3.19.0
 */

import { EXPORTED_SLICERS } from "../constants/SlicerExportConstants";
import { worldBounds, type Bounds } from "../scene/ObjectTransform";
import { isOutsideBuildVolume } from "../scene/PlateLayout";
import type { ExportIssue, ExportRequest } from "../types/SlicerExport";

/** Overlap smaller than this is a contact, not an overlap (mm) */
const TOLERANCE_MM = 0.001;

/** Largest number of pairs of objects named by EXP_014 */
const MAX_TOUCHING_PAIRS = 10;

function error(
  code: ExportIssue["code"],
  key: string,
  params: Record<string, string> = {},
): ExportIssue {
  return { code, severity: "error", key, params };
}

/** The boxes of two objects seen from above overlap */
export function boxesOverlapFromAbove(a: Bounds, b: Bounds): boolean {
  return (
    a.min.x < b.max.x - TOLERANCE_MM &&
    b.min.x < a.max.x - TOLERANCE_MM &&
    a.min.y < b.max.y - TOLERANCE_MM &&
    b.min.y < a.max.y - TOLERANCE_MM
  );
}

function text(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

export class ExportValidator {
  /** The errors that stop the export (empty: the export may go on) */
  public validate(request: ExportRequest): ExportIssue[] {
    if (!EXPORTED_SLICERS.includes(request.slicer)) {
      return [error("EXP_001", "export.issue.unsupported")];
    }

    const issues: ExportIssue[] = [];

    for (const object of request.objects) {
      issues.push(...this.checkRecommendation(request, object));
    }

    if (issues.length > 0) {
      return issues;
    }

    for (const object of request.objects) {
      issues.push(...this.checkLimits(request, object));
    }

    issues.push(...this.checkScene(request));
    issues.push(...this.checkSlots(request));

    return issues;
  }

  /**
   * Lot 190 (Q16 A): every slot of the filaments has a material (EXP_020);
   * slot 1 is the material of the request
   */
  private checkSlots(request: ExportRequest): ExportIssue[] {
    return (request.filamentSlots ?? []).flatMap((slot, index) =>
      index > 0 && !slot.material
        ? [error("EXP_020", "export.issue.slotMaterial", { number: String(index + 1) })]
        : [],
    );
  }

  /** Rule 3: a recommendation up to date for the selection (EXP_003) */
  private checkRecommendation(
    request: ExportRequest,
    object: ExportRequest["objects"][number],
  ): ExportIssue[] {
    const recommendation = object.recommendation;

    if (
      !recommendation ||
      recommendation.status !== "generated" ||
      recommendation.objectId !== object.objectId ||
      recommendation.printerId !== request.printer.id ||
      recommendation.materialId !== request.material.id ||
      recommendation.filamentId !== (request.filament?.id ?? null)
    ) {
      return [
        error("EXP_003", "export.issue.recommendation", {
          object: object.name,
        }),
      ];
    }

    return [];
  }

  /** Rule 4: the limits of the printer and the ranges of the schema */
  private checkLimits(
    request: ExportRequest,
    object: ExportRequest["objects"][number],
  ): ExportIssue[] {
    const profile = object.recommendation!.recommendedProfile;
    const { motion, thermal } = request.printer;
    const issues: ExportIssue[] = [];

    const check = (
      setting: string,
      value: number,
      min: number,
      max: number | null,
    ): void => {
      if (
        !Number.isFinite(value) ||
        value < min ||
        (max !== null && value > max)
      ) {
        issues.push(
          error("EXP_004", "export.issue.limit", {
            object: object.name,
            setting,
            value: Number.isFinite(value) ? text(value) : "",
            limit: max === null ? text(min) : `${text(min)} – ${text(max)}`,
          }),
        );
      }
    };

    // The nozzle of the printer limits the layer height
    check(
      "layerHeight",
      profile.quality.layerHeight,
      0.01,
      request.printer.defaultNozzle > 0 ? request.printer.defaultNozzle : null,
    );
    check("wallCount", profile.quality.wallCount, 0, null);
    check("topLayers", profile.quality.topLayers, 0, null);
    check("bottomLayers", profile.quality.bottomLayers, 0, null);
    check("infillDensity", profile.infillDensity, 0, 100);
    // The print speed is exported to Cura only (lot 118)
    if (request.slicer === "cura") {
      check("printSpeed", profile.speed.print, 1, motion.maxPrintSpeed);
    }

    check("outerWallSpeed", profile.speed.outerWall, 1, motion.maxPrintSpeed);
    check("innerWallSpeed", profile.speed.innerWall, 1, motion.maxPrintSpeed);
    check("infillSpeed", profile.speed.infill, 1, motion.maxPrintSpeed);
    check("travelSpeed", profile.speed.travel, 1, motion.maxTravelSpeed);
    check("nozzleTemperature", profile.temperature.nozzle, 0, thermal.maxNozzleTemp);
    check("bedTemperature", profile.temperature.bed, 0, thermal.maxBedTemp);
    check("fanSpeed", profile.cooling.fanSpeed, 0, 100);
    check("minimumLayerTime", profile.cooling.minimumLayerTime, 0, null);
    check("retractionDistance", profile.retraction.distance, 0, null);
    check("retractionSpeed", profile.retraction.speed, 0, null);

    return issues;
  }

  /** Rules 5 and 6: build volume (EXP_013), objects touching (EXP_014) */
  private checkScene(request: ExportRequest): ExportIssue[] {
    const issues: ExportIssue[] = [];
    const boxes = request.objects.map((object) => ({
      name: object.name,
      bounds: worldBounds(object.transform, object.positions),
    }));

    for (const box of boxes) {
      if (
        !Number.isFinite(box.bounds.min.x) ||
        isOutsideBuildVolume(box.bounds, request.printer.buildVolume)
      ) {
        issues.push(
          error("EXP_013", "export.issue.outside", { object: box.name }),
        );
      }
    }

    let pairs = 0;

    for (let i = 0; i < boxes.length && pairs < MAX_TOUCHING_PAIRS; i += 1) {
      for (let j = i + 1; j < boxes.length && pairs < MAX_TOUCHING_PAIRS; j += 1) {
        if (boxesOverlapFromAbove(boxes[i].bounds, boxes[j].bounds)) {
          pairs += 1;
          issues.push(
            error("EXP_014", "export.issue.touching", {
              first: boxes[i].name,
              second: boxes[j].name,
            }),
          );
        }
      }
    }

    return issues;
  }
}

export default ExportValidator;
