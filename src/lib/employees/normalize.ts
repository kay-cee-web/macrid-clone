import { toBool, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import { asRow } from "@/lib/autopilot/normalize";
import type { Employee, EmployeeRole, EmployeeSchedule, Shift, ShiftResult } from "@/types/employee";

/** Role rows as seen 2026-12-08; employee and shift rows per the handoff. Dates go through `toUtcIso`. */
type Row = Record<string, unknown>;

const id = (value: unknown) => (value === null || value === undefined ? "" : toText(value));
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

export function toEmployee(raw: unknown): Employee {
  const row = asRow(raw);
  return {
    id: id(row.id),
    agentId: id(row.agent_id),
    role: toText(row.role),
    roleLabel: toText(row.role_label),
    displayName: toText(row.display_name),
    duties: typeof row.duties === "string" ? row.duties : "",
    schedule: toSchedule(row.schedule),
    isActive: toBool(row.is_active, true),
    nextShiftAt: toUtcIso(row.next_shift_at),
    lastShiftAt: toUtcIso(row.last_shift_at),
    shiftCount: toNumber(row.shift_count),
    lastError: toText(row.last_error),
  };
}

export function toShift(raw: unknown): Shift {
  const row = asRow(raw);
  return {
    id: id(row.id),
    status: toText(row.status),
    report: typeof row.report === "string" ? row.report : "",
    error: toText(row.error),
    delivered: toBool(row.delivered, false),
    ms: toNumber(row.ms),
    createdAt: toUtcIso(row.created_at),
  };
}

export function toShiftResult(data: unknown): ShiftResult {
  const body = asRow(data);
  return { report: typeof body.report === "string" ? body.report : "", delivered: toBool(body.delivered, false), message: toText(body.message) };
}

/** The `missing[]` a refused hire carries (422 `{message, missing}`). */
export const missingOf = (body: unknown) => texts(asRow(body).missing);
