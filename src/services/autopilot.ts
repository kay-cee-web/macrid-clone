import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toDetail } from "@/lib/autopilot/normalize";
import { toRunDetail } from "@/lib/autopilot/normalizeRuns";
import type { AutomationDetail, RunDetail } from "@/types/autopilot";

/**
 * Step-by-step automations ("flows") an agent built in chat (handoff v2,
 * 2026-12-09): read one for its plan and steps, and test it. Building and
 * changing them happens in chat; pausing, resuming and deleting go through
 * `/schedules`. A test is free and sends nothing.
 */
const path = (id: string) => `/automations/${encodeURIComponent(id)}`;

/** The automation with its steps, `step_stats` and `versions`. */
export async function fetchAutomation(id: string): Promise<AutomationDetail> {
  const { data } = await api.get(path(id));
  assertEnvelope(data, "Could not open that automation");
  return toDetail(data);
}

/** A dry run on sample data (seen 2026-12-08: `{run, steps}`, steps marked "simulated"). */
export async function testAutomation(id: string): Promise<RunDetail> {
  const { data } = await api.post(`${path(id)}/test`);
  assertEnvelope(data, "Could not test the automation");
  return toRunDetail(data);
}
