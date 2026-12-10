"use client";

import Link from "next/link";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { INBOX_SETUP_HREF } from "@/data/inbox";
import { findSender, senderKey } from "@/lib/campaigns/sender";
import type { CampaignSender, SenderValue } from "@/types/campaigns";

type SenderPickerProps = {
  id: string;
  /** The form's choice, or `defaultSender(senders)` while the user hasn't picked. */
  value: SenderValue;
  senders: CampaignSender[] | null;
  error?: string | null;
  onChange: (value: SenderValue) => void;
};

/** The handoff's sending pace, shown where a sender is chosen. */
export const PACE_NOTE = "About 20 emails a minute and 400 a day per sender, within your plan's allowance. Unsubscribed people are always left out.";

/**
 * Which address a campaign sends from: mailboxes first (they also notice
 * replies), then SMTP sending accounts, which say they can't.
 */
export function SenderPicker({ id, value, senders, error, onChange }: SenderPickerProps) {
  if (senders && !senders.length) {
    return (
      <Field id={id} label="Sender">
        <p className="text-sm text-muted">
          Nothing to send from yet.{" "}
          <Link href={INBOX_SETUP_HREF} className="font-medium text-accent hover:underline">
            Connect a mailbox
          </Link>
        </p>
      </Field>
    );
  }

  const mailboxes = senders?.filter((sender) => sender.kind === "mailbox") ?? [];
  const accounts = senders?.filter((sender) => sender.kind === "mail_account") ?? [];
  const chosen = senders ? findSender(senders, value) : undefined;
  const hint = chosen && !chosen.detectsReplies ? "Replies can't be detected with this sender." : PACE_NOTE;

  return (
    <Field id={id} label="Sender" error={error ?? undefined} hint={hint}>
      <Select id={id} value={value} disabled={!senders} onChange={(e) => onChange(e.target.value)}>
        {!senders && <option value="">Loading…</option>}
        {senders && value && !chosen && <option value={value}>{"A sender that's no longer connected"}</option>}
        {mailboxes.length > 0 && (
          <optgroup label="Mailboxes">
            {mailboxes.map((sender) => (
              <option key={senderKey(sender)} value={senderKey(sender)}>
                {sender.email}
              </option>
            ))}
          </optgroup>
        )}
        {accounts.length > 0 && (
          <optgroup label="Sending accounts">
            {accounts.map((sender) => (
              <option key={senderKey(sender)} value={senderKey(sender)}>
                {sender.name ? `${sender.name} <${sender.email}>` : sender.email}
              </option>
            ))}
          </optgroup>
        )}
      </Select>
    </Field>
  );
}
