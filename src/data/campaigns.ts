import { ClipboardList, FileInput, Globe, ListChecks, MessageSquareText, Webhook, type LucideIcon } from "lucide-react";
import type { PillTone } from "@/components/ui/Pill";

/**
 * Words, colours and routes for forms, sequences, newsletters and one-sends.
 * Since handoff v2 (2026-12-09) they live in Records: the forms manager under
 * Customers, the rest as Campaigns sub-tabs. The old `/customers/*` paths
 * redirect here (`app/(app)/customers/[...rest]`).
 */
export const FORMS_HREF = "/records/customers/forms";
/** A Records › Campaigns sub-tab. */
export const campaignsTabHref = (tab: string) => `/records/campaigns?tab=${encodeURIComponent(tab)}`;
export const SEQUENCES_HREF = campaignsTabHref("sequences");
export const NEWSLETTERS_HREF = campaignsTabHref("newsletters");
export const ONE_SENDS_HREF = campaignsTabHref("one-sends");
const SEQUENCE_BASE = "/records/campaigns/sequences";
export const NEW_SEQUENCE_HREF = `${SEQUENCE_BASE}/new`;

export const formHref = (id: string) => `${FORMS_HREF}/${encodeURIComponent(id)}`;
export const sequenceHref = (id: string) => `${SEQUENCE_BASE}/${encodeURIComponent(id)}`;

type Label = { label: string; tone: PillTone };

/** A value the table doesn't know still shows, grey, as the API spells it. */
const lookup = (table: Record<string, Label>) => (value: string): Label =>
  table[value] ?? { label: value ? value.charAt(0).toUpperCase() + value.slice(1).replace(/_/g, " ") : "—", tone: "neutral" };

export const CAPTURE_KINDS: Record<string, { label: string; Icon: LucideIcon }> = {
  google_form: { label: "Google Forms", Icon: ClipboardList },
  typeform: { label: "Typeform", Icon: MessageSquareText },
  tally: { label: "Tally", Icon: ListChecks },
  jotform: { label: "Jotform", Icon: FileInput },
  website: { label: "Website form", Icon: Globe },
  webhook: { label: "Webhook", Icon: Webhook },
};
export const captureKind = (kind: string) => CAPTURE_KINDS[kind] ?? { label: kind, Icon: Webhook };

export const SCORES = ["high", "medium", "low"] as const;
export type Score = (typeof SCORES)[number];

/** High green, Medium amber, Low grey. */
export const scoreLabel = lookup({
  high: { label: "High", tone: "good" },
  medium: { label: "Medium", tone: "warn" },
  low: { label: "Low", tone: "neutral" },
});

/** The handoff's capture statuses, in its order; the From forms filter offers these. */
export const CAPTURE_STATUSES = ["new", "scored", "awaiting_approval", "replied", "no_reply", "duplicate", "invalid", "failed"];

export const captureStatus = lookup({
  new: { label: "New", tone: "neutral" },
  scored: { label: "Scored", tone: "neutral" },
  awaiting_approval: { label: "Reply waiting", tone: "warn" },
  replied: { label: "Replied", tone: "good" },
  no_reply: { label: "No reply", tone: "neutral" },
  duplicate: { label: "Duplicate", tone: "neutral" },
  invalid: { label: "Invalid", tone: "bad" },
  failed: { label: "Failed", tone: "bad" },
});

export const sequenceStatus = lookup({
  draft: { label: "Draft", tone: "neutral" },
  active: { label: "On", tone: "good" },
  paused: { label: "Paused", tone: "warn" },
});

/** The handoff lists no enrollment statuses; these are guesses, and anything else falls back. */
export const enrollmentStatus = lookup({
  active: { label: "On it", tone: "accent" },
  replied: { label: "Replied", tone: "good" },
  completed: { label: "Finished", tone: "neutral" },
  stopped: { label: "Stopped", tone: "neutral" },
  unsubscribed: { label: "Unsubscribed", tone: "neutral" },
  failed: { label: "Failed", tone: "bad" },
});

export const mailingStatus = lookup({
  draft: { label: "Draft", tone: "neutral" },
  scheduled: { label: "Scheduled", tone: "accent" },
  sending: { label: "Sending", tone: "accent" },
  sent: { label: "Sent", tone: "good" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  failed: { label: "Failed", tone: "bad" },
});

/** Who a sequence step goes to. */
export const SEND_IF = [
  { value: "no_reply", label: "People who haven't replied" },
  { value: "replied", label: "People who replied" },
  { value: "always", label: "Everyone" },
] as const;
export type SendIf = (typeof SEND_IF)[number]["value"];

/** Offered as insert chips in sequence and newsletter editors. */
export const MERGE_TAGS = ["{{first_name}}", "{{name}}", "{{company}}", "{{email}}"];
