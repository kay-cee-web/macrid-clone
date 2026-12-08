import { isAxiosError } from "axios";
import { api } from "@/lib/api/client";
import { assertEnvelope, extractApiError } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { asRow } from "@/lib/autopilot/normalize";
import { pageOf } from "@/lib/autopilot/normalizeRuns";
import { missingOf, toEmployee, toRole, toShift, toShiftResult } from "@/lib/employees/normalize";
import type { PageOf } from "@/types/autopilot";
import type { Employee, EmployeeInput, EmployeeRole, Shift, ShiftResult } from "@/types/employee";

/**
 * AI employees (handoff 2026-12-07; roles and the empty list probed
 * 2026-12-08, writes checked with invalid bodies only). There's no
 * single-employee read, so a detail page finds itself in the list. A missing
 * id is 404 "Employee not found.".
 */
const path = (id: string) => `/employees/${encodeURIComponent(id)}`;

export async function fetchRoles(): Promise<EmployeeRole[]> {
  const { data } = await api.get("/employees/roles");
  assertEnvelope(data, "Could not load the roles");
  const rows = asRow(data).roles;
  return Array.isArray(rows) ? rows.map(toRole) : [];
}

export async function fetchEmployees(): Promise<Employee[]> {
  const { data } = await api.get("/employees");
  assertEnvelope(data, "Could not load your employees");
  const rows = asRow(data).employees;
  return Array.isArray(rows) ? rows.map(toEmployee) : [];
}

/** Refused hires keep what's still to connect, so the form can offer the buttons. */
export class HireError extends Error {
  readonly missing: string[];

  constructor(message: string, missing: string[]) {
    super(message);
    this.name = "HireError";
    this.missing = missing;
  }
}

export async function hireEmployee(input: EmployeeInput): Promise<{ employee: Employee; message: string }> {
  try {
    const { data } = await api.post("/employees", input);
    assertEnvelope(data, "Could not hire them");
    return { employee: toEmployee(asRow(data).employee), message: toText(asRow(data).message) || "Hired." };
  } catch (err) {
    const missing = isAxiosError(err) ? missingOf(err.response?.data) : [];
    throw new HireError(extractApiError(err, "Could not hire them"), missing);
  }
}

export async function updateEmployee(id: string, input: EmployeeInput): Promise<Employee | null> {
  const { data } = await api.put(path(id), input);
  assertEnvelope(data, "Could not save the employee");
  const row = asRow(data).employee;
  return row ? toEmployee(row) : null;
}

/** Slow (20–60 seconds, an AI run) and paid: never retried on its own. */
export async function runShift(id: string): Promise<ShiftResult> {
  const { data } = await api.post(`${path(id)}/shift`);
  assertEnvelope(data, "The shift didn't finish");
  return toShiftResult(data);
}

export async function fetchShifts(id: string, page = 1): Promise<PageOf<Shift>> {
  const { data } = await api.get(`${path(id)}/shifts`, { params: { page } });
  assertEnvelope(data, "Could not load the shifts");
  return pageOf(asRow(data).shifts, toShift);
}

/** Switches the employee off; past reports are kept. */
export async function letGoEmployee(id: string): Promise<string> {
  const { data } = await api.delete(path(id));
  assertEnvelope(data, "Could not let them go");
  return toText(asRow(data).message) || "Let go. Their past reports are kept.";
}
