import { toBool, toText } from "@/lib/api/pick";
import type { CampaignSender, SenderIds, SenderKind, SenderValue } from "@/types/campaigns";

type Row = Record<string, unknown>;

const rowsOf = (value: unknown): Row[] => (Array.isArray(value) ? (value as Row[]) : []);

function toSender(kind: SenderKind, row: Row): CampaignSender {
  return {
    kind,
    id: toText(row.id),
    email: toText(row.email),
    name: toText(row.name),
    detectsReplies: toBool(row.detects_replies, kind === "mailbox"),
  };
}

/** `{mailboxes: [...], mail_accounts: [...]}` → one list, mailboxes first. */
export function toSenders(data: unknown): CampaignSender[] {
  const body = (data ?? {}) as Row;
  return [
    ...rowsOf(body.mailboxes).map((row) => toSender("mailbox", row)),
    ...rowsOf(body.mail_accounts).map((row) => toSender("mail_account", row)),
  ].filter((sender) => sender.id);
}

export const senderKey = (sender: Pick<CampaignSender, "kind" | "id">): SenderValue => `${sender.kind}:${sender.id}`;

/** The picker's value from a saved row's two ids. */
export function senderValueOf(row: { senderMailboxId: string; senderMailAccountId: string }): SenderValue {
  if (row.senderMailboxId) return `mailbox:${row.senderMailboxId}`;
  if (row.senderMailAccountId) return `mail_account:${row.senderMailAccountId}`;
  return "";
}

/** The two ids a form sends: the chosen one, and null for the other. Nothing when none is chosen. */
export function senderIds(value: SenderValue): SenderIds | Record<string, never> {
  const [kind, id] = value.split(":");
  const numeric = Number(id);
  if (!id || !Number.isFinite(numeric)) return {};
  if (kind === "mailbox") return { sender_mailbox_id: numeric, sender_mail_account_id: null };
  if (kind === "mail_account") return { sender_mailbox_id: null, sender_mail_account_id: numeric };
  return {};
}

/** The sender a value points at, for labels ("from you@x.com"). */
export const findSender = (senders: CampaignSender[], value: SenderValue) =>
  senders.find((sender) => senderKey(sender) === value);

/** What a form starts on: the first mailbox (it notices replies), else the first account. */
export const defaultSender = (senders: CampaignSender[]): SenderValue => (senders[0] ? senderKey(senders[0]) : "");
