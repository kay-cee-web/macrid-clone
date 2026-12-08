import { toBool, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import type { Mailing, Newsletter } from "@/types/newsletter";

/** Newsletter and mailing rows as seen 2026-12-08; dates are UTC with no zone marker. */
type Row = Record<string, unknown>;

const id = (value: unknown) => (value === null || value === undefined ? "" : toText(value));

export function toNewsletter(row: Row): Newsletter {
  return {
    id: id(row.id),
    name: toText(row.name),
    about: toText(row.about),
    listId: id(row.list_id),
    subscribers: toNumber(row.subscribers),
    senderMailboxId: id(row.sender_mailbox_id),
    senderMailAccountId: id(row.sender_mail_account_id),
    subscribeUrl: toText(row.subscribe_url),
    isActive: toBool(row.is_active, true),
    issues: toNumber(row.issues),
  };
}

export function toMailing(row: Row): Mailing {
  return {
    id: id(row.id),
    kind: toText(row.kind),
    newsletterId: id(row.newsletter_id),
    listId: id(row.list_id),
    subject: toText(row.subject),
    body: typeof row.body === "string" ? row.body : "",
    status: toText(row.status) || "draft",
    scheduledAt: toUtcIso(row.scheduled_at),
    sentAt: toUtcIso(row.sent_at),
    recipients: toNumber(row.recipients),
    sentCount: toNumber(row.sent_count),
    failedCount: toNumber(row.failed_count),
    suppressedCount: toNumber(row.suppressed_count),
    senderMailboxId: id(row.sender_mailbox_id),
    senderMailAccountId: id(row.sender_mail_account_id),
    error: toText(row.error),
    createdAt: toUtcIso(row.created_at),
  };
}

const escapeAttr = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The handoff's signup form, ready to paste into any web page. */
export function embedSnippet(subscribeUrl: string): string {
  return [
    `<form method="post" action="${escapeAttr(subscribeUrl)}">`,
    `  <input name="name" placeholder="Your name">`,
    `  <input name="email" type="email" required placeholder="you@example.com">`,
    `  <button>Subscribe</button>`,
    `</form>`,
  ].join("\n");
}

/** Draft until sent: only a draft can be edited or deleted; scheduled and sending ones can be cancelled. */
export const isDraft = (mailing: Pick<Mailing, "status">) => mailing.status === "draft";
export const isCancellable = (mailing: Pick<Mailing, "status">) => mailing.status === "scheduled" || mailing.status === "sending";

/** A `datetime-local` value ("2026-12-09T09:30") as UTC ISO, or "" when empty or invalid. */
export function localToIso(value: string): string {
  if (!value) return "";
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? "" : new Date(time).toISOString();
}
