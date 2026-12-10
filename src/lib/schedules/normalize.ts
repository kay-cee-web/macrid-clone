import { toBool, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import type { Schedule, ScheduleAction } from "@/types/schedule";

/**
 * Two reads, one shape (both seen live 2026-12-10). `/schedules` rows are
 * `{kind, id, name, agent_id, agent_name, when, status, next_run_at, …,
 * actions: ["pause", "run", "delete"]}` with zone-less UTC dates; the agent's
 * own `/agents/{id}/automations` rows carry every column (ISO dates with Z,
 * `prompt`, `deliver_to`, `plan_summary`, `mode`) plus `kind`, `when` and
 * `status`, but no `actions`, so those follow from the status.
 */
type Row = Record<string, unknown>;

const ACTIONS: ScheduleAction[] = ["pause", "resume", "run", "delete"];
const texts = (value: unknown) => (Array.isArray(value) ? value.map(toText).filter(Boolean) : []);

/** On: pause it; anything else (paused, draft, stopped): turn it back on. */
export const actionsFor = (status: string): ScheduleAction[] =>
  status === "active" ? ["pause", "run", "delete"] : ["resume", "run", "delete"];

export function toSchedule(row: Row): Schedule {
  const status = toText(row.status) || (toBool(row.is_active, true) ? "active" : "paused");
  const listed = texts(row.actions).filter((action): action is ScheduleAction => (ACTIONS as string[]).includes(action));
  return {
    kind: toText(row.kind) || (toText(row.mode) === "flow" ? "flow" : "automation"),
    id: toText(row.id),
    name: toText(row.name) || "Untitled",
    agentId: toText(row.agent_id),
    agentName: toText(row.agent_name),
    when: toText(row.when),
    status,
    nextRunAt: toUtcIso(row.next_run_at),
    lastRunAt: toUtcIso(row.last_run_at),
    runCount: toNumber(row.run_count),
    lastError: toText(row.last_error),
    createdAt: toUtcIso(row.created_at),
    actions: Array.isArray(row.actions) ? listed : actionsFor(status),
    prompt: typeof row.prompt === "string" ? row.prompt.trim() : "",
    description: toText(row.description),
    deliverTo: toText(row.deliver_to),
    planSummary: texts(row.plan_summary),
  };
}

/** A row's key across kinds: an automation and a flow can share an id. */
export const scheduleKey = (row: Pick<Schedule, "kind" | "id">) => `${row.kind}:${row.id}`;
