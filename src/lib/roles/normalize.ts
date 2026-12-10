import { toBool, toNumber, toText } from "@/lib/api/pick";
import type { RoleSchedule, WorkbenchRole } from "@/types/workbenchRole";

/** Role rows as seen live 2026-12-10 (`GET /workbench/roles`). */
type Row = Record<string, unknown>;

export const asRow = (value: unknown): Row => (value && typeof value === "object" && !Array.isArray(value) ? (value as Row) : {});
const texts = (value: unknown) => (Array.isArray(value) ? value.map(toText).filter(Boolean) : []);

export function toSchedule(raw: unknown): RoleSchedule {
  const row = asRow(raw);
  const days = Array.isArray(row.days) ? row.days.map(Number).filter((day) => day >= 1 && day <= 7) : [];
  return { days: [...new Set(days)].sort((a, b) => a - b), hour: toNumber(row.hour), minute: toNumber(row.minute) };
}

export function toRole(raw: unknown): WorkbenchRole {
  const row = asRow(raw);
  const missing = texts(row.missing);
  return {
    role: toText(row.role),
    label: toText(row.label),
    defaultName: toText(row.default_name),
    category: toText(row.category) || "Custom",
    about: toText(row.about),
    outcomes: texts(row.outcomes).slice(0, 3),
    needs: texts(row.needs),
    missing,
    // A role still missing something is never "ready", whatever the flag says.
    ready: missing.length ? "partly" : toText(row.ready) || "ready",
    defaultSchedule: toSchedule(row.default_schedule),
    needsDuties: toBool(row.needs_duties, false),
  };
}

/** The `missing[]` a refused start carries (422 `{message, missing}`). */
export const missingOf = (body: unknown) => texts(asRow(body).missing);
