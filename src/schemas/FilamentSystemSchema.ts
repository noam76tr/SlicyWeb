/**
 * SlicyWeb
 * Filament System Schema
 *
 * Runtime validation of the filament systems of the printers (Phase 20,
 * subject 1, ADR-050; decision 199 of Noam, Q3 A to Q11 A):
 * - FilamentSystemSchema: the number of filaments a printer can use in
 *   one print (DATA_SCHEMA.md, Filament System Schema), strict;
 * - FilamentSystemFileSchema: a file of data/filament-systems/ and of the
 *   folder filament-systems/ of the SlicyWeb profile repository, in the
 *   Repository Data Schema envelope (type "filament-system"); the id of
 *   the file is the id of its printer.
 *
 * The filament systems are never written in the printer profiles
 * (Q4 A, precision of Noam): SlicyWeb 1.0 to 1.2 read the printer
 * profiles with a strict schema and would refuse the whole update
 * (SYNC_004).
 *
 * Based on:
 * - DATA_SCHEMA.md (Filament System Schema, Repository Data Schema)
 * - DECISIONS.md (ADR-050)
 */

import { z } from "zod";

import { ProfileIdSchema, ProfileSourceSchema } from "./MaterialSchema";

/** A number of filaments: a whole number, 1 or more, or null */
const FilamentCountSchema = z.number().int().positive().max(64).nullable();

export const FilamentSystemSchema = z
  .object({
    printerId: ProfileIdSchema,
    name: z.string().trim().min(1).nullable(),
    maxFilaments: FilamentCountSchema,
    requiresAccessory: z.boolean(),
    maxFilamentsWithoutAccessory: FilamentCountSchema,
  })
  .strict()
  .refine(
    (system) =>
      system.maxFilaments === null ||
      system.maxFilamentsWithoutAccessory === null ||
      system.maxFilamentsWithoutAccessory <= system.maxFilaments,
    {
      message: "More filaments without the accessory than with it",
      path: ["maxFilamentsWithoutAccessory"],
    },
  );

export type FilamentSystemSchemaType = z.infer<typeof FilamentSystemSchema>;

/** A filament system file (Repository Data Schema envelope) */
export const FilamentSystemFileSchema = z
  .object({
    id: ProfileIdSchema,
    type: z.literal("filament-system"),
    version: z.string().trim().min(1),
    source: ProfileSourceSchema,
    data: FilamentSystemSchema,
    validated: z.boolean(),
  })
  .strict()
  .refine((file) => file.id === file.data.printerId, {
    message: "The id of the file is not the id of its printer",
    path: ["id"],
  });

export type FilamentSystemFile = z.infer<typeof FilamentSystemFileSchema>;
