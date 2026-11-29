/**
 * SlicyWeb
 * Export Error
 *
 * An error of the export to the target slicer (ERROR_CODES_SPEC.md 2.10.0,
 * Export Errors): its code and the values of its message. An error stops
 * the export before any file is written (EXP_006: no file left half
 * written).
 *
 * Based on:
 * - ERROR_CODES_SPEC.md 2.10.0
 * - SLICER_EXPORT_SPEC.md 2.1.0
 */

export type ExportErrorCode = "EXP_001" | "EXP_005" | "EXP_006";

export class ExportError extends Error {
  public constructor(
    public readonly code: ExportErrorCode,
    message: string,
    public readonly params: Record<string, string> = {},
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = "ExportError";
  }
}

/** An error of the export, or EXP_006 for any other error */
export function asExportError(error: unknown): ExportError {
  if (error instanceof ExportError) {
    return error;
  }

  return new ExportError(
    "EXP_006",
    error instanceof Error ? error.message : "Unknown error",
    {},
    { cause: error },
  );
}
