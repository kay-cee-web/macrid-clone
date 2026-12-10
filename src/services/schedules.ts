import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { pickList, toNumber, toText } from "@/lib/api/pick";
import { toSchedule } from "@/lib/schedules/normalize";
import type { Schedule, ScheduleRunResult } from "@/types/schedule";

/**
 * Schedules (handoff v2, 2026-12-09; reads seen live 2026-12-10). One code
 * path for Records › Schedules and the agent's Workflows tab: pause, resume,
 * run and delete all go through `/schedules/{kind}/{id}`.
 */
type Row = Record<string, unknown>;

const path = (row: Pick<Schedule, "kind" | "id">) => `/schedules/${encodeURIComponent(row.kind)}/${encodeURIComponent(row.id)}`;
const messageOf = (data: unknown) => toText((data as Row | null)?.message);

/** The most a page holds; the probe account had 27 rows, so one page is the usual case. */
const PER_PAGE = 100;
/** A guard, not a limit anyone should reach: 1,000 schedules. */
const MAX_PAGES = 10;

/** Every schedule across agents, newest first: `{schedules, page, last_page, total}`, read page by page. */
export async function fetchSchedules(): Promise<Schedule[]> {
  const rows: Schedule[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const { data } = await api.get("/schedules", { params: { page, per_page: PER_PAGE } });
    assertEnvelope(data, "Could not load your schedules");
    rows.push(...pickList<Row>(data, "schedules").map(toSchedule));
    if (page >= toNumber((data as Row | null)?.last_page)) break;
  }
  return rows;
}

/** One agent's own: role routines, scheduled prompts and flows, with their prompts and plans. */
export async function fetchAgentSchedules(agentId: string): Promise<Schedule[]> {
  const { data } = await api.get(`/agents/${encodeURIComponent(agentId)}/automations`);
  assertEnvelope(data, "Could not load what this agent runs");
  return pickList<Row>(data, "automations").map(toSchedule);
}

export async function setScheduleActive(row: Schedule, on: boolean): Promise<string> {
  const { data } = await api.post(`${path(row)}/${on ? "resume" : "pause"}`);
  assertEnvelope(data, on ? "Could not turn it on" : "Could not pause it");
  return messageOf(data) || (on ? `${row.name} is on.` : `${row.name} is paused.`);
}

/**
 * Runs it now. An `automation` runs right away and is slow (20–60 s) and paid:
 * never retried. An event `flow` answers 422 with when it runs instead.
 */
export async function runSchedule(row: Schedule): Promise<ScheduleRunResult> {
  const { data } = await api.post(`${path(row)}/run`);
  assertEnvelope(data, "Could not run it");
  const reply = (data as Row | null)?.reply;
  return { message: messageOf(data) || `${row.name} ran.`, reply: typeof reply === "string" ? reply.trim() : "" };
}

export async function deleteSchedule(row: Schedule): Promise<string> {
  const { data } = await api.delete(path(row));
  assertEnvelope(data, "Could not delete it");
  return messageOf(data) || `${row.name} deleted.`;
}
