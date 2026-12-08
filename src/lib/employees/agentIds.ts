import { onAuthEvent } from "@/lib/auth/events";
import { fetchEmployees } from "@/services/employees";

/**
 * The agents that belong to employees (handoff 2026-12-07: "Employee agents
 * are hidden from the normal Agents list; their agent_ids come from GET
 * /employees"). Lists filter by it; the agents store itself keeps them, so an
 * employee's agent can still be opened by id. Null until read; a failed read
 * hides nothing rather than everything.
 */
let ids: Set<string> | null = null;
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

export const getEmployeeAgentIds = () => ids;
export const getServerEmployeeAgentIds = () => null;

/** Read again after hiring or letting someone go. */
export function refreshEmployeeAgents(): Promise<void> {
  inflight ??= fetchEmployees()
    .then((employees) => {
      ids = new Set(employees.map((employee) => employee.agentId).filter(Boolean));
    })
    .catch((err) => {
      console.error("Could not read which agents are employees", err);
      ids ??= new Set();
    })
    .finally(() => {
      inflight = null;
      emit();
    });
  return inflight;
}

export function subscribeEmployeeAgents(listener: () => void) {
  listeners.add(listener);
  if (ids === null) void refreshEmployeeAgents();
  return () => {
    listeners.delete(listener);
  };
}

onAuthEvent("logout", () => {
  ids = null;
  inflight = null;
  emit();
});
