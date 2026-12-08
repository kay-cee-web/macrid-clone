import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toNumber, toText } from "@/lib/api/pick";
import { asRow } from "@/lib/autopilot/normalize";
import { pageOf, toFix } from "@/lib/autopilot/normalizeRuns";
import type { Fix, PageOf } from "@/types/autopilot";

/**
 * Fixes a failed step proposes (handoff 2026-12-07; the list was seen empty
 * 2026-12-08: `{pending, fixes: <paginator>}`). `pending` is the waiting count
 * whatever the filter — the sidebar badge reads it. An unknown id is a 422
 * "No fix with that id belongs to you.".
 */
const messageOf = (data: unknown, fallback: string) => toText(asRow(data).message) || fallback;

export async function fetchFixes(query: { status?: string; page?: number } = {}): Promise<{ pending: number; fixes: PageOf<Fix> }> {
  const params = { page: query.page ?? 1, ...(query.status && { status: query.status }) };
  const { data } = await api.get("/automation-fixes", { params });
  assertEnvelope(data, "Could not load the fixes");
  const body = asRow(data);
  return { pending: toNumber(body.pending), fixes: pageOf(body.fixes, toFix) };
}

/** The waiting count alone, for the sidebar. */
export async function fetchPendingFixes(): Promise<number> {
  return (await fetchFixes({ status: "proposed" })).pending;
}

export async function approveFix(id: string): Promise<string> {
  const { data } = await api.post(`/automation-fixes/${encodeURIComponent(id)}/approve`);
  assertEnvelope(data, "Could not apply the fix");
  return messageOf(data, "Fix applied. The automation carries on.");
}

/** "Keep paused": the step stays as it was and the run waits. */
export async function rejectFix(id: string): Promise<string> {
  const { data } = await api.post(`/automation-fixes/${encodeURIComponent(id)}/reject`);
  assertEnvelope(data, "Could not update the fix");
  return messageOf(data, "Kept paused.");
}
