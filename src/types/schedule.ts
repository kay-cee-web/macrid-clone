/**
 * Everything that runs on its own (handoff v2, 2026-12-09): role routines and
 * scheduled prompts (`automation`), step-by-step automations built in chat
 * (`flow`) and scheduled tasks (`task`). Records › Schedules reads them across
 * agents (`GET /schedules`); an agent's Workflows tab reads its own (`GET
 * /agents/{id}/automations`). Both act through `/schedules/{kind}/{id}`.
 */
export type ScheduleAction = "pause" | "resume" | "run" | "delete";

export type Schedule = {
  /** automation, flow or task. */
  kind: string;
  id: string;
  name: string;
  agentId: string;
  /** `/schedules` only; the agent's own read leaves it "". */
  agentName: string;
  /** "Mon, Wed, Fri 9:00", "When a payment event comes in"; a task's cron as given. */
  when: string;
  /** active, paused, draft or error. */
  status: string;
  nextRunAt: string;
  lastRunAt: string;
  runCount: number;
  lastError: string;
  createdAt: string;
  /** What the row offers, in the backend's order. */
  actions: ScheduleAction[];
  /** The agent's own read only: an automation's prompt ("What it does"). */
  prompt: string;
  description: string;
  /** "owner" = reports to the user on WhatsApp. */
  deliverTo: string;
  /** A flow's plan, one plain line each. */
  planSummary: string[];
};

/** What a run answered: the backend's line and, for an automation, the agent's reply. */
export type ScheduleRunResult = { message: string; reply: string };
