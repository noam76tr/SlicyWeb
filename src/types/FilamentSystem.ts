/**
 * SlicyWeb
 * Filament System Type Definition
 *
 * The number of filaments a printer can use in one print (Phase 20,
 * subject 1, ADR-050; decision 199 of Noam, Q3 A, Q10 A, Q11 A): one
 * file per printer in the folder filament-systems/ of the SlicyWeb
 * profile repository (data/filament-systems/), never in the printer
 * profile (Q4 A: SlicyWeb 1.0 to 1.2 read the printer profiles with a
 * strict schema).
 *
 * A value is null when the manufacturer does not publish it, never
 * guessed (DATA_SCHEMA.md, Filament System Schema).
 *
 * Based on:
 * - DATA_SCHEMA.md (Filament System Schema)
 * - DECISIONS.md (ADR-050)
 * - FilamentSystemSchema.ts
 */

export interface FilamentSystem {
  /** Id of the printer (the id of its printer profile) */
  printerId: string;

  /**
   * Name of the system of the manufacturer ("AMS", "CFS", "QIDI Box"…);
   * null for a printer with several toolheads and no accessory (Q10 A)
   */
  name: string | null;

  /**
   * Most filaments of one print, with the accessories of the
   * manufacturer at their maximum; null when not published
   */
  maxFilaments: number | null;

  /** True when the accessory is bought separately (or in a Combo) */
  requiresAccessory: boolean;

  /**
   * Most filaments of one print without the accessory (Bambu Lab H2C:
   * 7, Q11 A); null when not published
   */
  maxFilamentsWithoutAccessory: number | null;
}
