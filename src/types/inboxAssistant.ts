/**
 * The inbox assistant's settings, one set per mailbox (`GET /inbox-assistant`,
 * probed 2026-12-08). Field names below are the client's; the wire names are
 * in `lib/inbox/assistant.ts`.
 */
export type InboxCategory = {
  /** The wire key: sales, support… or a slug for the user's own. */
  key: string;
  label: string;
  /** What belongs in it, in the user's words; the sorter reads this. */
  about: string;
  enabled: boolean;
  /** Write a reply draft for this category. */
  draft: boolean;
  /** Send that reply without asking. */
  autoSend: boolean;
  /** The user's own, so it can be removed (the six defaults can only be switched off). */
  custom: boolean;
};

export type SmtpEncryption = "ssl" | "tls";

export type SmtpSettings = { host: string; port: number | null; encryption: SmtpEncryption };

export type AssistantSettings = {
  enabled: boolean;
  /** Facts replies may use: prices, hours, policies. */
  about: string;
  tone: string;
  signature: string;
  senderName: string;
  /** Gmail labels by category. */
  applyLabels: boolean;
  saveDrafts: boolean;
  /** The label's name, or "" for none. */
  priorityLabel: string;
  reviewLabel: string;
  skipSenders: string[];
  categories: InboxCategory[];
};

export type AssistantMailbox = {
  id: string;
  email: string;
  provider: string;
  isGmail: boolean;
  /** Only Gmail has labels. */
  canLabel: boolean;
  /** False for a custom IMAP mailbox without an SMTP server: drafts only. */
  canSend: boolean;
  smtp: SmtpSettings | null;
  isActive: boolean;
  lastError: string;
  /** ISO, UTC; "" before the first check. */
  lastRunAt: string;
  waiting: number;
  settings: AssistantSettings;
};

export type AssistantConfig = { mailboxes: AssistantMailbox[]; tones: string[] };

/** A category as `PUT` takes it: `remove` drops one of the user's own. */
export type CategoryPatch = {
  label?: string;
  about?: string;
  enabled?: boolean;
  draft?: boolean;
  auto_send?: boolean;
  remove?: boolean;
};

/** `PUT /inbox-assistant/{mailboxId}` takes any of these; send only what changed. */
export type AssistantPatch = {
  enabled?: boolean;
  about?: string;
  tone?: string;
  signature?: string;
  sender_name?: string;
  apply_labels?: boolean;
  save_drafts?: boolean;
  priority_label?: string;
  review_label?: string;
  skip_senders?: string[];
  categories?: Record<string, CategoryPatch>;
  smtp_host?: string;
  smtp_port?: number | null;
  smtp_encryption?: SmtpEncryption;
};
