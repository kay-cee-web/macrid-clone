/**
 * Settings › Developers › Webhooks (backend handoff 2026-12-14). A webhook is a
 * signed POST to the owner's URL when something happens. Ids are strings, like
 * everywhere else in the client.
 */

/** One event a webhook can listen for, from `GET /webhooks` (`events`). Build pickers from these, never a fixed list. */
export type WebhookEvent = {
  /** e.g. "payment.received". */
  name: string;
  /** The picker section, as the server words it: "Payments", "Customers"… */
  group: string;
  label: string;
};

export type Webhook = {
  id: string;
  url: string;
  description: string;
  /** What was saved: `["*"]`, shortcuts like "payment.*", or event names. */
  events: string[];
  isActive: boolean;
  /** Set when the server switched it off after 30 failures in a row; "" otherwise. */
  disabledReason: string;
  /** e.g. "whsec_…x7Pq" — never the whole secret. */
  secretHint: string;
  failureCount: number;
  /** HTTP status of the last delivery; null before the first. */
  lastStatus: number | null;
  /** ISO date, or "" before the first delivery. */
  lastDeliveryAt: string;
  createdAt: string;
};

/** The whole `GET /webhooks` answer: the rows, the cap (10) and every event. */
export type WebhooksLoad = { webhooks: Webhook[]; limit: number; events: WebhookEvent[] };

/** A webhook carrying its full signing secret: only after add and rotate, shown once. Never store it. */
export type WebhookWithSecret = Webhook & { secret: string };

/** What the add and edit forms send. Edit sends only what changed. */
export type WebhookInput = { url: string; description: string; events: string[] };

/** "delivered" | "pending" (retrying) | "failed" — kept as a string so a new value shows as written. */
export type DeliveryStatus = string;

export type WebhookDelivery = {
  id: string;
  webhookId: string;
  /** Shared by a delivery and its resends. */
  eventId: string;
  event: string;
  status: DeliveryStatus;
  attempts: number;
  responseCode: number | null;
  error: string;
  durationMs: number | null;
  /** ISO, or "" when no retry is due. */
  nextRetryAt: string;
  deliveredAt: string;
  createdAt: string;
  /** Only on the detail, test and resend answers. */
  payload?: unknown;
  responseBody?: string;
};

/** `GET /webhooks/{id}/deliveries`: `{deliveries, page, last_page, total}`. */
export type DeliveryPage = { deliveries: WebhookDelivery[]; page: number; lastPage: number; total: number };

export type DeliveryQuery = { status?: string; event?: string; page?: number; perPage?: number };

/**
 * A test or resend. Both answer HTTP 200 even when the owner's endpoint fails,
 * so `ok` is the envelope's `status` (and the delivery's), never the HTTP code.
 */
export type DeliveryResult = { ok: boolean; message: string; delivery: WebhookDelivery | null };
