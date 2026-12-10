import { toBool, toNumber, toText } from "@/lib/api/pick";
import { asRow } from "@/lib/autopilot/normalize";
import type { EmployeeRole, EmployeeSchedule } from "@/types/employee";

/** Role rows as seen 2026-12-08. */
const texts = (value: unknown) => (Array.isArray(value) ? value.map(toText).filter(Boolean) : []);

export function toSchedule(raw: unknown): EmployeeSchedule {
  const row = asRow(raw);
  const days = Array.isArray(row.days) ? row.days.map(Number).filter((day) => day >= 1 && day <= 7) : [];
  return { days: [...new Set(days)].sort((a, b) => a - b), hour: toNumber(row.hour), minute: toNumber(row.minute) };
}

export function toRole(raw: unknown): EmployeeRole {
  const row = asRow(raw);
  return {
    role: toText(row.role),
    label: toText(row.label),
    defaultName: toText(row.default_name),
    group: toText(row.group) || "Other",
    about: toText(row.about),
    outcomes: texts(row.outcomes).slice(0, 3),
    needs: texts(row.needs),
    missing: texts(row.missing),
    defaultSchedule: toSchedule(row.default_schedule),
    needsDuties: toBool(row.needs_duties, false),
  };
}

/** The `missing[]` a refused hire carries (422 `{message, missing}`). */
export const missingOf = (body: unknown) => texts(asRow(body).missing);
