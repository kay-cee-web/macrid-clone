import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { asRow } from "@/lib/autopilot/normalize";
import { pageOf, toRun, toRunDetail } from "@/lib/autopilot/normalizeRuns";
import type { PageOf, Run, RunDetail } from "@/types/autopilot";

/**
 * An automation's runs (handoff 2026-12-07). The list is a Laravel paginator
 * under `runs` and leaves out test runs (seen 2026-12-08); one run is
 * `{run, steps}`. A missing run is 404 "Run not found.".
 */
export async function fetchRuns(automationId: string, page = 1): Promise<PageOf<Run>> {
  const { data } = await api.get(`/automations/${encodeURIComponent(automationId)}/runs`, { params: { page } });
  assertEnvelope(data, "Could not load the runs");
  return pageOf(asRow(data).runs, toRun);
}

export async function fetchRun(runId: string): Promise<RunDetail> {
  const { data } = await api.get(`/automation-runs/${encodeURIComponent(runId)}`);
  assertEnvelope(data, "Could not open that run");
  return toRunDetail(data);
}

/** Runs it again from the same trigger; answers with the new run when it says so. */
export async function replayRun(runId: string): Promise<{ message: string; runId: string }> {
  const { data } = await api.post(`/automation-runs/${encodeURIComponent(runId)}/replay`);
  assertEnvelope(data, "Could not replay the run");
  const body = asRow(data);
  return { message: toText(body.message) || "Running it again.", runId: toText(asRow(body.run).id) };
}
