/**
 * SlicyWeb
 * Application Update Schema
 *
 * The answer of GitHub for the latest release of noam76tr/slicyweb-releases
 * (lot 154, ADR-046 Q22 A; decision 160, Q5 A; DATA_SCHEMA.md 3.27.0,
 * Latest Release Schema): only the fields read by SlicyWeb are checked,
 * the others are ignored. The version is a tag "vX.Y.Z" or "X.Y.Z", with
 * an optional pre-release part ("-rc.1"); the page is a release page of
 * slicyweb-releases on github.com.
 *
 * Based on:
 * - DATA_SCHEMA.md (Latest Release Schema)
 * - SECURITY_SPEC.md (Application Update Check)
 */

import { z } from "zod";

import { RELEASE_PAGE_PREFIX } from "../constants/UpdateConstants";

/** "1.2.3", "v1.2.3", "1.0.0-rc.1" */
export const VERSION_PATTERN =
  /^v?(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})(?:-([0-9A-Za-z]+(?:\.[0-9A-Za-z]+)*))?$/;

export const LatestReleaseSchema = z.looseObject({
  tag_name: z.string().max(64).regex(VERSION_PATTERN),
  html_url: z
    .string()
    .max(300)
    .refine(
      (url) =>
        url.startsWith(RELEASE_PAGE_PREFIX) &&
        /^[A-Za-z0-9._/-]+$/.test(url.slice(RELEASE_PAGE_PREFIX.length)),
      "not a release page of slicyweb-releases",
    ),
  draft: z.boolean(),
  prerelease: z.boolean(),
});

export type LatestRelease = z.infer<typeof LatestReleaseSchema>;
