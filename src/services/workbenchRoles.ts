import { isAxiosError } from "axios";
import { api } from "@/lib/api/client";
import { assertEnvelope, extractApiError } from "@/lib/api/errors";
import { pickList, toText } from "@/lib/api/pick";
import { asRow, missingOf, toRole } from "@/lib/roles/normalize";
import type { RoleSchedule, StartedRole, WorkbenchRole } from "@/types/workbenchRole";

/**
 * Workbench role cards (handoff v2, 2026-12-09). The list was read live
 * 2026-12-10; a start makes a normal agent that already runs the routine, so
 * it shows in Agent hub and Recents and keeps the routine on its Workflows tab.
 */
export async function fetchRoles(): Promise<WorkbenchRole[]> {
  const { data } = await api.get("/workbench/roles");
  assertEnvelope(data, "Could not load the roles");
  return pickList<unknown>(data, "roles").map(toRole).filter((role) => role.role && role.label);
}

/** A refused start keeps what's still to connect, so the dialog can offer the buttons. */
export class StartRoleError extends Error {
  readonly missing: string[];

  constructor(message: string, missing: string[]) {
    super(message);
    this.name = "StartRoleError";
    this.missing = missing;
  }
}

export type StartRoleInput = { name: string; duties?: string; schedule: RoleSchedule };

/** 201 `{message, agent: {id, name, role, label, schedule, summary}}`; 422 `{message, missing?}`. */
export async function startRole(role: string, input: StartRoleInput): Promise<StartedRole> {
  try {
    const { data } = await api.post(`/workbench/roles/${encodeURIComponent(role)}/start`, input);
    assertEnvelope(data, "Could not set it up");
    const body = asRow(data);
    const agent = asRow(body.agent);
    return {
      message: toText(body.message) || `${toText(agent.name) || input.name} is set up.`,
      agentId: toText(agent.id),
      name: toText(agent.name) || input.name,
      summary: toText(agent.summary),
    };
  } catch (err) {
    const missing = isAxiosError(err) ? missingOf(err.response?.data) : [];
    throw new StartRoleError(extractApiError(err, "Could not set it up"), missing);
  }
}
