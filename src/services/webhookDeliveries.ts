import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { pickOne } from "@/lib/api/pick";
import { normalizeDelivery, normalizeDeliveryPage, normalizeDeliveryResult } from "@/lib/developer/webhooks";
import type { DeliveryPage, DeliveryQuery, DeliveryResult, WebhookDelivery } from "@/types/webhook";

/**
 * A webhook's delivery log (handoff 2026-12-14): every event sent to it, kept
 * for 30 days, newest first. A failed delivery is retried by the server after
 * 1 min, 5 min, 30 min, 2 h, 6 h and 12 h (7 attempts in all); Resend sends the
 * same event again now, as a new delivery with the same `event_id`.
 */
const DEFAULT_PER_PAGE = 20;

/** `GET /webhooks/{id}/deliveries?status&event&per_page&page`; empty filters are left out. */
export async function fetchDeliveries(webhookId: string, query: DeliveryQuery): Promise<DeliveryPage> {
  const params: Record<string, string | number> = {
    per_page: query.perPage ?? DEFAULT_PER_PAGE,
    page: query.page ?? 1,
  };
  if (query.status) params.status = query.status;
  if (query.event) params.event = query.event;
  const { data } = await api.get(`/webhooks/${webhookId}/deliveries`, { params });
  assertEnvelope(data, "Could not load the delivery log");
  return normalizeDeliveryPage(data);
}

/** One delivery with its full `payload` and the endpoint's `response_body`. A 404 is "Delivery not found." */
export async function fetchDelivery(webhookId: string, deliveryId: string): Promise<WebhookDelivery> {
  const { data } = await api.get(`/webhooks/${webhookId}/deliveries/${deliveryId}`);
  assertEnvelope(data, "Could not load that delivery");
  return normalizeDelivery(pickOne<Record<string, unknown>>(data, "delivery"));
}

/**
 * Send the event again now. **No `assertEnvelope` here**: when the owner's
 * endpoint fails the route still answers HTTP 200 with `status: false`
 * ("Not delivered: …") and the new delivery, which is a result to show, not an
 * error to throw. A real 4xx (404 "Webhook not found.") still throws from axios.
 */
export async function resendDelivery(webhookId: string, deliveryId: string): Promise<DeliveryResult> {
  const { data } = await api.post(`/webhooks/${webhookId}/deliveries/${deliveryId}/resend`);
  // The server always words the outcome ("Delivered." / "Not delivered: …"); the fallback is neutral on purpose.
  return normalizeDeliveryResult(data, "Resend finished.");
}
