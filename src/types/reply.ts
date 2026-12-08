import type { Paged } from "./campaigns";

/**
 * The approval queue (handoff 2026-12-07): first replies to new customers and
 * sequence emails that wait for the user's OK. The list envelope was seen
 * 2026-12-08, empty; the row fields are the doc's.
 */
export type Reply = {
  id: string;
  /** first_reply or sequence. */
  kind: string;
  email: string;
  name: string;
  subject: string;
  body: string;
  /** pending, approved, sending, sent, rejected, failed or skipped. */
  status: string;
  /** The text still holds a [placeholder]; approving is refused until it's filled. */
  hasPlaceholder: boolean;
  scheduledAt: string;
  sentAt: string;
  error: string;
  createdAt: string;
};

/** `{replies, waiting, page, last_page, total}`: `waiting` is the queue's size whatever the filter. */
export type ReplyPage = Paged<Reply> & { waiting: number };

export type ReplyQuery = { status?: string; kind?: string; page?: number; perPage?: number };

/** `POST /replies/approve-many` → `{approved, skipped: [{id, reason}]}`. */
export type ApproveManyResult = { approved: number; skipped: { id: string; reason: string }[] };
