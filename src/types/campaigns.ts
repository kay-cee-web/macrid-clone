/**
 * Who a campaign email goes out as (handoff 2026-12-07, `GET /senders`, seen
 * 2026-12-08). A connected mailbox is preferred because it can also notice
 * replies; an SMTP sending account can't.
 */
export type SenderKind = "mailbox" | "mail_account";

export type CampaignSender = {
  kind: SenderKind;
  id: string;
  email: string;
  /** SMTP accounts carry a display name; mailboxes don't. */
  name: string;
  detectsReplies: boolean;
};

/**
 * The picker's value: "mailbox:1", "mail_account:16", or "" for none chosen.
 * One string, because exactly one of the two ids is ever sent.
 */
export type SenderValue = string;

/** How every sending form sends its choice; the other id goes as null to clear it. */
export type SenderIds = { sender_mailbox_id: number | null; sender_mail_account_id: number | null };

/** The handoff's second list shape, `{<key>: [...], page, last_page, total}`, read into one form. */
export type Paged<T> = { items: T[]; page: number; lastPage: number; total: number };
