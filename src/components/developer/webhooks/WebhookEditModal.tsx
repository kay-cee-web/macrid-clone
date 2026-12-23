"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { draftChanges, draftFrom } from "@/lib/developer/webhookForm";
import { updateWebhook } from "@/services/webhooks";
import type { Webhook, WebhookEvent } from "@/types/webhook";
import { WebhookForm, WebhookFormFooter } from "./WebhookForm";
import { useWebhookDraft } from "./useWebhookDraft";

type WebhookEditModalProps = {
  webhook: Webhook;
  events: WebhookEvent[];
  onClose: () => void;
  onSaved: (webhook: Webhook) => void;
  /** A 404 "Webhook not found.": already toasted; close and re-read the list. */
  onGone: () => void;
};

/**
 * The add form filled from the row, without the reveal. Saved shortcuts
 * ("payment.*") open as their ticked boxes, and the PATCH carries only what
 * changed — so an untouched event list is never re-sent as expanded names.
 */
export function WebhookEditModal({ webhook, events, onClose, onSaved, onGone }: WebhookEditModalProps) {
  const [initial] = useState(() => draftFrom(webhook, events));
  const form = useWebhookDraft(initial);

  function submit() {
    void form.save(
      async () => {
        const changes = draftChanges(initial, form.draft, events);
        if (Object.keys(changes).length === 0) return onClose();
        onSaved(await updateWebhook(webhook.id, changes));
        toast.success("Webhook updated.");
        onClose();
      },
      "Could not update that webhook",
      onGone,
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Edit webhook"
      footer={<WebhookFormFooter saving={form.saving} submitLabel="Save changes" onCancel={onClose} />}
    >
      <WebhookForm draft={form.draft} errors={form.errors} events={events} onChange={form.change} onSubmit={submit} />
    </Modal>
  );
}
