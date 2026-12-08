import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { toCapture, toCaptureSetup, toCaptureSource } from "@/lib/campaigns/capture";
import { pagedOf, paramsOf } from "@/lib/campaigns/paged";
import type { CapturePage, CaptureQuery, CaptureSetup, CaptureSource, CaptureSourceInput } from "@/types/capture";

/**
 * Forms that feed customers in (handoff 2026-12-07; every route answered
 * 2026-12-08). There's no single-source GET, so a form's page reads the list.
 */
type Row = Record<string, unknown>;

const path = (id: string) => `/capture-sources/${encodeURIComponent(id)}`;
const messageOf = (data: unknown, fallback: string) => toText((data as Row | null)?.message) || fallback;

export async function fetchCaptureSources(): Promise<{ sources: CaptureSource[]; kinds: string[] }> {
  const { data } = await api.get("/capture-sources");
  assertEnvelope(data, "Could not load your forms");
  const body = (data ?? {}) as Row;
  const rows = Array.isArray(body.sources) ? (body.sources as Row[]) : [];
  const kinds = Array.isArray(body.kinds) ? body.kinds.map(toText).filter(Boolean) : [];
  return { sources: rows.map(toCaptureSource), kinds };
}

/** Answers `{source}` (201 on create). */
export async function saveCaptureSource(id: string | null, input: CaptureSourceInput): Promise<CaptureSource> {
  const { data } = id ? await api.put(path(id), input) : await api.post("/capture-sources", input);
  assertEnvelope(data, "Could not save the form");
  return toCaptureSource(((data as Row | null)?.source ?? {}) as Row);
}

/** "Removed. That form link no longer works; customers already captured stay." */
export async function deleteCaptureSource(id: string): Promise<string> {
  const { data } = await api.delete(path(id));
  assertEnvelope(data, "Could not remove the form");
  return messageOf(data, "Form removed.");
}

export async function fetchCaptureSetup(id: string): Promise<CaptureSetup> {
  const { data } = await api.get(`${path(id)}/setup`);
  assertEnvelope(data, "Could not load the form's setup");
  return toCaptureSetup(data);
}

/** Sends one made-up submission through the whole flow: it is scored and drafted like a real one. */
export async function testCaptureSource(id: string): Promise<string> {
  const { data } = await api.post(`${path(id)}/test`);
  assertEnvelope(data, "Could not send a test");
  return messageOf(data, "Test sent. It shows up below within a minute.");
}

export async function fetchCaptures(query: CaptureQuery = {}): Promise<CapturePage> {
  const params = paramsOf({
    source_id: query.sourceId,
    score: query.score,
    status: query.status,
    search: query.search?.trim(),
    page: query.page ?? 1,
    per_page: query.perPage ?? 20,
  });
  const { data } = await api.get("/captures", { params });
  assertEnvelope(data, "Could not load what your forms captured");
  return pagedOf(data, "captures", toCapture);
}
