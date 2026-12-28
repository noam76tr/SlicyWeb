/**
 * SlicyWeb
 * Filament System Repository Sync
 *
 * RepositorySync of the filament systems of the printers (Phase 20,
 * subject 1, ADR-050; decision 199 of Noam, Q4 A): the folder
 * filament-systems/ of the SlicyWeb profile repository
 * noam76tr/slicyweb-profiles, read with ProfileRepositorySync with the
 * rules of the profiles: filament-systems/index.json on main (type
 * filament-system-index) and its signature filament-systems/index.json.sig,
 * then each file (filament-systems/<printer id>.json) at the tag of the
 * index, checked with its SHA-256, then validated
 * (FilamentSystemFileSchema, source Official, id of the index).
 *
 * All or nothing, as the profiles. The files are kept in the cache
 * cache/filament-systems/. SlicyWeb 1.0 to 1.2 do not know this folder
 * and never read it.
 *
 * No dependency on Electron or Node.js (KI-024, option B).
 *
 * Based on:
 * - DECISIONS.md (ADR-050)
 * - DATA_SCHEMA.md (Profile Repository Index Schema, Filament System
 *   Schema)
 * - SECURITY_SPEC.md (Printer Profile Download)
 */

import {
  FilamentSystemFileSchema,
  type FilamentSystemFile,
} from "../schemas/FilamentSystemSchema";
import { FilamentSystemIndexSchema } from "../schemas/ProfileRepositorySchema";

import {
  ProfileRepositorySync,
  type ProfileRepositorySyncOptions,
} from "./ProfileRepositorySync";

export class FilamentSystemRepositorySync extends ProfileRepositorySync<FilamentSystemFile> {
  public constructor(options: ProfileRepositorySyncOptions = {}) {
    super(
      {
        folder: "filament-systems/",
        indexSchema: FilamentSystemIndexSchema,
        fileSchema: FilamentSystemFileSchema,
        describe: "filament system",
      },
      options,
    );
  }
}
