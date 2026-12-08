import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { toInboxEmail, toInboxPage, toInboxStats } from "@/lib/inbox/normalize";
import type { InboxEmail, InboxItemPatch, InboxPage, InboxQuery, InboxStats } from "@/types/inbox";

/**
 * The inbox assistant's sorted mail (handoff 2026-12-07). Every route answered
 * 2026-12-08: a missing id is 404 "Email not found.", a bad priority 422, and a
 * redraft without an instruction 422.
 */
const messageOf = (data: unknown, fallback: string) => toText((data as { message?: unknown } | null)?.message) || fallback;
const path = (id: string) => `/inbox/${encodeURIComponent(id)}`;

/** Filters on the server; empty ones are left out. */
export async function fetchInbox(query: InboxQuery = {}): Promise<InboxPage> {
  const params = {
    per_page: query.perPage ?? 20,
    page: query.page ?? 1,
    ...(query.waiting && { waiting: 1 }),
    ...(query.status && { status: query.status }),
    ...(query.mailboxId && { mailbox_id: query.mailboxId }),
    ...(query.category && { category: query.category }),
    ...(query.priority && { priority: query.priority }),
    ...(query.search?.trim() && { search: query.search.trim() }),
  };
  const { data } = await api.get("/inbox", { params });
  assertEnvelope(data, "Could not load your inbox");
  return toInboxPage(data);
}

export async function fetchInboxStats(days = 7): Promise<InboxStats> {
  const { data } = await api.get("/inbox/stats", { params: { days } });
  assertEnvelope(data, "Could not load the inbox numbers");
  return toInboxStats(data);
}

export async function fetchInboxEmail(id: string): Promise<InboxEmail> {
  const { data } = await api.get(path(id));
  assertEnvelope(data, "Could not open that email");
  return toInboxEmail(data);
}

export async function updateInboxEmail(id: string, patch: InboxItemPatch): Promise<void> {
  const { data } = await api.put(path(id), patch);
  assertEnvelope(data, "Could not change that email");
}

/**
 * Sends the reply and deletes its draft from the Drafts folder. A 422 means a
 * [placeholder] is still in it, or the mailbox's SMTP server refused it.
 */
export async function sendInboxReply(id: string, draft: { subject: string; body: string }): Promise<string> {
  const { data } = await api.post(`${path(id)}/send`, draft);
  assertEnvelope(data, "Could not send the reply");
  return messageOf(data, "Reply sent.");
}

/** Slow (an AI call, up to a minute) and paid: never retried on its own. */
export async function redraftInboxReply(id: string, instruction: string): Promise<void> {
  const { data } = await api.post(`${path(id)}/redraft`, { instruction });
  assertEnvelope(data, "Could not rewrite the reply");
}

export async function dismissInboxEmail(id: string): Promise<string> {
  const { data } = await api.post(`${path(id)}/dismiss`);
  assertEnvelope(data, "Could not update that email");
  return messageOf(data, "Marked as no reply needed.");
}
