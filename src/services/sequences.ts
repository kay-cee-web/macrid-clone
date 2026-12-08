import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { pagedOf, paramsOf } from "@/lib/campaigns/paged";
import { toEnrollResult, toEnrollment, toSequence } from "@/lib/campaigns/sequence";
import type { EnrollInput, EnrollResult, EnrollmentPage, Sequence, SequenceInput } from "@/types/sequence";

/**
 * Follow-up sequences (handoff 2026-12-07; create, read, update and delete
 * probed 2026-12-08). Every write answers `{sequence}`; delete answers
 * `{status}` alone. Switching on is refused while a step holds a [placeholder]
 * and approval is off — the refusal's message is the user's to read.
 */
type Row = Record<string, unknown>;

const path = (id: string) => `/sequences/${encodeURIComponent(id)}`;
const sequenceOf = (data: unknown) => toSequence(((data as Row | null)?.sequence ?? {}) as Row);
const messageOf = (data: unknown, fallback: string) => toText((data as Row | null)?.message) || fallback;

export async function fetchSequences(): Promise<Sequence[]> {
  const { data } = await api.get("/sequences");
  assertEnvelope(data, "Could not load your sequences");
  const rows = (data as Row | null)?.sequences;
  return Array.isArray(rows) ? (rows as Row[]).map(toSequence) : [];
}

export async function fetchSequence(id: string): Promise<Sequence> {
  const { data } = await api.get(path(id));
  assertEnvelope(data, "Could not open that sequence");
  return sequenceOf(data);
}

export async function saveSequence(id: string | null, input: SequenceInput): Promise<Sequence> {
  const { data } = id ? await api.put(path(id), input) : await api.post("/sequences", input);
  assertEnvelope(data, "Could not save the sequence");
  return sequenceOf(data);
}

export async function deleteSequence(id: string): Promise<void> {
  const { data } = await api.delete(path(id));
  assertEnvelope(data, "Could not delete the sequence");
}

/** Slow (an AI call) and paid; answers with a saved draft sequence. */
export async function draftSequence(goal: string, steps?: number): Promise<Sequence> {
  const { data } = await api.post("/sequences/draft", { goal, ...(steps && { steps }) });
  assertEnvelope(data, "Could not write the sequence");
  return sequenceOf(data);
}

export async function setSequenceActive(id: string, on: boolean): Promise<{ sequence: Sequence; message: string }> {
  const { data } = await api.post(`${path(id)}/${on ? "activate" : "pause"}`);
  assertEnvelope(data, on ? "Could not switch the sequence on" : "Could not pause the sequence");
  return { sequence: sequenceOf(data), message: messageOf(data, on ? "Sequence on." : "Sequence paused.") };
}

export async function fetchEnrollments(id: string, query: { status?: string; page?: number } = {}): Promise<EnrollmentPage> {
  const params = paramsOf({ status: query.status, page: query.page ?? 1, per_page: 25 });
  const { data } = await api.get(`${path(id)}/enrollments`, { params });
  assertEnvelope(data, "Could not load the people on this sequence");
  return pagedOf(data, "enrollments", toEnrollment);
}

export async function enrollInSequence(id: string, input: EnrollInput): Promise<EnrollResult> {
  const { data } = await api.post(`${path(id)}/enroll`, input);
  assertEnvelope(data, "Could not add them to the sequence");
  return toEnrollResult(data);
}

export async function stopEnrollment(enrollmentId: string): Promise<void> {
  const { data } = await api.post(`/enrollments/${encodeURIComponent(enrollmentId)}/stop`);
  assertEnvelope(data, "Could not take them off the sequence");
}
