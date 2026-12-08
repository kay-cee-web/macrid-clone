"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { SMTP_ENCRYPTION } from "@/data/inbox";

/** IMAP takes "none" too; SMTP doesn't (both probed 2026-12-08). */
const IMAP_ENCRYPTION = [
  { value: "ssl", label: "SSL" },
  { value: "tls", label: "STARTTLS" },
  { value: "none", label: "None" },
];

export type ServerValues = {
  host: string;
  port: string;
  encryption: string;
  selfSigned: boolean;
  smtp_host: string;
  smtp_port: string;
  smtp_encryption: string;
};

type MailboxServerFieldsProps = {
  values: ServerValues;
  errors: Record<string, string>;
  /** Not generic on purpose: the form's own setter, typed over its wider values, fits this. */
  set: (name: keyof ServerValues, value: ServerValues[keyof ServerValues]) => void;
};

/**
 * "Other (IMAP)" only: the incoming server, then — optionally — the outgoing
 * one, which lets the inbox assistant send replies instead of only drafting.
 */
export function MailboxServerFields({ values, errors, set }: MailboxServerFieldsProps) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
        <TextField id="mailbox-host" label="IMAP host" placeholder="imap.example.com" error={errors.host}
          value={values.host} onChange={(e) => set("host", e.target.value)} />
        <TextField id="mailbox-port" label="Port" type="number" error={errors.port}
          value={values.port} onChange={(e) => set("port", e.target.value)} />
      </div>
      <Field id="mailbox-encryption" label="Encryption" error={errors.encryption}>
        <Select id="mailbox-encryption" value={values.encryption} onChange={(e) => set("encryption", e.target.value)}>
          {IMAP_ENCRYPTION.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      </Field>
      <Checkbox id="mailbox-self-signed" label="The server uses a self-signed certificate"
        checked={values.selfSigned} onChange={(e) => set("selfSigned", e.target.checked)} />

      <fieldset className="grid gap-4 border-t border-line pt-4">
        <legend className="sr-only">Outgoing server</legend>
        <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
          <TextField id="mailbox-smtp-host" label="SMTP host" placeholder="smtp.example.com" error={errors.smtp_host}
            hint="Optional. Lets the inbox assistant send replies."
            value={values.smtp_host} onChange={(e) => set("smtp_host", e.target.value)} />
          <TextField id="mailbox-smtp-port" label="Port" type="number" error={errors.smtp_port}
            value={values.smtp_port} onChange={(e) => set("smtp_port", e.target.value)} />
        </div>
        <Field id="mailbox-smtp-encryption" label="SMTP encryption" error={errors.smtp_encryption}>
          <Select id="mailbox-smtp-encryption" value={values.smtp_encryption}
            onChange={(e) => set("smtp_encryption", e.target.value)}>
            {SMTP_ENCRYPTION.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        </Field>
      </fieldset>
    </>
  );
}
