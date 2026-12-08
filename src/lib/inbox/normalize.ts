import { toBool, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import type { InboxEmail, InboxItem, InboxPage, InboxPriority, InboxStats } from "@/types/inbox";

/**
 * Inbox payloads (handoff 2026-12-07). The list and stats envelopes were seen
 * 2026-12-08, empty; the item fields are the doc's, since no mail has been
 * sorted on the probe account yet. Dates are UTC with no zone marker.
 */
type Row = Record<string, unknown>;

const PRIORITIES: InboxPriority[] = ["high", "medium", "low"];

const toPriority = (value: unknown): InboxPriority | "" => {
  const text = toText(value).toLowerCase();
  return (PRIORITIES as string[]).includes(text) ? (text as InboxPriority) : "";
};

const toLabels = (value: unknown) => (Array.isArray(value) ? value.map(toText).filter(Boolean) : []);

export function toInboxItem(row: Row): InboxItem {
  return {
    id: toText(row.id),
    mailboxId: toText(row.mailbox_id),
    fromName: toText(row.from_name),
    fromEmail: toText(row.from_email),
    subject: toText(row.subject),
    preview: toText(row.preview),
    receivedAt: toUtcIso(row.received_at ?? row.created_at),
    category: toText(row.category).toLowerCase(),
    priority: toPriority(row.priority),
    summary: toText(row.summary),
    needsReview: toBool(row.needs_review, false),
    reviewReason: toText(row.review_reason),
    replyNeeded: toBool(row.reply_needed, false),
    hasDraft: toBool(row.has_draft, false),
    draftSaved: toBool(row.draft_saved, false),
    labels: toLabels(row.labels),
    status: toText(row.status) || "sorted",
    sentAt: toUtcIso(row.sent_at),
    error: toText(row.error),
  };
}

/** `GET /inbox/{id}`: the item at `item` (or the body itself) plus the draft. */
export function toInboxEmail(data: unknown): InboxEmail {
  const body = (data ?? {}) as Row;
  const row = (body.item ?? body.email ?? body.data ?? body) as Row;
  return {
    ...toInboxItem(row),
    // Not trimmed: the email's own line breaks and indentation are its layout.
    body: typeof row.body === "string" ? row.body : "",
    draftSubject: toText(row.draft_subject),
    draftBody: typeof row.draft_body === "string" ? row.draft_body : "",
    replyTo: toText(row.reply_to),
  };
}

export function toInboxPage(data: unknown): InboxPage {
  const body = (data ?? {}) as Row;
  const items = Array.isArray(body.items) ? (body.items as Row[]) : [];
  return {
    items: items.map(toInboxItem),
    page: toNumber(body.page) || 1,
    lastPage: toNumber(body.last_page) || 1,
    total: toNumber(body.total),
  };
}

export function toInboxStats(data: unknown): InboxStats {
  const stats = ((data as Row | null)?.stats ?? {}) as Row;
  return {
    days: toNumber(stats.days),
    sorted: toNumber(stats.sorted),
    drafted: toNumber(stats.drafted),
    sent: toNumber(stats.sent),
    autoSent: toNumber(stats.auto_sent),
    needsReview: toNumber(stats.needs_review),
    waiting: toNumber(stats.waiting),
    highPriority: toNumber(stats.high_priority),
    minutesSaved: toNumber(stats.minutes_saved),
  };
}
