/**
 * The inbox assistant's sorted mail (handoff 2026-12-07). Every new email in a
 * mailbox with the assistant on becomes one item: a category, a priority, a
 * one-line summary and usually a reply draft.
 */
export type InboxPriority = "high" | "medium" | "low";

/** `new` and `sorted` read the same; `auto_sent` is a reply sent without asking. */
export type InboxStatus = "new" | "sorted" | "drafted" | "needs_review" | "sent" | "auto_sent" | "dismissed" | "failed";

export type InboxItem = {
  id: string;
  mailboxId: string;
  fromName: string;
  fromEmail: string;
  subject: string;
  preview: string;
  /** ISO, UTC. */
  receivedAt: string;
  /** A category key: sales, support… or one of the user's own. */
  category: string;
  priority: InboxPriority | "";
  summary: string;
  needsReview: boolean;
  /** Why it needs the user, when `needsReview`. */
  reviewReason: string;
  replyNeeded: boolean;
  hasDraft: boolean;
  /** The draft also sits in the mailbox's Drafts folder. */
  draftSaved: boolean;
  labels: string[];
  /** One of `InboxStatus`, kept as text so a new value still renders. */
  status: string;
  sentAt: string;
  error: string;
};

/** One email opened: the item plus what only the detail route returns. */
export type InboxEmail = InboxItem & {
  body: string;
  draftSubject: string;
  draftBody: string;
  replyTo: string;
};

/** `{items, page, last_page, total}`, newest first. */
export type InboxPage = { items: InboxItem[]; page: number; lastPage: number; total: number };

export type InboxQuery = {
  mailboxId?: string;
  category?: string;
  priority?: string;
  status?: string;
  /** Items still waiting on the user. */
  waiting?: boolean;
  search?: string;
  page?: number;
  perPage?: number;
};

/** `GET /inbox/stats?days=` — counts over the window. */
export type InboxStats = {
  days: number;
  sorted: number;
  drafted: number;
  sent: number;
  autoSent: number;
  needsReview: number;
  waiting: number;
  highPriority: number;
  minutesSaved: number;
};

/** `PUT /inbox/{id}`: a new category also adds that Gmail label. */
export type InboxItemPatch = { category?: string; priority?: InboxPriority };
