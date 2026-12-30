/**
 * SlicyWeb
 * Filaments And Colors Of A 3MF File
 *
 * The filaments a 3MF file names, and the colors of the 3MF standard
 * (Phase 20, subject 3, ADR-050; decision 199 of Noam, Q22 A, Q23 A).
 * Pure code, no DOM (the 3MF parser runs in a Web Worker).
 *
 * - OrcaSlicer and Bambu Studio: Metadata/project_settings.config, a JSON
 *   object with filament_colour and filament_type, one entry per filament
 *   (bbs_3mf.cpp, PrintConfig.cpp);
 * - PrusaSlicer: Metadata/Slic3r_PE.config, lines "; key = value" with
 *   extruder_colour, filament_colour and filament_type, the values joined
 *   by ";" (3mf.cpp, store_print_config; the color of an extruder first,
 *   that of its filament when it has none, as PrusaSlicer shows them);
 * - the 3MF standard (3MF Core Specification, basematerials; Materials And
 *   Properties Extension, colorgroup): colors given to an object (pid,
 *   pindex) or to a triangle (pid, p1). Each different color of the file
 *   is a filament, in the order of their first use.
 *
 * Settings that cannot be read are ignored: the slots then take the
 * colors of SlicyWeb (Q23 A).
 *
 * Based on:
 * - IMPORT_EXPORT_SPEC.md (Painted Colors Of A 3MF File)
 * - DATA_SCHEMA.md (Filament Slot Schema)
 */

/** Settings of the project of OrcaSlicer and Bambu Studio */
export const ORCA_PROJECT_SETTINGS_PART = "metadata/project_settings.config";

/** Settings of the project of PrusaSlicer */
export const PRUSA_PROJECT_SETTINGS_PART = "metadata/slic3r_pe.config";

/** A filament named by the file: its color and its material, when given */
export interface FileFilament {
  /** "#RRGGBB"; null: not given */
  color: string | null;
  /** Material type written by the slicer ("PLA", "PETG"…); null: not given */
  type: string | null;
}

/** Most filaments read from a file (OrcaSlicer: 64) */
const MAX_FILE_FILAMENTS = 64;

/** Longest material type kept */
const MAX_TYPE_LENGTH = 20;

/**
 * "#RRGGBB" of a color of a slicer or of the 3MF standard ("#RRGGBB" or
 * "#RRGGBBAA", any case); null when it is not a color
 */
export function fileColor(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const match = /^#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/.exec(value.trim());

  return match ? `#${match[1].toUpperCase()}` : null;
}

function fileType(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const text = value.trim();

  return text !== "" && text.length <= MAX_TYPE_LENGTH && /^[A-Za-z0-9+\-_ ]+$/.test(text)
    ? text
    : null;
}

function filamentsOf(colors: unknown[], types: unknown[]): FileFilament[] | null {
  const count = Math.min(Math.max(colors.length, types.length), MAX_FILE_FILAMENTS);

  if (count === 0) {
    return null;
  }

  const filaments: FileFilament[] = [];

  for (let index = 0; index < count; index += 1) {
    filaments.push({ color: fileColor(colors[index]), type: fileType(types[index]) });
  }

  return filaments;
}

/** The filaments of Metadata/project_settings.config; null: none read */
export function orcaFilaments(text: string): FileFilament[] | null {
  try {
    const settings: unknown = JSON.parse(text);

    if (typeof settings !== "object" || settings === null) {
      return null;
    }

    const record = settings as Record<string, unknown>;
    const list = (key: string): unknown[] =>
      Array.isArray(record[key]) ? (record[key] as unknown[]) : [];

    return filamentsOf(list("filament_colour"), list("filament_type"));
  } catch {
    return null;
  }
}

/** The filaments of Metadata/Slic3r_PE.config; null: none read */
export function prusaFilaments(text: string): FileFilament[] | null {
  const values = new Map<string, string[]>();

  for (const line of text.split(/\r?\n/)) {
    const match = /^;\s*(extruder_colour|filament_colour|filament_type)\s*=\s*(.*)$/.exec(line);

    if (match) {
      values.set(match[1], match[2].split(";").map((value) => value.trim()));
    }
  }

  const extruder = values.get("extruder_colour") ?? [];
  const filament = values.get("filament_colour") ?? [];
  const colors = Array.from(
    { length: Math.max(extruder.length, filament.length) },
    (_value, index) => (fileColor(extruder[index]) ? extruder[index] : filament[index]),
  );

  return filamentsOf(colors, values.get("filament_type") ?? []);
}

/**
 * Colors of the 3MF standard of one model part: the colors of each
 * resource (basematerials, colorgroup) by its id, and a table of the
 * different colors of the file
 */
export class StandardColors {
  /** Colors of each resource, by id ("#RRGGBB" or null) */
  private readonly groups = new Map<string, (string | null)[]>();

  /** The resource being read (its base or color tags follow it) */
  private current: (string | null)[] | null = null;

  /**
   * Reads a tag of a model part; returns true when it was a tag of
   * colors (basematerials, base, colorgroup, color)
   */
  read(tag: string, attrs: Record<string, string> | undefined): boolean {
    switch (tag) {
      case "basematerials":
      case "colorgroup": {
        const id = attrs?.id;
        this.current = [];

        if (id) {
          this.groups.set(id, this.current);
        }

        return true;
      }

      case "base":
        this.current?.push(fileColor(attrs?.displaycolor));
        return true;

      case "color":
        this.current?.push(fileColor(attrs?.color));
        return true;

      default:
        return false;
    }
  }

  /** The color of an index of a resource; null when there is none */
  colorOf(pid: string | undefined, index: string | undefined): string | null {
    if (pid === undefined) {
      return null;
    }

    const group = this.groups.get(pid);
    const position = index === undefined ? 0 : Number(index);

    return group && Number.isInteger(position) && position >= 0
      ? (group[position] ?? null)
      : null;
  }

  get empty(): boolean {
    return this.groups.size === 0;
  }
}

/** The different colors of a file, numbered from 1 in the order of their first use */
export class ColorTable {
  private readonly numbers = new Map<string, number>();

  /** The number of a color (from 1), given at its first use */
  numberOf(color: string): number {
    let number = this.numbers.get(color);

    if (number === undefined) {
      number = this.numbers.size + 1;
      this.numbers.set(color, number);
    }

    return number;
  }

  get size(): number {
    return this.numbers.size;
  }

  /** The filaments of the colors, in the order of their number */
  filaments(): FileFilament[] {
    return [...this.numbers.keys()].map((color) => ({ color, type: null }));
  }
}
