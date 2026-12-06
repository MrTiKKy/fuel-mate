/**
 * Helpers for dump-based cloud prune (ADR 0002).
 * Pure functions — unit-tested without Neon.
 */

/** IDs present in cloud but absent from the local keep set (candidates to delete). */
export function idsMissingFromKeep(
  existingIds: string[],
  keepIds: string[],
): string[] {
  const keep = new Set(keepIds.filter(Boolean));
  return existingIds.filter((id) => Boolean(id) && !keep.has(id));
}

export function collectKeepIds(payload: {
  cars: Array<Record<string, unknown>>;
  fuelEntries: Array<Record<string, unknown>>;
  serviceRecords: Array<Record<string, unknown>>;
  documents: Array<Record<string, unknown>>;
  documentFiles: Array<{ id: string }>;
  savedCalculations: Array<Record<string, unknown>>;
}): {
  cars: string[];
  fuelEntries: string[];
  serviceRecords: string[];
  documents: string[];
  documentFiles: string[];
  savedCalculations: string[];
} {
  const idOf = (row: Record<string, unknown>) =>
    typeof row.id === "string" && row.id ? row.id : "";

  return {
    cars: payload.cars.map(idOf).filter(Boolean),
    fuelEntries: payload.fuelEntries.map(idOf).filter(Boolean),
    serviceRecords: payload.serviceRecords.map(idOf).filter(Boolean),
    documents: payload.documents.map(idOf).filter(Boolean),
    documentFiles: payload.documentFiles.map((f) => f.id).filter(Boolean),
    savedCalculations: payload.savedCalculations.map(idOf).filter(Boolean),
  };
}

export function shouldPruneMissing(pruneMissing: boolean | undefined): boolean {
  return pruneMissing === true;
}
