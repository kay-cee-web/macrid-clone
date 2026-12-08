import { isAxiosError } from "axios";
import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { asRow, toAutomation, toBuildResult, toDetail } from "@/lib/autopilot/normalize";
import { pageOf, toRunDetail } from "@/lib/autopilot/normalizeRuns";
import type { Automation, AutomationDetail, BuildResult, PageOf, RunDetail } from "@/types/autopilot";

/**
 * Autopilot automations (handoff 2026-12-07; draft, revise, read, test and
 * delete probed 2026-12-08). Not `services/automations.ts`, which is an
 * agent's own scheduled jobs. Building or changing one costs 10 tokens and
 * takes 5–20 seconds; a test is free and sends nothing. Never activate as a
 * side effect of a draft.
 */
const path = (id: string) => `/automations/${encodeURIComponent(id)}`;
const messageOf = (data: unknown, fallback: string) => toText(asRow(data).message) || fallback;

export async function fetchAutomations(query: { status?: string; page?: number } = {}): Promise<PageOf<Automation>> {
  const params = { page: query.page ?? 1, ...(query.status && { status: query.status }) };
  const { data } = await api.get("/automations", { params });
  assertEnvelope(data, "Could not load your automations");
  return pageOf(asRow(data).automations, toAutomation);
}

/** The automation with its steps, `step_stats` and `versions`. */
export async function fetchAutomation(id: string): Promise<AutomationDetail> {
  const { data } = await api.get(path(id));
  assertEnvelope(data, "Could not open that automation");
  return toDetail(data);
}

/**
 * A 422 carrying `questions` is the builder asking, not failing: it comes back
 * as a result with those questions and no automation.
 */
async function build(request: () => Promise<{ data: unknown }>, fallback: string): Promise<BuildResult> {
  try {
    const { data } = await request();
    assertEnvelope(data, fallback);
    return toBuildResult(data);
  } catch (err) {
    const asked = isAxiosError(err) ? toBuildResult(err.response?.data) : null;
    if (asked?.questions.length) return asked;
    throw err;
  }
}

/** A prompt of at least 10 characters in, a saved draft out. */
export const draftAutomation = (prompt: string) =>
  build(() => api.post("/automations/draft", { prompt }), "Could not build the automation");

/** A message of at least 3 characters; the same id, a new version. */
export const reviseAutomation = (id: string, message: string) =>
  build(() => api.post(`${path(id)}/revise`, { message }), "Could not change the automation");

export async function setAutomationActive(id: string, on: boolean): Promise<{ automation: Automation | null; message: string }> {
  const { data } = await api.post(`${path(id)}/${on ? "activate" : "pause"}`);
  assertEnvelope(data, on ? "Could not turn it on" : "Could not pause it");
  const row = asRow(data).automation;
  return { automation: row ? toAutomation(row) : null, message: messageOf(data, on ? "It's on." : "Paused.") };
}

/** A dry run on sample data (seen 2026-12-08: `{run, steps}`, steps marked "simulated"). */
export async function testAutomation(id: string): Promise<RunDetail> {
  const { data } = await api.post(`${path(id)}/test`);
  assertEnvelope(data, "Could not test the automation");
  return toRunDetail(data);
}

export async function deleteAutomation(id: string): Promise<string> {
  const { data } = await api.delete(path(id));
  assertEnvelope(data, "Could not delete the automation");
  return messageOf(data, "Automation deleted. Its run history is kept.");
}
