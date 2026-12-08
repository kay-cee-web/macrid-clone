"use client";

import { Alert } from "@/components/ui/Alert";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { SMTP_ENCRYPTION } from "@/data/inbox";
import type { AssistantForm } from "@/lib/inbox/assistantForm";
import type { SmtpEncryption } from "@/types/inboxAssistant";

type SmtpSettingsProps = {
  form: AssistantForm;
  errors: Record<string, string>;
  /** The mailbox can send already; without SMTP it only saves drafts. */
  canSend: boolean;
  set: <K extends keyof AssistantForm>(key: K, value: AssistantForm[K]) => void;
};

/** Custom IMAP mailboxes only: the outgoing server replies go through. */
export function SmtpSettings({ form, errors, canSend, set }: SmtpSettingsProps) {
  return (
    <div className="grid gap-4 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
      {!canSend && <Alert tone="warn">No SMTP server yet, so replies wait as drafts and nothing sends on its own.</Alert>}
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_7rem_10rem]">
        <TextField
          id="assistant-smtp-host"
          label="SMTP host"
          placeholder="smtp.example.com"
          error={errors.smtpHost}
          value={form.smtpHost}
          onChange={(e) => set("smtpHost", e.target.value)}
        />
        <TextField
          id="assistant-smtp-port"
          label="Port"
          type="number"
          placeholder="465"
          error={errors.smtpPort}
          value={form.smtpPort}
          onChange={(e) => set("smtpPort", e.target.value)}
        />
        <Field id="assistant-smtp-encryption" label="Encryption">
          <Select
            id="assistant-smtp-encryption"
            value={form.smtpEncryption}
            onChange={(e) => set("smtpEncryption", e.target.value as SmtpEncryption)}
          >
            {SMTP_ENCRYPTION.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </div>
  );
}
