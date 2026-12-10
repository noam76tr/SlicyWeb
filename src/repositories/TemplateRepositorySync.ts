/**
 * SlicyWeb
 * Template Repository Sync
 *
 * RepositorySync of the mapping files of the slicers (lot 148; ADR-046,
 * Q11 A, question of Noam, decision 151): the folder templates/ of the
 * SlicyWeb profile repository noam76tr/slicyweb-profiles, read with
 * ProfileRepositorySync with the rules of the profiles:
 * templates/index.json on main (type template-index) and its signature
 * templates/index.json.sig, then each mapping file
 * (templates/<family>_family/mapping.json, as in data/templates/) at the
 * tag of the index, checked with its SHA-256, then validated
 * (DownloadedMappingSchema: the family of the file is the one of its id;
 * a file of the format of this version must be valid with the full
 * schema of its family; a file of another format is kept but not read).
 *
 * All or nothing, as the profiles. The files are kept in the cache
 * cache/templates/ and used from the next export (SlicerExportManager).
 *
 * No dependency on Electron or Node.js (KI-024, option B).
 *
 * Based on:
 * - DECISIONS.md (ADR-046, Q11)
 * - DATA_SCHEMA.md (Profile Repository Index Schema, Slicer Mapping
 *   Schema)
 * - SLICER_EXPORT_SPEC.md (Template And Mapping Data)
 * - SECURITY_SPEC.md (Mapping File Download)
 */

import { TemplateIndexSchema } from "../schemas/ProfileRepositorySchema";
import {
  DownloadedMappingSchema,
  type DownloadedMapping,
} from "../schemas/SlicerMappingSchema";

import {
  ProfileRepositorySync,
  type ProfileRepositorySyncOptions,
} from "./ProfileRepositorySync";

export class TemplateRepositorySync extends ProfileRepositorySync<DownloadedMapping> {
  public constructor(options: ProfileRepositorySyncOptions = {}) {
    super(
      {
        folder: "templates/",
        indexSchema: TemplateIndexSchema,
        fileSchema: DownloadedMappingSchema,
        accepts: (mapping, entry) => entry.id === `${mapping.family}_family`,
        describe: "mapping file",
      },
      options,
    );
  }
}
