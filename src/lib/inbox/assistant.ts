import { toBool, toMaybeNumber, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import type {
  AssistantConfig,
  AssistantMailbox,
  AssistantSettings,
  InboxCategory,
  SmtpEncryption,
  SmtpSettings,
} from "@/types/inboxAssistant";

/**
 * `GET /inbox-assistant` (seen 2026-12-08): `{mailboxes: [{mailbox_id, email,
 * provider, is_gmail, can_label, can_send, smtp: {host, port, encryption},
 * is_active, last_error, last_run_at, waiting, settings}], categories, tones}`.
 * `settings.categories` is an object keyed by category, defaults first.
 */
type Row = Record<string, unknown>;

const asRow = (value: unknown): Row => (value && typeof value === "object" && !Array.isArray(value) ? (value as Row) : {});

/** Only ssl and tls pass the backend's SMTP rule (probed 2026-12-08). */
export const toSmtpEncryption = (value: unknown): SmtpEncryption => (toText(value).toLowerCase() === "tls" ? "tls" : "ssl");

function toSmtp(value: unknown): SmtpSettings | null {
  const row = asRow(value);
  const host = toText(row.host);
  return host ? { host, port: toMaybeNumber(row.port), encryption: toSmtpEncryption(row.encryption) } : null;
}

function toCategories(value: unknown): InboxCategory[] {
  return Object.entries(asRow(value)).map(([key, raw]) => {
    const row = asRow(raw);
    return {
      key: toText(row.key) || key,
      label: toText(row.label) || key,
      about: toText(row.about),
      enabled: toBool(row.enabled, true),
      draft: toBool(row.draft, false),
      autoSend: toBool(row.auto_send, false),
      custom: toBool(row.custom, false),
    };
  });
}

function toSettings(value: unknown): AssistantSettings {
  const row = asRow(value);
  return {
    enabled: toBool(row.enabled, false),
    about: toText(row.about),
    tone: toText(row.tone),
    signature: typeof row.signature === "string" ? row.signature : "",
    senderName: toText(row.sender_name),
    applyLabels: toBool(row.apply_labels, false),
    saveDrafts: toBool(row.save_drafts, false),
    priorityLabel: toText(row.priority_label),
    reviewLabel: toText(row.review_label),
    skipSenders: Array.isArray(row.skip_senders) ? row.skip_senders.map(toText).filter(Boolean) : [],
    categories: toCategories(row.categories),
  };
}

export function toAssistantMailbox(value: unknown): AssistantMailbox {
  const row = asRow(value);
  return {
    id: toText(row.mailbox_id ?? row.id),
    email: toText(row.email),
    provider: toText(row.provider),
    isGmail: toBool(row.is_gmail, false),
    canLabel: toBool(row.can_label, false),
    canSend: toBool(row.can_send, false),
    smtp: toSmtp(row.smtp),
    isActive: toBool(row.is_active, true),
    lastError: toText(row.last_error),
    lastRunAt: toUtcIso(row.last_run_at),
    waiting: toNumber(row.waiting),
    settings: toSettings(row.settings),
  };
}

export function toAssistantConfig(data: unknown): AssistantConfig {
  const body = asRow(data);
  const mailboxes = Array.isArray(body.mailboxes) ? body.mailboxes : [];
  const tones = Array.isArray(body.tones) ? body.tones.map(toText).filter(Boolean) : [];
  return { mailboxes: mailboxes.map(toAssistantMailbox), tones };
}

/** Every category any mailbox sorts into, by key, for the inbox's filter. */
export function categoryLabels(mailboxes: AssistantMailbox[]): Map<string, string> {
  const labels = new Map<string, string>();
  for (const mailbox of mailboxes) {
    for (const category of mailbox.settings.categories) {
      if (!labels.has(category.key)) labels.set(category.key, category.label);
    }
  }
  return labels;
}
