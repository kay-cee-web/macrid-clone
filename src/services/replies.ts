import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toBool, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import { pagedOf, paramsOf } from "@/lib/campaigns/paged";
import type { ApproveManyResult, Reply, ReplyPage, ReplyQuery } from "@/types/reply";

/**
 * The approval queue (handoff 2026-12-07; probed 2026-12-08): a missing id is
 * 404 "Email not found.", edits are `PUT {subject?, body?}` and pending only.
 */
type Row = Record<string, unknown>;

const path = (id: string) => `/replies/${encodeURIComponent(id)}`;
const messageOf = (data: unknown, fallback: string) => toText((data as Row | null)?.message) || fallback;

function toReply(row: Row): Reply {
  return {
    id: toText(row.id),
    kind: toText(row.kind),
    email: toText(row.email),
    name: toText(row.name),
    subject: toText(row.subject),
    body: typeof row.body === "string" ? row.body : "",
    status: toText(row.status),
    hasPlaceholder: toBool(row.has_placeholder, false),
    scheduledAt: toUtcIso(row.scheduled_at),
    sentAt: toUtcIso(row.sent_at),
    error: toText(row.error),
    createdAt: toUtcIso(row.created_at),
  };
}

export async function fetchReplies(query: ReplyQuery = {}): Promise<ReplyPage> {
  const params = paramsOf({ status: query.status, kind: query.kind, page: query.page ?? 1, per_page: query.perPage ?? 20 });
  const { data } = await api.get("/replies", { params });
  assertEnvelope(data, "Could not load your replies");
  return { ...pagedOf(data, "replies", toReply), waiting: toNumber((data as Row | null)?.waiting) };
}

export async function updateReply(id: string, text: { subject: string; body: string }): Promise<void> {
  const { data } = await api.put(path(id), text);
  assertEnvelope(data, "Could not save the reply");
}

export async function approveReply(id: string): Promise<string> {
  const { data } = await api.post(`${path(id)}/approve`);
  assertEnvelope(data, "Could not approve the reply");
  return messageOf(data, "Approved. It's on its way.");
}

export async function rejectReply(id: string): Promise<string> {
  const { data } = await api.post(`${path(id)}/reject`);
  assertEnvelope(data, "Could not reject the reply");
  return messageOf(data, "Rejected. It won't be sent.");
}

/** Approves what it can; one still holding a [placeholder] comes back in `skipped` with the reason. */
export async function approveReplies(ids: string[]): Promise<ApproveManyResult> {
  const { data } = await api.post("/replies/approve-many", { ids: ids.map(Number) });
  assertEnvelope(data, "Could not approve the replies");
  const body = (data ?? {}) as Row;
  const skipped = Array.isArray(body.skipped) ? (body.skipped as Row[]) : [];
  return {
    approved: Array.isArray(body.approved) ? body.approved.length : toNumber(body.approved),
    skipped: skipped.map((row) => ({ id: toText(row.id), reason: toText(row.reason) })),
  };
}
