import { pickList, toBool, toMaybeNumber, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import type {
  DeliveryPage, DeliveryResult, Webhook, WebhookDelivery, WebhookEvent, WebhooksLoad, WebhookWithSecret,
} from "@/types/webhook";

/**
 * Normalisers for the webhook routes (handoff 2026-12-14). Shared by the
 * Webhooks card (`services/webhooks.ts`) and the delivery log
 * (`services/webhookDeliveries.ts`), so both read a row the same way.
 */
type Row = Record<string, unknown>;

const asRecord = (value: unknown): Row => (value && typeof value === "object" ? (value as Row) : {});
const textList = (value: unknown) => (Array.isArray(value) ? value.map(toText).filter(Boolean) : []);

export function normalizeWebhook(raw: unknown): Webhook {
  const row = asRecord(raw);
  return {
    id: toText(row.id),
    url: toText(row.url),
    description: toText(row.description),
    events: textList(row.events),
    isActive: toBool(row.is_active, true),
    disabledReason: toText(row.disabled_reason),
    secretHint: toText(row.secret_hint),
    failureCount: toNumber(row.failure_count),
    lastStatus: toMaybeNumber(row.last_status),
    lastDeliveryAt: toUtcIso(row.last_delivery_at),
    createdAt: toUtcIso(row.created_at),
  };
}

/** An add or rotate answer: the row plus its one-time `secret`. */
export function normalizeWebhookWithSecret(raw: unknown): WebhookWithSecret {
  return { ...normalizeWebhook(raw), secret: toText(asRecord(raw).secret) };
}

export function normalizeWebhookEvent(raw: unknown): WebhookEvent {
  const row = asRecord(raw);
  const name = toText(row.name);
  return { name, group: toText(row.group) || "Other", label: toText(row.label) || name };
}

/** `{webhooks, limit, events}`. `events` is the full list, so the forms need no second call. */
export function normalizeWebhooksLoad(data: unknown): WebhooksLoad {
  return {
    webhooks: pickList<Row>(data, "webhooks").map(normalizeWebhook),
    limit: toNumber(asRecord(data).limit) || 10,
    events: pickList<Row>(data, "events").map(normalizeWebhookEvent).filter((event) => event.name),
  };
}

export function normalizeDelivery(raw: unknown): WebhookDelivery {
  const row = asRecord(raw);
  return {
    id: toText(row.id),
    webhookId: toText(row.webhook_id),
    eventId: toText(row.event_id),
    event: toText(row.event),
    status: toText(row.status).toLowerCase() || "pending",
    attempts: toNumber(row.attempts),
    responseCode: toMaybeNumber(row.response_code),
    error: toText(row.error),
    durationMs: toMaybeNumber(row.duration_ms),
    nextRetryAt: toUtcIso(row.next_retry_at),
    deliveredAt: toUtcIso(row.delivered_at),
    createdAt: toUtcIso(row.created_at),
    ...("payload" in row && { payload: row.payload }),
    ...("response_body" in row && { responseBody: typeof row.response_body === "string" ? row.response_body : JSON.stringify(row.response_body) }),
  };
}

/** `{deliveries, page, last_page, total}` — not a Laravel paginator. */
export function normalizeDeliveryPage(data: unknown): DeliveryPage {
  const body = asRecord(data);
  return {
    deliveries: pickList<Row>(data, "deliveries").map(normalizeDelivery),
    page: Math.max(1, toNumber(body.page)),
    lastPage: Math.max(1, toNumber(body.last_page)),
    total: toNumber(body.total),
  };
}

/**
 * A test or resend answer: `{status, message, delivery}`. HTTP 200 either way,
 * so success is the envelope's `status` and the delivery's own status.
 */
export function normalizeDeliveryResult(data: unknown, fallback: string): DeliveryResult {
  const body = asRecord(data);
  const delivery = body.delivery ? normalizeDelivery(body.delivery) : null;
  const ok = toBool(body.status, false) && (!delivery || delivery.status === "delivered");
  return { ok, message: toText(body.message) || fallback, delivery };
}
