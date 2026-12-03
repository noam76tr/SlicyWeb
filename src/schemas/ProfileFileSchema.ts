/**
 * SlicyWeb
 * Profile File Schema
 *
 * Phase 15, subject 3 (lot 131, ADR-043; decision 142 of Noam, Q3, Q4 and
 * Q13 A): the header of a profile file (.wyprofiles). Each profile of the
 * list is checked on its own (Profile File Reading), so that one profile
 * refused does not refuse the others.
 *
 * Based on:
 * - DATA_SCHEMA.md 3.24.0 (Profile File Schema)
 */

import { z } from "zod";

import {
  MAX_PROFILES_PER_FILE,
  PROFILE_FILE_FORMAT,
} from "../constants/ProfileFileConstants";

/** Version of the format: major.minor.patch */
export const ProfileFileVersionSchema = z
  .string()
  .regex(/^\d{1,4}\.\d{1,4}\.\d{1,4}$/, "Version major.minor.patch");

/**
 * Id of a profile of a file: it becomes the name of a file of the user
 * data folder, so only letters, digits, "_" and "-" (SECURITY_SPEC.md,
 * Profile Files Chosen By The User)
 */
export const ProfileFileIdSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{1,100}$/, "Only letters, digits, _ and -");

export const ProfileFileHeaderSchema = z
  .object({
    format: z.literal(PROFILE_FILE_FORMAT),
    formatVersion: ProfileFileVersionSchema,
    applicationVersion: z.string().trim().min(1).max(50),
    createdAt: z.string().datetime(),
    profiles: z.array(z.unknown()).max(MAX_PROFILES_PER_FILE),
  })
  .strict();

export type ProfileFileHeader = z.infer<typeof ProfileFileHeaderSchema>;
