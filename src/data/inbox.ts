import type { PillTone } from "@/components/ui/Pill";
import type { InboxPriority, InboxQuery } from "@/types/inbox";
import type { SmtpEncryption } from "@/types/inboxAssistant";

/** The handoff's suggested routes (2026-12-07). */
export const INBOX_HREF = "/autopilot/inbox";
export const INBOX_SETUP_HREF = `${INBOX_HREF}/setup`;
export const inboxHref = (id: string) => `${INBOX_HREF}/${encodeURIComponent(id)}`;
/** Setup opened on one mailbox, as the Mailboxes list links to it. */
export const inboxSetupHref = (mailboxId: string) => `${INBOX_SETUP_HREF}?mailbox=${encodeURIComponent(mailboxId)}`;

/** Status words and colours from the handoff's table (2026-12-07). */
const STATUS: Record<string, { label: string; tone: PillTone }> = {
  new: { label: "Sorted", tone: "neutral" },
  sorted: { label: "Sorted", tone: "neutral" },
  drafted: { label: "Draft ready", tone: "accent" },
  needs_review: { label: "Needs you", tone: "warn" },
  sent: { label: "Sent", tone: "good" },
  auto_sent: { label: "Sent on its own", tone: "good" },
  dismissed: { label: "No reply needed", tone: "neutral" },
  failed: { label: "Failed", tone: "bad" },
};

/** A status the table doesn't know yet still shows, in grey, as the API spells it. */
export const inboxStatus = (status: string) => STATUS[status] ?? { label: status.replace(/_/g, " "), tone: "neutral" as const };

/** Replies that went out, so the draft is no longer editable. */
export const isSettled = (status: string) => ["sent", "auto_sent", "dismissed"].includes(status);

export const PRIORITIES: { value: InboxPriority; label: string; tone: PillTone }[] = [
  { value: "high", label: "High", tone: "bad" },
  { value: "medium", label: "Medium", tone: "neutral" },
  { value: "low", label: "Low", tone: "neutral" },
];

export const priorityOf = (value: string) => PRIORITIES.find((p) => p.value === value);

export type InboxTab = "waiting" | "all" | "review" | "sent";

/** The four views and the query each one sends. */
export const INBOX_TABS: { value: InboxTab; label: string; query: InboxQuery }[] = [
  { value: "waiting", label: "Waiting", query: { waiting: true } },
  { value: "all", label: "All", query: {} },
  { value: "review", label: "Needs review", query: { status: "needs_review" } },
  { value: "sent", label: "Sent", query: { status: "sent" } },
];

/** The tones `GET /inbox-assistant` lists, in words; an unknown one is title-cased. */
const TONES: Record<string, string> = { friendly: "Friendly", professional: "Professional", short: "Short" };
export const toneLabel = (tone: string) => TONES[tone] ?? tone.charAt(0).toUpperCase() + tone.slice(1);

/** The backend's own label names, used when a label switch is turned on. */
export const DEFAULT_PRIORITY_LABEL = "High Priority";
export const DEFAULT_REVIEW_LABEL = "Needs Review";

/** "Up to 12" categories per mailbox (handoff 2026-12-07). */
export const MAX_CATEGORIES = 12;

/** Where a draft lacks a fact it leaves a [placeholder], like [date] or [price]; one left in blocks sending. */
export const PLACEHOLDER = /\[[^\]\n]{1,60}\]/g;

/** The two SMTP encryptions the backend accepts (probed 2026-12-08); "none" is refused. */
export const SMTP_ENCRYPTION: { value: SmtpEncryption; label: string }[] = [
  { value: "ssl", label: "SSL" },
  { value: "tls", label: "STARTTLS" },
];
