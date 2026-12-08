/** Helpers for reading loosely shaped Laravel responses. */

/** Laravel booleans arrive as true/false or 1/0. */
export const toBool = (value: unknown, fallback: boolean) =>
  value === undefined || value === null ? fallback : [true, 1, "1", "true"].includes(value as never);

export const toNumber = (value: unknown) => (Number.isFinite(Number(value)) ? Number(value) : 0);

/** A trimmed string, or "" for null, numbers become strings. */
export const toText = (value: unknown) =>
  typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "";

/**
 * Some routes send dates as Laravel's bare "2026-12-08 14:05:19", which is UTC
 * but carries no marker, so the browser would read it as local time (and older
 * Safari not at all). That form becomes ISO with a Z; anything else passes
 * through untouched. Seen on /automation-connections, 2026-12-08.
 */
export function toUtcIso(value: unknown): string {
  const text = toText(value);
  return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(text) ? `${text.replace(" ", "T")}Z` : text;
}

/** A number when the value is numeric, otherwise null (for "no data" vs 0). */
export const toMaybeNumber = (value: unknown) =>
  value === null || value === undefined || value === "" || !Number.isFinite(Number(value)) ? null : Number(value);

/**
 * The first non-empty value among candidate keys, for rows whose field names
 * aren't settled yet (the runtime routes in SETUP.md ship no sample payloads).
 */
export function pickField(row: unknown, keys: string[]): unknown {
  const record = (row ?? {}) as Record<string, unknown>;
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
}

/** The first array found among the usual envelope keys. */
export function pickList<T>(data: unknown, key: string): T[] {
  const d = data as Record<string, unknown> | undefined;
  const nested = d?.data as Record<string, unknown> | undefined;
  const found = [d?.[key], nested?.[key], nested?.data, d?.data, data].find(Array.isArray);
  return (found as T[] | undefined) ?? [];
}

/** The single row out of a create/read/update response. */
export function pickOne<T>(data: unknown, key: string): T {
  const d = data as Record<string, unknown> | undefined;
  return (d?.[key] ?? d?.data ?? d ?? {}) as T;
}
