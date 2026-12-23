import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { pickOne, toText } from "@/lib/api/pick";
import {
  normalizeDeliveryResult, normalizeWebhook, normalizeWebhooksLoad, normalizeWebhookWithSecret,
} from "@/lib/developer/webhooks";
import type { DeliveryResult, Webhook, WebhookInput, WebhooksLoad, WebhookWithSecret } from "@/types/webhook";

/**
 * Webhooks (Settings › Developers, handoff 2026-12-14): a signed POST to the
 * owner's URL when something happens. The full signing secret comes back only
 * on add and rotate and is never shown again, so callers keep it in component
 * state for the reveal and nowhere else — no storage, no URL, no log. The
 * delivery log has its own service (`webhookDeliveries.ts`).
 */
type Row = Record<string, unknown>;

/** What an edit or a Turn off/on sends; only the fields given go in the PATCH. */
export type WebhookChanges = Partial<WebhookInput> & { isActive?: boolean };

/** The rows (newest first), the cap (10) and every event the pickers offer. */
export async function fetchWebhooks(): Promise<WebhooksLoad> {
  const { data } = await api.get("/webhooks");
  assertEnvelope(data, "Could not load your webhooks");
  return normalizeWebhooksLoad(data);
}

/** Add a webhook; `secret` on the result is the full signing secret, shown once. */
export async function createWebhook(input: WebhookInput): Promise<WebhookWithSecret> {
  const body: Row = { url: input.url, events: input.events };
  if (input.description) body.description = input.description;
  const { data } = await api.post("/webhooks", body);
  assertEnvelope(data, "Could not add that webhook");
  const webhook = normalizeWebhookWithSecret(pickOne<Row>(data, "webhook"));
  if (!webhook.secret) throw new Error("The webhook was added, but its signing secret didn't come back. Rotate the secret to get a new one.");
  return webhook;
}

/** PATCH only what changed. Turning one back on clears `failure_count` and `disabled_reason`. */
export async function updateWebhook(id: string, changes: WebhookChanges): Promise<Webhook> {
  const body: Row = {};
  if (changes.url !== undefined) body.url = changes.url;
  if (changes.description !== undefined) body.description = changes.description;
  if (changes.events !== undefined) body.events = changes.events;
  if (changes.isActive !== undefined) body.is_active = changes.isActive;
  const { data } = await api.patch(`/webhooks/${id}`, body);
  assertEnvelope(data, "Could not update that webhook");
  return normalizeWebhook(pickOne<Row>(data, "webhook"));
}

/**
 * Send a `webhook.test` event now; the server waits up to 10 s for the owner's
 * endpoint. It answers HTTP 200 with `status: false` when that endpoint fails,
 * so there's no `assertEnvelope` here: `ok` on the result says how it went. A
 * real 4xx (404 "Webhook not found.") still throws, from axios.
 */
export async function testWebhook(id: string): Promise<DeliveryResult> {
  const { data } = await api.post(`/webhooks/${id}/test`);
  const result = normalizeDeliveryResult(data, "");
  return result.message ? result : { ...result, message: result.ok ? "Test delivered." : "Test not delivered." };
}

/** A new signing secret; the old one stops working at once. `secret` is shown once, like after add. */
export async function rotateWebhookSecret(id: string): Promise<WebhookWithSecret> {
  const { data } = await api.post(`/webhooks/${id}/rotate-secret`);
  assertEnvelope(data, "Could not rotate the signing secret");
  const webhook = normalizeWebhookWithSecret(pickOne<Row>(data, "webhook"));
  if (!webhook.secret) throw new Error("The secret was rotated, but the new one didn't come back. Rotate it again to see it.");
  return webhook;
}

/** Delete a webhook and its delivery log; returns the server's message. */
export async function deleteWebhook(id: string): Promise<string> {
  const { data } = await api.delete(`/webhooks/${id}`);
  assertEnvelope(data, "Could not delete that webhook");
  return toText((data as Row | undefined)?.message) || "Webhook deleted.";
}
