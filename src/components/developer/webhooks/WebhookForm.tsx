"use client";

import type { FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import type { WebhookDraft, WebhookFormErrors } from "@/lib/developer/webhookForm";
import type { WebhookEvent } from "@/types/webhook";
import { EventPicker } from "./EventPicker";

/** The form's id, so the dialog's footer buttons can submit it from outside. */
export const WEBHOOK_FORM_ID = "webhook-form";

type WebhookFormProps = {
  draft: WebhookDraft;
  errors: WebhookFormErrors;
  events: WebhookEvent[];
  onChange: (patch: Partial<WebhookDraft>) => void;
  onSubmit: () => void;
};

/**
 * Endpoint URL, Description and Events — shared by Add and Edit. A message
 * that belongs to no field ("You can have up to 10 webhooks…") sits above.
 */
export function WebhookForm({ draft, errors, events, onChange, onSubmit }: WebhookFormProps) {
  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form id={WEBHOOK_FORM_ID} onSubmit={submit} className="grid gap-5" noValidate>
      {errors.form && <Alert>{errors.form}</Alert>}
      <TextField
        id="webhook-url"
        label="Endpoint URL"
        type="url"
        inputMode="url"
        placeholder="https://hooks.zapier.com/hooks/catch/…"
        autoComplete="off"
        spellCheck={false}
        required
        value={draft.url}
        error={errors.url}
        onChange={(event) => onChange({ url: event.target.value })}
        autoFocus
      />
      <TextField
        id="webhook-description"
        label="Description"
        aside={<span className="text-xs text-faint">Optional</span>}
        placeholder="e.g. Payments to Google Sheets"
        maxLength={255}
        autoComplete="off"
        value={draft.description}
        error={errors.description}
        onChange={(event) => onChange({ description: event.target.value })}
      />
      <EventPicker
        events={events}
        all={draft.all}
        names={draft.names}
        error={errors.events}
        onAll={(all) => onChange({ all })}
        onNames={(names) => onChange({ names })}
      />
    </form>
  );
}

/** Cancel + submit for the dialog's footer, so they stay in view while the event list scrolls. */
export function WebhookFormFooter({ saving, submitLabel, onCancel }: { saving: boolean; submitLabel: string; onCancel: () => void }) {
  return (
    <>
      <Button variant="ghost" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" form={WEBHOOK_FORM_ID} loading={saving}>
        {submitLabel}
      </Button>
    </>
  );
}
