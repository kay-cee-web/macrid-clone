import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toValueReport } from "@/lib/autopilot/normalizeRuns";
import type { ValueReport } from "@/types/automationValue";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * What the automations were worth between two days (`YYYY-MM-DD`), with the
 * period before for comparison. Only well-formed days are sent: on
 * 2026-12-08 a bad `to` made the backend answer 500 with its stack trace.
 */
export async function fetchValue(from?: string, to?: string): Promise<ValueReport> {
  const params = { ...(from && DAY.test(from) && { from }), ...(to && DAY.test(to) && { to }) };
  const { data } = await api.get("/value", { params });
  assertEnvelope(data, "Could not load the value report");
  return toValueReport(data);
}
