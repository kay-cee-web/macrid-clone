import type { Paged, SenderIds } from "./campaigns";

/**
 * Newsletters and mailings (handoff 2026-12-07). A newsletter, an issue and a
 * mailing's detail were seen 2026-12-08: a newsletter makes its own subscriber
 * list when none is picked, and `GET /mailings/{id}` adds `body`.
 */
export type Newsletter = {
  id: string;
  name: string;
  /** What it's about and its voice; AI drafts read it. */
  about: string;
  listId: string;
  subscribers: number;
  senderMailboxId: string;
  senderMailAccountId: string;
  /** Public: takes `POST {email, name?}`. */
  subscribeUrl: string;
  isActive: boolean;
  issues: number;
};

export type NewsletterInput = Partial<SenderIds> & {
  name?: string;
  about?: string | null;
  list_id?: number | null;
  is_active?: boolean;
};

/** An issue (has a newsletter) or a one-send (a list and no newsletter). */
export type Mailing = {
  id: string;
  /** newsletter or one_send. */
  kind: string;
  newsletterId: string;
  listId: string;
  subject: string;
  /** Only `GET /mailings/{id}` carries it; "" on list rows. */
  body: string;
  /** draft, scheduled, sending, sent, cancelled or failed. */
  status: string;
  scheduledAt: string;
  sentAt: string;
  recipients: number;
  sentCount: number;
  failedCount: number;
  /** Unsubscribed people, left out. */
  suppressedCount: number;
  senderMailboxId: string;
  senderMailAccountId: string;
  error: string;
  createdAt: string;
};

export type MailingInput = Partial<SenderIds> & {
  newsletter_id?: number;
  list_id?: number;
  subject?: string;
  body?: string;
};

export type MailingQuery = { kind?: string; newsletterId?: string; status?: string; page?: number };

export type MailingPage = Paged<Mailing>;
