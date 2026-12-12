/**
 * SlicyWeb
 * Application Update Schema
 *
 * The file latest.json of noam76tr/slicyweb-releases (lot 154 v5, Q5 B,
 * decision 163; DATA_SCHEMA.md 3.27.0, Latest Version File): format 1,
 * the version "X.Y.Z" (an optional pre-release part "-rc.1" is read, never
 * proposed) and the page of the release on github.com. Other fields are
 * allowed and ignored (a later format may add some).
 *
 * Based on:
 * - DATA_SCHEMA.md (Latest Version File)
 * - SECURITY_SPEC.md (Application Update Check)
 */

import { z } from "zod";

import { RELEASE_PAGE_PREFIX } from "../constants/UpdateConstants";

/** "1.2.3", "v1.2.3", "1.0.0-rc.1" */
export const VERSION_PATTERN =
  /^v?(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})(?:-([0-9A-Za-z]+(?:\.[0-9A-Za-z]+)*))?$/;

export const LatestVersionSchema = z.looseObject({
  format: z.literal(1),
  version: z.string().max(64).regex(VERSION_PATTERN),
  url: z
    .string()
    .max(300)
    .refine(
      (url) =>
        url.startsWith(RELEASE_PAGE_PREFIX) &&
        /^[A-Za-z0-9._/-]+$/.test(url.slice(RELEASE_PAGE_PREFIX.length)),
      "not a release page of slicyweb-releases",
    ),
});

export type LatestVersion = z.infer<typeof LatestVersionSchema>;
