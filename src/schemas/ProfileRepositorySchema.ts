/**
 * SlicyWeb
 * Profile Repository Schema
 *
 * Runtime validation schemas of the SlicyWeb profile repository
 * noam76tr/slicyweb-profiles (ADR-032, D5) and of its local cache.
 *
 * ProfileIndexSchema: index.json of the repository (DATA_SCHEMA.md,
 * Profile Repository Index Schema):
 * - type "printer-index" (index.json at the root of the repository),
 *   "material-index" (materials/index.json) or "filament-index"
 *   (filaments/index.json; ADR-033, D7; Phase 8 lot 72), version of the
 *   index format. ProfileIndexSchema accepts the printer index;
 *   MaterialIndexSchema and FilamentIndexSchema the two others;
 * - tag: the Git tag where the profile files are read, "vX.Y.Z"
 *   (compareTags: the most recent list of profiles is used);
 * - profiles: one entry per profile file, with its file name, the id of
 *   its printer and the SHA-256 of the file (64 lowercase hexadecimal
 *   characters).
 * A file name has only letters, digits, "_" and "-", and ends with
 * .json (never a folder, never ".."); index.json is not a profile.
 * File names and ids are unique.
 *
 * TemplateIndexSchema: templates/index.json (lot 148, ADR-046 Q11 A): the
 * mapping files of the slicers, one per family; a file is
 * "<family>_family/mapping.json", as in data/templates/, and its id is
 * "<family>_family".
 *
 * FilamentSystemIndexSchema: filament-systems/index.json (Phase 20, subject
 * 1, ADR-050; decision 199 of Noam, Q4 A): the number of filaments of the
 * printers, one file per printer ("<printer id>.json"). A folder of its
 * own, never a line of the index of the printers: SlicyWeb 1.0 to 1.2
 * read every line of that index as a printer profile.
 *
 * IndexSignatureSchema: index.json.sig next to each index.json (lot 148,
 * ADR-046 Q8 to Q10; DATA_SCHEMA.md, Profile Repository Index Signature
 * Schema): the Ed25519 signature of the exact bytes of index.json.
 *
 * CacheFileSchema: cache.json of the cache, { "cache": CacheMetadata }
 * (DATA_SCHEMA.md, Cache Schema). RepositorySyncResultSchema: the last
 * check (DATA_SCHEMA.md, RepositorySync Result Schema).
 *
 * Based on:
 * - DATA_SCHEMA.md (Profile Repository Index Schema, Cache Schema,
 *   RepositorySync Result Schema)
 * - DECISIONS.md (ADR-032, D5; ADR-033, D7)
 * - SECURITY_SPEC.md (Printer Profile Download)
 */

import { z } from "zod";

/** Name of the SlicyWeb profile repository (source of the cache) */
export const PROFILE_REPOSITORY_NAME = "noam76tr/slicyweb-profiles";

/** Most profiles accepted in one index */
export const MAX_INDEX_PROFILES = 500;

/** Most bytes of one download: index.json and all the profiles */
export const MAX_DOWNLOAD_SIZE = 20 * 1024 * 1024;

const FILE_NAME = /^[A-Za-z0-9_-]+\.json$/;

/** Tag of a version of the profiles: "v" and three numbers, as v1.0.0 */
const TAG = /^v(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/;

/**
 * Order of two tags of profiles (vX.Y.Z): negative when a is older than
 * b, 0 when they are the same version, positive when a is more recent.
 * A tag that is not vX.Y.Z is older than any valid tag.
 */
export function compareTags(a: string, b: string): number {
  const numbers = (tag: string) => TAG.exec(tag)?.slice(1).map(Number) ?? null;
  const left = numbers(a);
  const right = numbers(b);

  if (!left || !right) {
    return (left ? 1 : 0) - (right ? 1 : 0);
  }

  for (let part = 0; part < 3; part++) {
    const difference = (left[part] ?? 0) - (right[part] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}

export type ProfileIndexEntry = z.infer<typeof ProfileIndexEntrySchema>;

export const ProfileIndexEntrySchema = z
  .object({
    file: z
      .string()
      .regex(FILE_NAME)
      .refine((file) => file !== "index.json", "index.json is not a profile"),
    id: z.string().trim().min(1),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
  })
  .strict();

/** Name of a mapping file in templates/: "<family>_family/mapping.json" */
export const TEMPLATE_FILE_NAME = /^[a-z0-9]+_family\/mapping\.json$/;

/** An entry of templates/index.json (lot 148) */
export const TemplateIndexEntrySchema = z
  .object({
    file: z.string().regex(TEMPLATE_FILE_NAME),
    id: z.string().regex(/^[a-z0-9]+_family$/),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
  })
  .strict()
  .refine((entry) => entry.file === `${entry.id}/mapping.json`, {
    message: "The file must be <id>/mapping.json",
    path: ["file"],
  });

/** Type of an index.json of the repository, one per list of profiles */
export type ProfileIndexType =
  | "printer-index"
  | "material-index"
  | "filament-index"
  | "template-index"
  | "filament-system-index";

/** Schema of an index.json of the given type */
export function createProfileIndexSchema<T extends ProfileIndexType>(
  type: T,
  entrySchema: z.ZodType<ProfileIndexEntry, unknown> = ProfileIndexEntrySchema,
) {
  return z
    .object({
      type: z.literal(type),
      version: z.string().trim().min(1),
      tag: z.string().regex(TAG, "The tag must be vX.Y.Z"),
      profiles: z.array(entrySchema).min(1).max(MAX_INDEX_PROFILES),
    })
    .strict()
    .refine(
      (index) =>
        new Set(index.profiles.map(({ file }) => file.toLowerCase())).size ===
        index.profiles.length,
      { message: "A file is listed twice", path: ["profiles"] },
    )
    .refine(
      (index) =>
        new Set(index.profiles.map(({ id }) => id)).size ===
        index.profiles.length,
      { message: "An id is listed twice", path: ["profiles"] },
    );
}

/** index.json of the printers (root of the repository) */
export const ProfileIndexSchema = createProfileIndexSchema("printer-index");

/** materials/index.json (ADR-033, D7) */
export const MaterialIndexSchema = createProfileIndexSchema("material-index");

/** filaments/index.json (ADR-033, D7) */
export const FilamentIndexSchema = createProfileIndexSchema("filament-index");

/** templates/index.json: the mapping files of the slicers (lot 148) */
export const TemplateIndexSchema = createProfileIndexSchema(
  "template-index",
  TemplateIndexEntrySchema,
);

/** filament-systems/index.json: the filament systems (ADR-050) */
export const FilamentSystemIndexSchema = createProfileIndexSchema(
  "filament-system-index",
);

/** Most bytes of an index.json.sig */
export const MAX_SIGNATURE_FILE_SIZE = 1024;

/**
 * index.json.sig (lot 148; DATA_SCHEMA.md, Profile Repository Index
 * Signature Schema): format 1, algorithm Ed25519, the 64 bytes of the
 * signature of the exact bytes of index.json in base64 (88 characters).
 */
export const IndexSignatureSchema = z
  .object({
    format: z.literal(1),
    algorithm: z.literal("Ed25519"),
    signature: z.string().regex(/^[A-Za-z0-9+/]{86}==$/),
  })
  .strict();

export type IndexSignature = z.infer<typeof IndexSignatureSchema>;

/** An index.json of any type */
export interface ProfileIndex {
  type: ProfileIndexType;
  version: string;
  tag: string;
  profiles: ProfileIndexEntry[];
}

/** A schema that reads an index.json */
export type ProfileIndexParser = z.ZodType<ProfileIndex, unknown>;

/** Cache Schema (DATA_SCHEMA.md): metadata of the cached profiles */
export const CacheMetadataSchema = z
  .object({
    createdAt: z.string().datetime(),
    expiresAt: z.string().datetime(),
    source: z.literal(PROFILE_REPOSITORY_NAME),
    version: z.string(),
    checksum: z.string().regex(/^[0-9a-f]{64}$/),
  })
  .strict();

export type CacheMetadata = z.infer<typeof CacheMetadataSchema>;

/** cache.json: the Cache Schema object, as in DATA_SCHEMA.md */
export const CacheFileSchema = z
  .object({ cache: CacheMetadataSchema })
  .strict();

/** RepositorySync Result Schema (DATA_SCHEMA.md) */
export const RepositorySyncResultSchema = z
  .object({
    success: z.boolean(),
    source: z.string(),
    repository: z.string(),
    version: z.string(),
    data: z.record(z.string(), z.unknown()),
    errors: z.array(z.string()),
    synchronizedAt: z.string().datetime(),
  })
  .strict();

export type RepositorySyncResult = z.infer<typeof RepositorySyncResultSchema>;
