/**
 * SlicyWeb
 * Filament System Service
 *
 * The filament systems of the printers in the main process (Phase 20,
 * subject 1, ADR-050; decision 199 of Noam): loadProfiles() reads the
 * files of one folder (the cache of the SlicyWeb profile repository,
 * cache/filament-systems/profiles/, or the copy of the application,
 * data/filament-systems/), validates each file (FilamentSystemFileSchema,
 * source Official), and keeps one system per printer. A refused file is
 * reported with SCH_001 (ERROR_CODES_SPEC.md) without stopping the
 * others; the printer of a refused file prints one filament at a time.
 * printer:getAll serves them (filamentSystems).
 *
 * The printers of the user (Local Custom) have no file: their number of
 * filaments is the number of their toolheads (FilamentCapacity).
 *
 * Based on:
 * - DECISIONS.md (ADR-050)
 * - DATA_SCHEMA.md (Filament System Schema)
 * - ERROR_CODES_SPEC.md (SCH_001)
 */

import { FilamentSystemFileSchema } from "../schemas/FilamentSystemSchema";
import { PrinterProfileStorage } from "../storage/PrinterProfileStorage";
import type { FilamentSystem } from "../types/FilamentSystem";

/** A refused file, named by its file name only */
export interface RejectedFilamentSystem {
  fileName: string;
  code: "SCH_001";
  reason: string;
}

export interface FilamentSystemLoadResult {
  loaded: number;
  rejected: RejectedFilamentSystem[];
}

export class FilamentSystemService {
  private systems = new Map<string, FilamentSystem>();

  public constructor(private readonly storage = new PrinterProfileStorage()) {}

  /** Replaces the systems with the valid Official files of the folder */
  public loadProfiles(folder: string): FilamentSystemLoadResult {
    const systems = new Map<string, FilamentSystem>();
    const rejected: RejectedFilamentSystem[] = [];
    const content = this.storage.readFolder(folder);

    for (const { fileName, reason } of content.errors) {
      rejected.push({ fileName, code: "SCH_001", reason });
    }

    for (const file of content.files) {
      const result = FilamentSystemFileSchema.safeParse(file.content);

      if (!result.success) {
        const issue = result.error.issues[0];
        rejected.push({
          fileName: file.fileName,
          code: "SCH_001",
          reason: `${issue?.path.join(".") || "file"}: ${issue?.message ?? "invalid"}`,
        });
        continue;
      }

      if (result.data.source !== "Official") {
        rejected.push({
          fileName: file.fileName,
          code: "SCH_001",
          reason: `source: ${result.data.source} is not Official`,
        });
        continue;
      }

      systems.set(result.data.data.printerId, result.data.data);
    }

    this.systems = systems;
    return { loaded: systems.size, rejected };
  }

  /** The systems, sorted by printer id */
  public getFilamentSystems(): FilamentSystem[] {
    return [...this.systems.values()].sort((a, b) =>
      a.printerId.localeCompare(b.printerId),
    );
  }
}
