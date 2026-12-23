import { isAxiosError } from "axios";
import { extractApiError, fieldErrors } from "@/lib/api/errors";
import type { Webhook, WebhookEvent, WebhookInput, WebhookWithSecret } from "@/types/webhook";
import { ALL_EVENTS, expandEvents } from "./webhookEvents";

/**
 * The add / edit webhook form (handoff 2026-12-14): its draft, the client
 * checks, what an edit changed, and where a server refusal is shown.
 */
export type WebhookDraft = { url: string; description: string; all: boolean; names: string[] };

/** A message per field, plus `form` for one that belongs above the fields. */
export type WebhookFormErrors = { url?: string; description?: string; events?: string; form?: string };

export const EMPTY_DRAFT: WebhookDraft = { url: "", description: "", all: false, names: [] };

/** An edit starts from the row; saved shortcuts are expanded so their boxes show ticked. */
export function draftFrom(webhook: Webhook, events: WebhookEvent[]): WebhookDraft {
  return { url: webhook.url, description: webhook.description, ...expandEvents(webhook.events, events) };
}

/** `["*"]`, or the ticked names in the server's order — never a `.*` shortcut from the form. */
export function eventsToSend(draft: WebhookDraft, events: WebhookEvent[]): string[] {
  if (draft.all) return [ALL_EVENTS];
  const ticked = new Set(draft.names);
  return events.filter((event) => ticked.has(event.name)).map((event) => event.name);
}

export function inputFrom(draft: WebhookDraft, events: WebhookEvent[]): WebhookInput {
  return { url: draft.url.trim(), description: draft.description.trim(), events: eventsToSend(draft, events) };
}

/** Checks the server would refuse anyway, shown before a round trip. It re-checks everything (public address, DNS…). */
export function validateDraft(draft: WebhookDraft): WebhookFormErrors {
  const errors: WebhookFormErrors = {};
  const url = draft.url.trim();
  if (!url) errors.url = "Enter the URL to send events to.";
  else if (!/^https:\/\//i.test(url)) errors.url = "The URL must start with https://";
  else if (!isUrl(url)) errors.url = "That isn't a full URL.";
  if (!draft.all && draft.names.length === 0) errors.events = "Pick at least one event.";
  return errors;
}

function isUrl(value: string): boolean {
  try {
    return Boolean(new URL(value).hostname);
  } catch {
    return false;
  }
}

/** What an edit changed, so the PATCH carries only that; `{}` when nothing moved. */
export function draftChanges(before: WebhookDraft, after: WebhookDraft, events: WebhookEvent[]): Partial<WebhookInput> {
  const was = inputFrom(before, events);
  const now = inputFrom(after, events);
  const changes: Partial<WebhookInput> = {};
  if (now.url !== was.url) changes.url = now.url;
  if (now.description !== was.description) changes.description = now.description;
  if (now.events.join() !== was.events.join()) changes.events = now.events;
  return changes;
}

// The doc's refusals that can arrive as a bare `message`: matched on their text.
const URL_REFUSAL = /https:\/\/|public address|could not be found|credentials/i;
const EVENTS_REFUSAL = /\bevents?\b/i;

/**
 * Where a failed add or edit puts its reason: a 422's `errors.url`,
 * `errors.description` and `errors.events` (or `events.0`) under those fields;
 * the URL and event refusals under URL / Events even as a plain `message`;
 * anything else ("You can have up to 10 webhooks…") above the form.
 */
export function webhookFormErrors(err: unknown, fallback: string): WebhookFormErrors {
  const fields = fieldErrors(err);
  const field = (name: string) =>
    Object.entries(fields).find(([key, message]) => message && (key === name || key.startsWith(`${name}.`)))?.[1];
  const found = { url: field("url"), description: field("description"), events: field("events") };
  if (found.url || found.description || found.events) return found;
  const message = extractApiError(err, fallback);
  if (URL_REFUSAL.test(message)) return { url: message };
  if (EVENTS_REFUSAL.test(message)) return { events: message };
  return { form: message };
}

/** A 404 "Webhook not found." on any action: the row is gone, so toast it and read the list again. */
export function isWebhookGone(err: unknown): boolean {
  if (isAxiosError(err)) return err.response?.status === 404;
  return err instanceof Error && /webhook not found/i.test(err.message);
}

/** The row the table keeps after a reveal: everything but the one-time secret. */
export function withoutSecret(webhook: WebhookWithSecret): Webhook {
  const { secret, ...row } = webhook;
  void secret;
  return row;
}
