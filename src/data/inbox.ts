import type { SmtpEncryption } from "@/types/inboxAssistant";

/** Settings → Mailboxes (handoff v2): connect, test and remove the inboxes agents read. */
export const MAILBOXES_HREF = "/settings?section=mailboxes";

/** Settings → Inbox assistant (handoff v2); waiting emails themselves are in Briefing. */
export const INBOX_SETUP_HREF = "/settings?section=inbox";
/** The assistant opened on one mailbox, as the Mailboxes list links to it. */
export const inboxSetupHref = (mailboxId: string) => `${INBOX_SETUP_HREF}&mailbox=${encodeURIComponent(mailboxId)}`;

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
