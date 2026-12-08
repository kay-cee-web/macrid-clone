import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { toMailing } from "@/lib/campaigns/newsletter";
import { pagedOf, paramsOf } from "@/lib/campaigns/paged";
import type { Mailing, MailingInput, MailingPage, MailingQuery } from "@/types/newsletter";

/**
 * Newsletter issues and one-sends (handoff 2026-12-07; create, read, update
 * and delete probed 2026-12-08). An issue is posted with `newsletter_id`, a
 * one-send with `list_id`. `send {at}` must be now or later.
 */
type Row = Record<string, unknown>;

const path = (id: string) => `/mailings/${encodeURIComponent(id)}`;
const mailingOf = (data: unknown) => toMailing(((data as Row | null)?.mailing ?? {}) as Row);
const messageOf = (data: unknown, fallback: string) => toText((data as Row | null)?.message) || fallback;

export async function fetchMailings(query: MailingQuery = {}): Promise<MailingPage> {
  const params = paramsOf({ kind: query.kind, newsletter_id: query.newsletterId, status: query.status, page: query.page ?? 1, per_page: 20 });
  const { data } = await api.get("/mailings", { params });
  assertEnvelope(data, "Could not load your sends");
  return pagedOf(data, "mailings", toMailing);
}

/** The only read that carries `body`. */
export async function fetchMailing(id: string): Promise<Mailing> {
  const { data } = await api.get(path(id));
  assertEnvelope(data, "Could not open that email");
  return mailingOf(data);
}

export async function saveMailing(id: string | null, input: MailingInput): Promise<Mailing> {
  const { data } = id ? await api.put(path(id), input) : await api.post("/mailings", input);
  assertEnvelope(data, "Could not save the email");
  return mailingOf(data);
}

export async function deleteMailing(id: string): Promise<void> {
  const { data } = await api.delete(path(id));
  assertEnvelope(data, "Could not delete the email");
}

/** Slow (an AI call) and paid: `{subject, body}`, saved nowhere until the editor saves it. */
export async function draftMailing(topic: string, newsletterId?: string): Promise<{ subject: string; body: string }> {
  const { data } = await api.post("/mailings/draft", { topic, ...(newsletterId && { newsletter_id: Number(newsletterId) }) });
  assertEnvelope(data, "Could not write the email");
  const body = (data ?? {}) as Row;
  const draft = (body.draft ?? body) as Row;
  return { subject: toText(draft.subject), body: typeof draft.body === "string" ? draft.body : "" };
}

/** Now, or at `at` (ISO). */
export async function sendMailing(id: string, at?: string): Promise<string> {
  const { data } = await api.post(`${path(id)}/send`, at ? { at } : {});
  assertEnvelope(data, at ? "Could not schedule the email" : "Could not send the email");
  return messageOf(data, at ? "Scheduled." : "Sending now.");
}

export async function cancelMailing(id: string): Promise<string> {
  const { data } = await api.post(`${path(id)}/cancel`);
  assertEnvelope(data, "Could not cancel the send");
  return messageOf(data, "Cancelled.");
}

/** To `email`, or the account's own address when left out. */
export async function testMailing(id: string, email?: string): Promise<string> {
  const { data } = await api.post(`${path(id)}/test`, email ? { email } : {});
  assertEnvelope(data, "Could not send the test");
  return messageOf(data, "Test sent.");
}
