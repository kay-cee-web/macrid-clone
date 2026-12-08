import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { asRow, toBuildResult } from "@/lib/autopilot/normalize";
import { pageOf, toSuggestion } from "@/lib/autopilot/normalizeRuns";
import type { BuildResult, PageOf, Suggestion } from "@/types/autopilot";

/**
 * "I noticed you do this" (handoff 2026-12-07; the list was seen empty
 * 2026-12-08, a paginator under `suggestions`). Accepting answers like
 * `/automations/draft`; Look now takes 10–30 seconds.
 */
export async function fetchSuggestions(query: { status?: string; page?: number } = {}): Promise<PageOf<Suggestion>> {
  const params = { page: query.page ?? 1, ...(query.status && { status: query.status }) };
  const { data } = await api.get("/automation-suggestions", { params });
  assertEnvelope(data, "Could not load the suggestions");
  return pageOf(asRow(data).suggestions, toSuggestion);
}

export async function scanSuggestions(): Promise<{ found: Suggestion[]; message: string }> {
  const { data } = await api.post("/automation-suggestions/scan");
  assertEnvelope(data, "Could not look for new suggestions");
  const body = asRow(data);
  const found = Array.isArray(body.new) ? body.new.map(toSuggestion) : [];
  return { found, message: toText(body.message) || (found.length ? `Found ${found.length}.` : "Nothing new this time.") };
}

/** "Build it": a draft automation to open in the builder. */
export async function acceptSuggestion(id: string): Promise<BuildResult> {
  const { data } = await api.post(`/automation-suggestions/${encodeURIComponent(id)}/accept`);
  assertEnvelope(data, "Could not build it");
  return toBuildResult(data);
}

export async function dismissSuggestion(id: string): Promise<void> {
  const { data } = await api.post(`/automation-suggestions/${encodeURIComponent(id)}/dismiss`);
  assertEnvelope(data, "Could not dismiss it");
}
