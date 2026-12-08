import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { toNewsletter } from "@/lib/campaigns/newsletter";
import type { Newsletter, NewsletterInput } from "@/types/newsletter";

/**
 * Newsletters (handoff 2026-12-07; create, read and delete probed 2026-12-08).
 * Without a `list_id` a newsletter makes its own subscriber list; deleting it
 * keeps that list and its subscribers.
 */
type Row = Record<string, unknown>;

const path = (id: string) => `/newsletters/${encodeURIComponent(id)}`;

export async function fetchNewsletters(): Promise<Newsletter[]> {
  const { data } = await api.get("/newsletters");
  assertEnvelope(data, "Could not load your newsletters");
  const rows = (data as Row | null)?.newsletters;
  return Array.isArray(rows) ? (rows as Row[]).map(toNewsletter) : [];
}

/** Answers `{newsletter}` (201 on create). */
export async function saveNewsletter(id: string | null, input: NewsletterInput): Promise<Newsletter> {
  const { data } = id ? await api.put(path(id), input) : await api.post("/newsletters", input);
  assertEnvelope(data, "Could not save the newsletter");
  return toNewsletter(((data as Row | null)?.newsletter ?? {}) as Row);
}

/** "Removed. Its signup link no longer works; subscribers stay on their list." */
export async function deleteNewsletter(id: string): Promise<string> {
  const { data } = await api.delete(path(id));
  assertEnvelope(data, "Could not remove the newsletter");
  return toText((data as Row | null)?.message) || "Newsletter removed.";
}
