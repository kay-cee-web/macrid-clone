import { isAxiosError } from "axios";
import type { PillTone } from "@/components/ui/Pill";
import { extractApiError } from "@/lib/api/errors";
import type { DeliveryQuery, WebhookDelivery, WebhookEvent } from "@/types/webhook";

/**
 * Wording for the delivery log (Settings › Developers › Webhooks). Pure
 * helpers, so the table row and the detail say exactly the same thing.
 */

/** The log pages 20 at a time, on the server. */
export const DELIVERIES_PER_PAGE = 20;

/** The first try plus six retries (1 min, 5 min, 30 min, 2 h, 6 h, 12 h). */
export const MAX_ATTEMPTS = 7;

/** The Status filter. "" is All; the values are the API's own. */
export const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "delivered", label: "Delivered" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
] as const;

export type StatusFilter = (typeof STATUS_FILTERS)[number]["value"];

/** Send test logs this event; it isn't in GET /webhooks `events`, so the Event filter adds it. */
export const TEST_EVENT: WebhookEvent = { name: "webhook.test", group: "Tests", label: "Test event" };

const clock = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" });

/** "10:35 AM" in the viewer's time zone, or "" for a missing date. */
const timeOf = (iso: string) => {
  const time = iso ? new Date(iso).getTime() : NaN;
  return Number.isNaN(time) ? "" : clock.format(time);
};

const withCode = (word: string, code: number | null) => (code == null ? word : `${word} · ${code}`);

/**
 * The Result cell: green "Delivered · 200", amber "Retrying · attempt 2 of 7 ·
 * next at 10:35 AM", red "Failed · 500". A status we don't know shows as written.
 */
export function deliveryResult(delivery: WebhookDelivery): { label: string; tone: PillTone } {
  const { status, responseCode, attempts, nextRetryAt } = delivery;
  if (status === "delivered") return { label: withCode("Delivered", responseCode), tone: "good" };
  if (status === "failed") return { label: withCode("Failed", responseCode), tone: "bad" };
  if (status === "pending") {
    // Queued and not tried yet: there's no attempt to count.
    if (attempts < 1) return { label: "Pending", tone: "warn" };
    const next = timeOf(nextRetryAt);
    const label = `Retrying · attempt ${attempts} of ${MAX_ATTEMPTS}${next ? ` · next at ${next}` : ""}`;
    return { label, tone: "warn" };
  }
  return { label: status || "Unknown", tone: "neutral" };
}

/** "412 ms", or "—" when the endpoint was never reached. */
export const durationText = (ms: number | null) => (ms == null ? "—" : `${ms.toLocaleString()} ms`);

/** "1 delivery", "47 deliveries". */
export const deliveriesCount = (total: number) => `${total.toLocaleString()} ${total === 1 ? "delivery" : "deliveries"}`;

/** Whether a delivery belongs in the list under these filters (a resend is only added where it fits). */
export const matchesQuery = (delivery: WebhookDelivery, query: DeliveryQuery) =>
  (!query.status || delivery.status === query.status) && (!query.event || delivery.event === query.event);

/** The payload pretty-printed for the code box; a string body passes through. */
export function prettyJson(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2) ?? "";
  } catch {
    return String(value);
  }
}

/** The events by `group`, in the order the server sent them, for the filter's optgroups. */
export function eventGroups(events: WebhookEvent[]): [string, WebhookEvent[]][] {
  const groups = new Map<string, WebhookEvent[]>();
  for (const event of events) groups.set(event.group, [...(groups.get(event.group) ?? []), event]);
  return [...groups];
}

/** "hooks.zapier.com/hooks/…/abcdef/": no scheme, cut in the middle so both ends stay readable. */
export function shortEndpoint(url: string, max = 56): string {
  const bare = url.replace(/^https?:\/\//, "");
  if (bare.length <= max) return bare;
  const keep = Math.floor((max - 1) / 2);
  return `${bare.slice(0, keep)}…${bare.slice(-keep)}`;
}

/**
 * The same text with a zero-width space after each `/ . ? & =`, so a URL used
 * as a heading wraps on a phone instead of pushing the dialog's Close button
 * off-screen (a heading can't take `<wbr>`; it's a plain string).
 */
export const breakableUrl = (text: string) => text.replace(/([/.?&=])/g, "$1\u200B");

/**
 * Which record a 404 is about, with the server's own words: "Webhook not
 * found." (close the log) or "Delivery not found." (back to the list). Null
 * for anything that isn't a 404.
 */
export function notFoundOf(err: unknown): { kind: "webhook" | "delivery"; message: string } | null {
  if (!isAxiosError(err) || err.response?.status !== 404) return null;
  const message = extractApiError(err, "Not found.");
  return { kind: /webhook/i.test(message) ? "webhook" : "delivery", message };
}
